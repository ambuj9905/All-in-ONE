export interface BlogPost {
  slug: string;
  title: string;
  date: string;
  tag: string;
  excerpt: string;
  body: string[];
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "how-to-choose-wholesale-products-for-your-shop",
    title: "How to choose the right wholesale products for your shop",
    date: "2026-12-20",
    tag: "Buying guide",
    excerpt: "Start with fast-moving daily items, check MOQ against your counter sales, and test new categories in small cartons before going big.",
    body: [
      "The safest way to grow a retail shop is to stock what sells every week. Household helpers, bottles and tumblers, lunch boxes and stationery move all year. Festive items like diyas and decorations bring higher margins in season, but plan them a month or two before the festival.",
      "Always compare the MOQ with your real weekly sales. One carton of 200 pieces sounds cheap per piece, but only order it if you can sell it in a reasonable time. Our catalogue shows the MOQ on every product so you can plan your cash.",
      "Start with two or three categories you already know. Add one new category in a small quantity, display it near the counter, and see how customers respond. Once a product sells out, mark it and reorder on ALL IN ONE from your account in a few clicks.",
      "Finally, watch the margin, not just the price. A product that sells fast at a small margin is often better than a slow mover with a big margin.",
    ],
  },
  {
    slug: "packing-and-dispatch-what-happens-after-you-order",
    title: "Packing and dispatch: what happens after you order",
    date: "2026-12-22",
    tag: "Updates",
    excerpt: "From order confirmation to courier tracking — here is the exact journey of your wholesale order.",
    body: [
      "When you place an order on ALL IN ONE, you get an order number and a confirmation email. Our team checks stock and calls you on the phone number you gave to confirm the items, quantity and payment method.",
      "After confirmation, the carton is packed and handed to a courier such as Delhivery. As soon as the tracking number is added, your order page updates and we email you the tracking link.",
      "You can always check the status from Track Order or from My Dashboard → My Orders. If the parcel is delayed, message us on WhatsApp with your order number and we will follow up with the courier.",
    ],
  },
  {
    slug: "new-features-otp-login-dashboard-reviews",
    title: "New on ALL IN ONE: OTP sign-in, full dashboard and customer reviews",
    date: "2026-12-28",
    tag: "New features",
    excerpt: "Sign in with a one-time code on email or mobile, manage everything from a new dashboard, and review products you have used.",
    body: [
      "Your ALL IN ONE account just got a big upgrade. You can now sign in with a 6-digit OTP sent to your email or mobile — no password to remember. Each code works once and expires in 10 minutes.",
      "The new dashboard brings everything together: order history with tracking, transaction history, cancellation and refund requests, notifications, your reviews, profile photo upload and password settings — all in one place.",
      "You can also review products you have bought. Reviews are checked by our team before they appear on the product page, so shoppers see honest, verified feedback.",
    ],
  },
];

export function getPost(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}
