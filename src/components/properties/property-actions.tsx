"use client";

import { propertiesApi, type AdminPropertyAction } from "@/lib/api/modules/properties";
import { useToast } from "@/components/providers/toast-provider";
import { IconButton } from "@/components/ui/icon-button";
import { useConfirm, type ConfirmOptions } from "@/components/ui/confirm-dialog";
import { propertyAddress, propertyTitle } from "@/lib/labels";
import type { Property } from "@/types/domain";
import {
  CalendarPlus,
  CheckCircle2,
  Eye,
  HandCoins,
  RotateCcw,
  TimerOff,
  Trash2,
  XCircle,
} from "lucide-react";
import { useState, type ReactNode } from "react";

export type ActionKey = "VERIFY" | "REJECT" | AdminPropertyAction;

type ActionDef = {
  key: ActionKey;
  label: string;
  icon: ReactNode;
  tone: "default" | "primary" | "success" | "danger";
};

const BULK_ACTION_ORDER: ActionKey[] = [
  "VERIFY",
  "REJECT",
  "EXTEND",
  "MARK_SOLD",
  "EXPIRE",
  "SOFT_DELETE",
];

const BULK_SUCCESS_VERB: Partial<Record<ActionKey, string>> = {
  VERIFY: "approved",
  REJECT: "rejected",
  EXTEND: "extended",
  MARK_SOLD: "closed",
  EXPIRE: "expired",
  SOFT_DELETE: "deleted",
  RESTORE: "restored",
};

const extensionDays = (property: Property) => (property.listingType === "SALE" ? 60 : 30);
const propertyIdOf = (property: Property) => property.id || property._id || "";
const eligibleFor = (properties: Property[], key: ActionKey) =>
  properties.filter((property) => actionsFor(property).some((action) => action.key === key));

function actionsFor(property: Property): ActionDef[] {
  const list: ActionDef[] = [];
  if (property.status === "UNVERIFIED") {
    list.push(
      { key: "VERIFY", label: "Approve", icon: <CheckCircle2 size={15} />, tone: "success" },
      { key: "REJECT", label: "Reject", icon: <XCircle size={15} />, tone: "danger" }
    );
  }
  if (property.status === "VERIFIED") {
    list.push(
      { key: "EXTEND", label: `Extend ${extensionDays(property)} days`, icon: <CalendarPlus size={15} />, tone: "default" },
      { key: "MARK_SOLD", label: property.listingType === "RENT" ? "Mark rented out" : "Mark sold", icon: <HandCoins size={15} />, tone: "default" },
      { key: "EXPIRE", label: "Expire now", icon: <TimerOff size={15} />, tone: "default" }
    );
  }
  if (property.status === "EXPIRED") {
    list.push({ key: "EXTEND", label: "Reactivate", icon: <RotateCcw size={15} />, tone: "primary" });
  }
  list.push({ key: "SOFT_DELETE", label: "Delete", icon: <Trash2 size={15} />, tone: "danger" });
  return list;
}

function bulkActionDefFor(eligible: Property[], totalSelected: number, key: ActionKey): ActionDef {
  const partial = eligible.length < totalSelected;
  const suffix = partial ? ` (${eligible.length})` : "";

  switch (key) {
    case "VERIFY":
      return { key, label: `Approve${suffix}`, icon: <CheckCircle2 size={14} />, tone: "success" };
    case "REJECT":
      return { key, label: `Reject${suffix}`, icon: <XCircle size={14} />, tone: "danger" };
    case "EXTEND": {
      const allExpired = eligible.every((property) => property.status === "EXPIRED");
      const allVerified = eligible.every((property) => property.status === "VERIFIED");
      const base = allExpired ? "Reactivate" : allVerified ? "Extend" : "Extend / Reactivate";
      return {
        key,
        label: `${base}${suffix}`,
        icon: allExpired ? <RotateCcw size={14} /> : <CalendarPlus size={14} />,
        tone: allExpired ? "primary" : "default",
      };
    }
    case "MARK_SOLD": {
      const allRent = eligible.every((property) => property.listingType === "RENT");
      const allSale = eligible.every((property) => property.listingType === "SALE");
      const base = allRent ? "Mark rented out" : allSale ? "Mark sold" : "Mark sold / rented";
      return { key, label: `${base}${suffix}`, icon: <HandCoins size={14} />, tone: "default" };
    }
    case "EXPIRE":
      return { key, label: `Expire now${suffix}`, icon: <TimerOff size={14} />, tone: "default" };
    case "SOFT_DELETE":
      return { key, label: `Delete${suffix}`, icon: <Trash2 size={14} />, tone: "danger" };
    default:
      return { key, label: `${key}${suffix}`, icon: null, tone: "default" };
  }
}

function bulkDescription(summary: string, eligible: Property[], totalSelected: number): ReactNode {
  const skipped = totalSelected - eligible.length;
  const preview = eligible.slice(0, 3);
  const remaining = eligible.length - preview.length;

  return (
    <div className="space-y-2">
      <p>
        {summary}
        {skipped > 0
          ? ` ${skipped} selected ${skipped === 1 ? "listing is" : "listings are"} not eligible and will be skipped.`
          : ""}
      </p>
      <ul className="space-y-1 rounded-xl border px-3 py-2 text-xs" style={{ borderColor: "var(--border)", background: "var(--surface-2)" }}>
        {preview.map((property) => (
          <li key={propertyIdOf(property)} className="truncate font-medium text-[var(--foreground)]">
            {propertyTitle(property)}
            <span className="font-normal muted"> · {propertyAddress(property)}</span>
          </li>
        ))}
        {remaining > 0 ? <li className="muted">+{remaining} more {remaining === 1 ? "listing" : "listings"}</li> : null}
      </ul>
    </div>
  );
}

function bulkConfirmFor(eligible: Property[], totalSelected: number, key: ActionKey): ConfirmOptions {
  const count = eligible.length;
  const plural = count === 1 ? "listing" : "listings";

  switch (key) {
    case "VERIFY":
      return {
        title: `Approve ${count} ${plural}?`,
        description: bulkDescription(`${count} ${plural} will go live on the app immediately.`, eligible, totalSelected),
        confirmLabel: `Approve ${count} ${plural}`,
        tone: "primary",
      };
    case "REJECT":
      return {
        title: `Reject ${count} ${plural}?`,
        description: bulkDescription(`${count} ${plural} won't go live and will show as Rejected.`, eligible, totalSelected),
        confirmLabel: `Reject ${count} ${plural}`,
        tone: "danger",
        reasonLabel: "Reason (optional). The broker will see this.",
      };
    case "EXTEND": {
      const allExpired = eligible.every((property) => property.status === "EXPIRED");
      const verb = allExpired ? "Reactivate" : "Extend";
      return {
        title: `${verb} ${count} ${plural}?`,
        description: bulkDescription(
          `${count} ${plural} will stay live (30 days for rent, 60 days for sale).`,
          eligible,
          totalSelected
        ),
        confirmLabel: `${verb} ${count} ${plural}`,
        tone: "primary",
      };
    }
    case "MARK_SOLD": {
      const allRent = eligible.every((property) => property.listingType === "RENT");
      const allSale = eligible.every((property) => property.listingType === "SALE");
      const soldLabel = allRent ? "rented out" : allSale ? "sold" : "sold / rented";
      return {
        title: `Mark ${count} ${plural} as ${soldLabel}?`,
        description: bulkDescription(`${count} ${plural} will be taken off the app.`, eligible, totalSelected),
        confirmLabel: `Mark ${count} ${plural}`,
        tone: "primary",
      };
    }
    case "EXPIRE":
      return {
        title: `Expire ${count} ${plural} now?`,
        description: bulkDescription(
          `${count} ${plural} will be taken off the app until reactivated.`,
          eligible,
          totalSelected
        ),
        confirmLabel: `Expire ${count} ${plural}`,
        tone: "danger",
      };
    case "SOFT_DELETE":
    default:
      return {
        title: `Delete ${count} ${plural}?`,
        description: bulkDescription(
          `${count} ${plural} will be removed from the app and the brokers' listings.`,
          eligible,
          totalSelected
        ),
        confirmLabel: `Delete ${count} ${plural}`,
        tone: "danger",
      };
  }
}

function confirmFor(property: Property, key: ActionKey): ConfirmOptions | null {
  const name = propertyTitle(property);
  const project = property.address?.projectName ? ` at ${property.address.projectName}` : "";
  switch (key) {
    case "REJECT":
      return {
        title: "Reject this listing?",
        description: `${name}${project} won't go live.`,
        confirmLabel: "Reject listing",
        tone: "danger",
        reasonLabel: "Reason (optional). The broker will see this.",
      };
    case "EXTEND":
      return {
        title: property.status === "EXPIRED" ? "Reactivate this listing?" : "Extend this listing?",
        description: `${name}${project} stays live for another ${extensionDays(property)} days.`,
        confirmLabel: property.status === "EXPIRED" ? "Reactivate" : "Extend",
      };
    case "MARK_SOLD":
      return {
        title: property.listingType === "RENT" ? "Mark as rented out?" : "Mark as sold?",
        description: `${name}${project} is taken off the app.`,
        confirmLabel: "Confirm",
      };
    case "EXPIRE":
      return {
        title: "Expire this listing now?",
        description: `${name}${project} is taken off the app until it is reactivated.`,
        confirmLabel: "Expire now",
        tone: "danger",
      };
    case "SOFT_DELETE":
      return {
        title: "Delete this listing?",
        description: `${name}${project} is removed from the app and the broker's listings.`,
        confirmLabel: "Delete",
        tone: "danger",
      };
    default:
      return null;
  }
}

const SUCCESS_TEXT: Partial<Record<ActionKey, string>> = {
  VERIFY: "Listing approved",
  REJECT: "Listing rejected",
  EXTEND: "Listing extended",
  MARK_SOLD: "Listing closed",
  EXPIRE: "Listing expired",
  SOFT_DELETE: "Listing deleted",
  RESTORE: "Listing restored",
};

function toneColor(tone: ActionDef["tone"]): string | undefined {
  switch (tone) {
    case "danger":
      return "var(--danger)";
    case "success":
      return "var(--success)";
    case "primary":
      return "var(--primary)";
    default:
      return undefined;
  }
}

async function executePropertyAction(property: Property, key: ActionKey, reason?: string) {
  const id = propertyIdOf(property);
  if (!id) throw new Error("Missing property ID");
  if (key === "VERIFY" || key === "REJECT") {
    return propertiesApi.verify(id, key, reason);
  }
  return propertiesApi.manage(id, key, key === "EXTEND" ? { extensionDays: extensionDays(property) } : undefined);
}

/**
 * Admin actions for single and multiple listings, with a confirmation modal for
 * destructive/status-changing single actions and all bulk actions. Render {dialog} once in the page.
 */
export function usePropertyActions(onDone: () => void | Promise<void>) {
  const { showToast } = useToast();
  const { confirm, dialog } = useConfirm();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [bulkBusy, setBulkBusy] = useState(false);

  const run = async (property: Property, key: ActionKey) => {
    const id = propertyIdOf(property);
    if (!id) return;
    const options = confirmFor(property, key);
    let reason: string | undefined;
    if (options) {
      const result = await confirm(options);
      if (!result.confirmed) return;
      reason = result.reason;
    }

    setBusyId(id);
    try {
      await executePropertyAction(property, key, reason);
      await onDone();
      showToast({ type: "success", title: SUCCESS_TEXT[key] ?? "Done" });
    } catch (error) {
      const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message;
      showToast({ type: "error", title: "Action failed", description: message });
    } finally {
      setBusyId(null);
    }
  };

  const runBulk = async (selectedProperties: Property[], key: ActionKey) => {
    const eligible = eligibleFor(selectedProperties, key);
    if (eligible.length === 0) return;

    const result = await confirm(bulkConfirmFor(eligible, selectedProperties.length, key));
    if (!result.confirmed) return;

    setBulkBusy(true);
    try {
      const outcomes = await Promise.allSettled(
        eligible.map((property) => executePropertyAction(property, key, result.reason))
      );
      const succeeded = outcomes.filter((item) => item.status === "fulfilled").length;
      const failed = outcomes.length - succeeded;

      if (succeeded > 0) {
        await onDone();
      }

      const plural = succeeded === 1 ? "listing" : "listings";
      const allExpired = key === "EXTEND" && eligible.every((property) => property.status === "EXPIRED");
      const verb = allExpired ? "reactivated" : BULK_SUCCESS_VERB[key] ?? "updated";
      if (failed === 0) {
        showToast({ type: "success", title: `${succeeded} ${plural} ${verb}` });
      } else if (succeeded > 0) {
        showToast({ type: "error", title: `${succeeded} ${plural} ${verb}, ${failed} failed` });
      } else {
        const firstRejected = outcomes.find((item): item is PromiseRejectedResult => item.status === "rejected");
        const message = (firstRejected?.reason as { response?: { data?: { message?: string } } })?.response?.data?.message;
        showToast({ type: "error", title: "Bulk action failed", description: message });
      }
    } finally {
      setBulkBusy(false);
    }
  };

  /** Compact icon buttons with hover labels, for cards and table rows. */
  const iconActions = (property: Property, onView?: () => void) => {
    const busy = bulkBusy || busyId === propertyIdOf(property);
    return (
      <div className="flex items-center gap-1.5" onClick={(event) => event.stopPropagation()}>
        {onView ? <IconButton label="View details" icon={<Eye size={15} />} onClick={onView} /> : null}
        {actionsFor(property).map((action) => (
          <IconButton
            key={action.key}
            label={action.label}
            icon={action.icon}
            tone={action.tone}
            disabled={busy}
            onClick={() => void run(property, action.key)}
          />
        ))}
      </div>
    );
  };

  /** Labelled buttons, for the detail panel where there is room. */
  const fullActions = (property: Property) => {
    const busy = bulkBusy || busyId === propertyIdOf(property);
    return (
      <div className="flex flex-wrap gap-2">
        {actionsFor(property).map((action) => (
          <button
            key={action.key}
            type="button"
            disabled={busy}
            onClick={() => void run(property, action.key)}
            className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-sm font-medium transition hover:bg-[var(--surface-2)] disabled:opacity-50"
            style={{
              borderColor: "var(--border)",
              color: toneColor(action.tone),
            }}
          >
            {action.icon}
            {action.label}
          </button>
        ))}
      </div>
    );
  };

  /** Bulk action buttons for the selected properties bar. */
  const bulkActions = (selectedProperties: Property[]) => {
    if (selectedProperties.length === 0) return null;
    const defs = BULK_ACTION_ORDER.flatMap((key) => {
      const eligible = eligibleFor(selectedProperties, key);
      return eligible.length > 0 ? [bulkActionDefFor(eligible, selectedProperties.length, key)] : [];
    });

    return (
      <div className="flex flex-wrap items-center gap-1.5">
        {defs.map((action) => (
          <button
            key={action.key}
            type="button"
            disabled={bulkBusy}
            onClick={() => void runBulk(selectedProperties, action.key)}
            className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition hover:bg-[var(--surface-2)] disabled:opacity-50"
            style={{
              borderColor: "var(--border)",
              background: "var(--surface)",
              color: toneColor(action.tone),
            }}
          >
            {action.icon}
            {action.label}
          </button>
        ))}
      </div>
    );
  };

  return { iconActions, fullActions, bulkActions, bulkBusy, dialog };
}
