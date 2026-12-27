import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ChatWidget from "@/components/ChatWidget";
import { getCategories } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const categories = (await getCategories()).map((c) => ({ id: c.id, name: c.name, slug: c.slug }));
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Header categories={categories} />
      <main id="main">{children}</main>
      <Footer />
      <ChatWidget />
    </>
  );
}
