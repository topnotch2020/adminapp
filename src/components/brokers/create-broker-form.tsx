"use client";

import { useToast } from "@/components/providers/toast-provider";
import { getApiErrorMessage } from "@/lib/admin-auth";
import { brokersApi, type CreateBrokerPayload } from "@/lib/api/modules/brokers";
import { formatPhone, normalizePhone, sanitizeIndianMobile } from "@/lib/labels";
import type { Broker } from "@/types/domain";
import { Building2, Loader2, UserPlus } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";

type Props = {
  onCreated: (broker: Broker) => void;
  onCreatedAndPost?: (broker: Broker) => void;
  onCancel: () => void;
  /** Compact layout for inline registration inside the New Property form. */
  inline?: boolean;
};

const INPUT = "input w-full min-w-0";

/**
 * Admin form to register a broker profile on a broker's behalf.
 * Supports standalone registration as well as "Register & post property".
 */
export function CreateBrokerForm({
  onCreated,
  onCreatedAndPost,
  onCancel,
  inline = false,
}: Props) {
  const { showToast } = useToast();
  const [fname, setFname] = useState("");
  const [lname, setLname] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [dob, setDob] = useState("");
  const [status, setStatus] = useState<"VERIFIED" | "PENDING_VERIFICATION">("VERIFIED");
  const [password, setPassword] = useState("");
  const [rentSlots, setRentSlots] = useState("10");
  const [saleSlots, setSaleSlots] = useState("10");
  const [submitting, setSubmitting] = useState<"save" | "post" | null>(null);

  const submit = async (intent: "save" | "post") => {
    const trimmedFname = fname.trim();
    const trimmedLname = lname.trim();
    const normalizedPhone = normalizePhone(phone);
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedFname) {
      showToast({ type: "error", title: "Enter first name" });
      return;
    }
    if (normalizedPhone.length !== 10) {
      showToast({ type: "error", title: "Enter a valid 10-digit Indian mobile number (+91)" });
      return;
    }
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      showToast({ type: "error", title: "Enter a valid email address" });
      return;
    }
    if (password && password.length < 8) {
      showToast({ type: "error", title: "Password must be at least 8 characters" });
      return;
    }

    const parsedRent = rentSlots.trim() === "" ? 10 : Number(rentSlots);
    const parsedSale = saleSlots.trim() === "" ? 10 : Number(saleSlots);
    if (!Number.isInteger(parsedRent) || parsedRent < 0 || !Number.isInteger(parsedSale) || parsedSale < 0) {
      showToast({ type: "error", title: "Listing slots must be 0 or higher" });
      return;
    }

    const payload: CreateBrokerPayload = {
      fname: trimmedFname,
      lname: trimmedLname || undefined,
      phone: normalizedPhone,
      email: trimmedEmail || undefined,
      dob: dob || undefined,
      status,
      password: password || undefined,
      rentSlots: parsedRent,
      saleSlots: parsedSale,
    };

    setSubmitting(intent);
    try {
      const broker = await brokersApi.createBroker(payload);
      const displayName = `${broker.fname ?? ""} ${broker.lname ?? ""}`.trim() || "Broker";
      showToast({
        type: "success",
        title: "Broker registered",
        description: `${displayName} (${formatPhone(broker.phone)}) is ready.`,
      });
      if (intent === "post" && onCreatedAndPost) {
        onCreatedAndPost(broker);
      } else {
        onCreated(broker);
      }
    } catch (error) {
      const reason = getApiErrorMessage(
        error,
        "Unable to register broker. Please try again."
      );
      showToast({
        type: "error",
        title: reason,
        description: "Broker was not registered.",
      });
    } finally {
      setSubmitting(null);
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void submit("save");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={inline ? "space-y-3 rounded-xl border p-3.5" : "space-y-4 text-sm"}
      style={
        inline
          ? { borderColor: "var(--border)", background: "var(--surface-2)" }
          : undefined
      }
    >
      {inline ? (
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold">Register a new broker</p>
          <button
            type="button"
            className="text-xs font-medium muted hover:text-[var(--foreground)]"
            onClick={onCancel}
          >
            Back to search
          </button>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="First name" required>
          <input
            className={INPUT}
            placeholder="e.g. Rohan"
            value={fname}
            onChange={(event) => setFname(event.target.value)}
            autoFocus
          />
        </Field>
        <Field label="Last name">
          <input
            className={INPUT}
            placeholder="e.g. Kulkarni"
            value={lname}
            onChange={(event) => setLname(event.target.value)}
          />
        </Field>
        <Field label="Mobile number" required>
          <div className="flex min-w-0 items-stretch overflow-hidden rounded-xl border focus-within:ring-2" style={{ borderColor: "var(--border)", background: "var(--surface)" }}>
            <span
              className="flex shrink-0 select-none items-center border-r px-3 text-sm font-medium muted"
              style={{ borderColor: "var(--border)", background: "var(--surface-2)" }}
            >
              +91
            </span>
            <input
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              pattern="[0-9]{10}"
              placeholder="9876543210"
              aria-label="10-digit Indian mobile number"
              className="w-full min-w-0 bg-transparent px-3 py-2 text-sm outline-none"
              value={phone}
              onChange={(event) => setPhone(sanitizeIndianMobile(event.target.value))}
            />
          </div>
          <p className="text-[11px] muted">
            {phone.length === 10
              ? `Ready: +91 ${phone.slice(0, 5)} ${phone.slice(5)}`
              : `${phone.length}/10 digits (Indian +91 mobile)`}
          </p>
        </Field>
        <Field label="Email">
          <input
            type="email"
            className={INPUT}
            placeholder="Optional (for email login)"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </Field>
      </div>

      {!inline ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Account status">
            <select
              className={INPUT}
              value={status}
              onChange={(event) =>
                setStatus(event.target.value as "VERIFIED" | "PENDING_VERIFICATION")
              }
            >
              <option value="VERIFIED">Verified (ready immediately)</option>
              <option value="PENDING_VERIFICATION">Pending Verification</option>
            </select>
          </Field>
          <Field label="Date of birth">
            <input
              type="date"
              className={INPUT}
              value={dob}
              onChange={(event) => setDob(event.target.value)}
            />
          </Field>
          <Field label="Initial password (optional)">
            <input
              type="password"
              className={INPUT}
              placeholder="Min 8 chars, or leave blank"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Rent slots">
              <input
                type="number"
                min={0}
                className={INPUT}
                value={rentSlots}
                onChange={(event) => setRentSlots(event.target.value)}
              />
            </Field>
            <Field label="Sale slots">
              <input
                type="number"
                min={0}
                className={INPUT}
                value={saleSlots}
                onChange={(event) => setSaleSlots(event.target.value)}
              />
            </Field>
          </div>
        </div>
      ) : null}

      <p className="text-xs muted">
        Brokers can sign in to the mobile app later via Phone OTP on this mobile number
        {email.trim() ? " or set a password via email / Forgot Password" : ""}.
      </p>

      <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
        <button
          type="button"
          className="btn-secondary"
          disabled={Boolean(submitting)}
          onClick={onCancel}
        >
          Cancel
        </button>
        {onCreatedAndPost ? (
          <button
            type="button"
            className="btn-secondary inline-flex items-center gap-1.5"
            disabled={Boolean(submitting)}
            onClick={() => void submit("post")}
          >
            {submitting === "post" ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <Building2 size={15} />
            )}
            {submitting === "post" ? "Registering…" : "Register & post property"}
          </button>
        ) : null}
        <button
          type="submit"
          className="btn-primary inline-flex items-center gap-1.5"
          disabled={Boolean(submitting)}
        >
          {submitting === "save" ? (
            <Loader2 size={15} className="animate-spin" />
          ) : (
            <UserPlus size={15} />
          )}
          {submitting === "save"
            ? "Registering…"
            : inline
              ? "Register & select"
              : "Register broker"}
        </button>
      </div>
    </form>
  );
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0 space-y-1">
      <p className="text-xs font-medium muted">
        {label}
        {required ? <span style={{ color: "var(--danger)" }}> *</span> : null}
      </p>
      {children}
    </div>
  );
}
