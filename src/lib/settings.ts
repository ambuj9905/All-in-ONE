export const SITE = {
  name: "ALL IN ONE",
  tagline: "Wholesale Co.",
  phone: "+91 91628 19305",
  phoneHref: "tel:+919162819305",
  whatsapp: "919162819305",
  email: "allinonewholesale20@gmail.com",
  supportEmail: "allinonewholesale20@gmail.com",
  address: "Mico, Near Rohit Hotel & Satyam Palace, Mehta Colony, Sasaram, Bihar 821115",
  hours: "Mon – Sat, 10:00 AM – 7:00 PM IST",
  instagram: "https://www.instagram.com/allinone_store28",
  facebook: "",
  linkedin: "",
  youtube: "",
};

export const WHATSAPP_LINK = `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(
  "Hello ALL IN ONE! I would like to know more about your wholesale collection."
)}`;

export const FREE_SHIPPING_THRESHOLD = 5000;
export const SHIPPING_FLAT = 199;

export function formatINR(value: number): string {
  const hasPaise = Math.abs(value - Math.round(value)) > 0.004;
  return (
    "₹" +
    value.toLocaleString("en-IN", {
      minimumFractionDigits: hasPaise ? 2 : 0,
      maximumFractionDigits: hasPaise ? 2 : 0,
    })
  );
}

/** Catalogue price, or a range when one product has two variant prices. */
export function formatPriceRange(price: number, priceMax?: number): string {
  if (priceMax && priceMax > price) return `${formatINR(price)} – ${formatINR(priceMax)}`;
  return formatINR(price);
}

export function discountPercent(price: number, mrp: number): number {
  if (!mrp || mrp <= price) return 0;
  return Math.round(((mrp - price) / mrp) * 100);
}

export function formatDate(value: string): string {
  const d = new Date(value.includes("T") ? value : value.replace(" ", "T") + "Z");
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}
