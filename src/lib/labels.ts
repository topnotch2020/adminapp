import type { Property } from "@/types/domain";

/** Visual tone of a status chip; maps to the theme colours. */
export type Tone = "success" | "warning" | "danger" | "primary" | "neutral" | "info";

type LabelInfo = { label: string; tone: Tone };

const humanize = (value: string) =>
  value
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

const lookup = (map: Record<string, LabelInfo>, value?: string, fallbackTone: Tone = "neutral"): LabelInfo =>
  value && map[value] ? map[value] : { label: value ? humanize(value) : "Unknown", tone: fallbackTone };

export const PROPERTY_STATUS: Record<string, LabelInfo> = {
  DRAFTED: { label: "Draft", tone: "neutral" },
  UNVERIFIED: { label: "Pending Review", tone: "warning" },
  VERIFIED: { label: "Live", tone: "success" },
  EXPIRING_SOON: { label: "Expiring Soon", tone: "warning" },
  EXPIRED: { label: "Expired", tone: "danger" },
  SOLD: { label: "Sold", tone: "primary" },
  DELETED: { label: "Deleted", tone: "danger" },
};

export const LISTING_TYPE: Record<string, LabelInfo> = {
  RENT: { label: "Rent", tone: "info" },
  SALE: { label: "Sale", tone: "primary" },
};

export const BROKER_STATUS: Record<string, LabelInfo> = {
  PENDING_VERIFICATION: { label: "Pending Verification", tone: "warning" },
  VERIFIED: { label: "Verified", tone: "success" },
  SUSPENDED: { label: "Suspended", tone: "danger" },
  BLOCKED: { label: "Blocked", tone: "danger" },
};

export const BROKER_ROLE: Record<string, LabelInfo> = {
  BROKER: { label: "Broker", tone: "neutral" },
  ADMIN: { label: "Admin", tone: "primary" },
};

export const PROPERTY_TYPE_LABEL: Record<string, string> = {
  FLAT: "Flat",
  ROW_HOUSE_OR_BUNGALOW: "Row House / Bungalow",
  STUDIO: "Studio",
  PENT_HOUSE_OR_DUPLEX: "Penthouse / Duplex",
};

export const FURNISHING_LABEL: Record<string, string> = {
  UN_FURNISHED: "Unfurnished",
  SEMI_FURNISHED: "Semi-Furnished",
  FULLY_FURNISHED: "Fully Furnished",
};

export const FLOOR_LEVEL_LABEL: Record<string, string> = {
  LOWER: "Lower Floor",
  MIDDLE: "Middle Floor",
  HIGHER: "Higher Floor",
};

export const PROPERTY_AGE_LABEL: Record<string, string> = {
  NEW: "New",
  UNDER_CONSTRUCTION: "Under Construction",
  LESS_THAN_5_YEARS: "Less than 5 Years",
  "5_TO_10_YEARS": "5–10 Years",
  GREATER_THAN_10_YEARS: "More than 10 Years",
};

export const NOTIFICATION_TYPE_LABEL: Record<string, string> = {
  BROKER_CONTACT_REQUEST: "Contact Request",
  BROKER_DOWNLOADED_PHOTOS: "Photos Downloaded",
  PROPERTY_EXPIRING_TOMORROW: "Expiring Tomorrow",
  PROPERTY_EXPIRED: "Listing Expired",
  PROPERTY_RENEWED: "Listing Renewed",
  PROPERTY_VERIFIED: "Listing Verified",
  PROPERTY_FAVORITED: "Listing Favorited",
};

export const propertyStatus = (value?: string) => lookup(PROPERTY_STATUS, value);
/** A listing's own status. A rejected one is stored as a draft, so `propertyStatus` alone cannot tell. */
export const listingStatus = (property: Pick<Property, "status" | "rejection">): LabelInfo =>
  property.status === "DRAFTED" && property.rejection
    ? { label: "Rejected", tone: "danger" }
    : propertyStatus(property.status);

/** For filters and totals, where the API counts drafts and rejected listings together. */
export const statusGroupLabel = (value?: string) =>
  value === "DRAFTED" ? "Draft or rejected" : propertyStatus(value).label;

export const listingType = (value?: string) => lookup(LISTING_TYPE, value);
export const brokerStatus = (value?: string) => lookup(BROKER_STATUS, value ?? "PENDING_VERIFICATION");
export const brokerRole = (value?: string) => lookup(BROKER_ROLE, value ?? "BROKER");

export const label = (map: Record<string, string>, value?: string) =>
  value ? map[value] ?? humanize(value) : "";

export const notificationType = (value?: string) => label(NOTIFICATION_TYPE_LABEL, value) || "Unknown";

/** "2BHK Flat", from the BHK and property type, whichever shape the API sent. */
export function propertyTitle(property: Property) {
  const rawType = typeof property.propertyType === "string" ? property.propertyType : property.propertyType?.value;
  const typeLabel =
    (typeof property.propertyType === "object" ? property.propertyType?.label : undefined) ||
    label(PROPERTY_TYPE_LABEL, rawType);
  return [property.bhkType, typeLabel].filter(Boolean).join(" ") || "Property";
}

export function propertyAddress(property: Property, full = false) {
  const a = property.address;
  const parts = full
    ? [a?.projectName, a?.subArea, a?.areaName, a?.city, a?.pincode]
    : [a?.projectName, a?.areaName, a?.city];
  return parts.filter(Boolean).join(", ") || "No address";
}

/** ₹45,000 / ₹1.25 Cr / ₹85 L — compact Indian formatting, "/mo" for rentals. */
export function formatPrice(property: Property) {
  const price = property.pricing?.price;
  if (!price) return property.pricing?.formattedPrice ? `₹${property.pricing.formattedPrice}` : "—";
  let text: string;
  if (price >= 1_00_00_000) text = `₹${trim(price / 1_00_00_000)} Cr`;
  else if (price >= 1_00_000) text = `₹${trim(price / 1_00_000)} L`;
  else text = `₹${price.toLocaleString("en-IN")}`;
  return property.listingType === "RENT" ? `${text}/mo` : text;
}

const trim = (value: number) => Number(value.toFixed(2)).toString();

export function coverImage(property: Property) {
  const images = property.images ?? [];
  return (images.find((image) => image?.isPrimary) ?? images[0])?.url;
}

export function brokerOf(property: Property) {
  if (typeof property.brokerId === "object" && property.brokerId) {
    return {
      id: property.brokerId._id,
      name: `${property.brokerId.fname ?? ""} ${property.brokerId.lname ?? ""}`.trim(),
      email: property.brokerId.email,
      phone: property.brokerId.phone,
    };
  }
  if (property.broker) return { id: undefined, ...property.broker };
  return null;
}

export function daysUntil(date?: string): number | null {
  if (!date) return null;
  return Math.ceil((new Date(date).getTime() - Date.now()) / 86_400_000);
}

/** "12d left", "Expires today", "Expired 3d ago". */
export function expiryText(expiresAt?: string) {
  const days = daysUntil(expiresAt);
  if (days === null) return "No expiry";
  if (days < 0) return `Expired ${Math.abs(days)}d ago`;
  if (days === 0) return "Expires today";
  return `${days}d left`;
}

export function formatDate(value?: string, withTime = false) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  });
}

/** Keep digits only for an Indian mobile input, stripping a pasted +91/0 prefix, max 10 digits. */
export function sanitizeIndianMobile(value: string): string {
  let digits = value.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith("0")) {
    digits = digits.slice(1);
  }
  return digits.slice(0, 10);
}

/** Last 10 digits when at least 10 digits are present, otherwise "". */
export function normalizePhone(value?: string | null): string {
  const digits = String(value ?? "").replace(/\D/g, "");
  return digits.length >= 10 ? digits.slice(-10) : "";
}

/** Standard Indian display format: "+91 98765 43210". Returns "" when empty. */
export function formatPhone(value?: string | null): string {
  const trimmed = String(value ?? "").trim();
  if (!trimmed) return "";
  const p = normalizePhone(trimmed);
  if (!p) return trimmed.startsWith("+") ? trimmed : `+91 ${trimmed}`;
  return `+91 ${p.slice(0, 5)} ${p.slice(5)}`;
}
