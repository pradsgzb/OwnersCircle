export const brand = process.env.NEXT_PUBLIC_APP_NAME || "OwnersCircle";
export const statuses = {
  ready: "Available now",
  future: "Available from",
  occupied: "Tenant occupied",
  notice: "Serving notice",
  negotiating: "In negotiation",
  reserved: "Reserved",
  self: "Self-occupied",
  maintenance: "Maintenance",
  paused: "Unavailable",
  unlisted: "Off market",
} as const;
export const layouts = [
  "Unspecified",
  "Studio",
  "1 RK",
  "1 BHK",
  "1.5 BHK",
  "2 BHK",
  "2.5 BHK",
  "3 BHK",
  "3.5 BHK",
  "4 BHK",
  "5 BHK",
  "Duplex",
  "Penthouse",
  "Villa",
] as const;
export const furnishings = ["Unspecified", "Unfurnished", "Semi-furnished", "Fully furnished"] as const;
export type Status = keyof typeof statuses;
export type Member = {
  id: string;
  community_id: string;
  name: string;
  role: "owner" | "admin";
  community: string;
};
export type Flat = {
  id: string;
  label: string;
  layout: (typeof layouts)[number];
  furnishing: (typeof furnishings)[number];
  status: Status;
  available_on: string | null;
  rent_inr: number | null;
  mine: boolean;
  inventory: string | null;
  share_rent: boolean | null;
};
export type Invite = {
  id: string;
  label: string;
  expiry: string;
  state: "Claimed" | "Revoked" | "Expired" | "Pending";
};
export type Lead = {
  id: string;
  author: string;
  mine: boolean;
  recipient: string | null;
  layout: string;
  budget_inr: number;
  move_on: string;
};
export type Dashboard = {
  me: Member;
  flats: Flat[];
  leads: Lead[];
  invitations: Invite[];
  today: string;
};
export function dateInIndia(offset = 0, now = new Date()) {
  const date = new Date(now.getTime() + offset * 86400000);
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Kolkata" }).format(date);
}
export function statusText(f: Flat, today: string) {
  if (f.available_on && f.available_on <= today) return "Confirm availability";
  return statuses[f.status];
}
export function money(value: number | null) {
  return value === null
    ? "—"
    : new Intl.NumberFormat("en-IN", {
        currency: "INR",
        style: "currency",
        maximumFractionDigits: 0,
      }).format(value);
}
export function dateLabel(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));
}
export function matches(f: Flat, l: Lead, today: string) {
  return (
    f.layout === l.layout &&
    f.rent_inr !== null &&
    f.rent_inr <= l.budget_inr &&
    l.move_on >= today &&
    (f.status === "ready" ||
      (f.status === "future" &&
        f.available_on !== null &&
        f.available_on > today &&
        f.available_on <= l.move_on))
  );
}

export function flatKey(label: string) {
  return label
    .normalize("NFKC")
    .toUpperCase()
    .replace(/[\s‐‑–—-]/gu, "");
}
