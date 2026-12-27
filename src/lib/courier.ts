export interface CourierDef {
  value: string;
  label: string;
  /** Public tracking URL. {awb} is replaced with the tracking number. Empty = use a web search link. */
  template: string;
}

export const COURIERS: CourierDef[] = [
  { value: "delhivery", label: "Delhivery", template: "https://www.delhivery.com/track/package/{awb}" },
  { value: "shiprocket", label: "Shiprocket", template: "https://shiprocket.co/tracking/{awb}" },
  { value: "bluedart", label: "Blue Dart", template: "https://www.bluedart.com/tracking/{awb}" },
  { value: "dtdc", label: "DTDC", template: "https://www.dtdc.in/tracking/tracking-results/?strCnno={awb}" },
  { value: "indiapost", label: "India Post", template: "" },
  { value: "ekart", label: "Ekart", template: "" },
  { value: "xpressbees", label: "Xpressbees", template: "" },
  { value: "other", label: "Other courier", template: "" },
];

export function courierLabel(value: string): string {
  const found = COURIERS.find((c) => c.value === value);
  return found ? found.label : value;
}

/** Suggested tracking link. Unknown couriers fall back to a web search for the AWB number. */
export function autoTrackingUrl(courier: string, awb: string): string {
  const clean = awb.trim();
  if (!clean) return "";
  const found = COURIERS.find((c) => c.value === courier);
  if (found?.template) return found.template.replace("{awb}", encodeURIComponent(clean));
  const label = found ? found.label : courier.trim() || "courier";
  return `https://www.google.com/search?q=${encodeURIComponent(`${label} tracking ${clean}`)}`;
}

export function isHttpUrl(value: string): boolean {
  try {
    const u = new URL(value);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

/** Custom link if the admin entered one, otherwise the suggested courier link. */
export function trackingUrlFor(courier: string, awb: string, customUrl?: string): string {
  const custom = (customUrl || "").trim();
  if (custom && isHttpUrl(custom)) return custom;
  return autoTrackingUrl(courier, awb);
}
