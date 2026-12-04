import { getAdminClient } from "@/lib/supabase";
import { requireAdminPage } from "@/lib/admin-users";
import { PageHeader } from "@/components/admin/ui";
import CategoryManager from "@/components/admin/CategoryManager";

export const metadata = { title: "Categories" };
export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  await requireAdminPage("any");
  const admin = getAdminClient();
  const { data } = await admin
    .from("course_categories")
    .select("id, name")
    .order("name");

  const categories: { id: string; name: string }[] = data ?? [];

  return (
    <div className="space-y-6">
      <PageHeader title="Course categories" description="Categories you can pick when adding or editing a course." />
      <CategoryManager initialCategories={categories} />
    </div>
  );
}
