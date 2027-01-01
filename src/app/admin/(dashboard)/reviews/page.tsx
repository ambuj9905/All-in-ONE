import AdminReviewsClient from "@/components/admin/AdminReviewsClient";
import { getAllReviews } from "@/lib/community";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  const reviews = await getAllReviews();
  return <AdminReviewsClient reviews={reviews} />;
}
