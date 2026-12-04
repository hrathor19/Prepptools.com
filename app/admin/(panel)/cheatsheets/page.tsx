import Link from "next/link";
import { Plus } from "lucide-react";
import { getAdminClient } from "@/lib/supabase";
import { requireAdminPage } from "@/lib/admin-users";
import { PageHeader } from "@/components/admin/ui";
import CoursesTable, { type CourseRow } from "@/components/admin/CoursesTable";

export const dynamic = "force-dynamic";
export const metadata = { title: "Courses" };

export default async function AdminCoursesPage() {
  const session = await requireAdminPage("any");
  const admin = getAdminClient();

  const [coursesRes, salesRes] = await Promise.all([
    admin.from("cheatsheets").select("*").order("created_at", { ascending: false }),
    // Sales counts are used only to warn before unpublishing/deleting a course with buyers.
    session.role === "admin"
      ? admin.from("purchases").select("cheatsheet_id").eq("status", "completed")
      : Promise.resolve({ data: [] as { cheatsheet_id: string }[], error: null }),
  ]);

  if (coursesRes.error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
        Couldn&apos;t load courses: {coursesRes.error.message}
      </div>
    );
  }

  const sales = new Map<string, number>();
  for (const p of (salesRes.data ?? []) as { cheatsheet_id: string }[]) {
    sales.set(String(p.cheatsheet_id), (sales.get(String(p.cheatsheet_id)) ?? 0) + 1);
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const courses: CourseRow[] = (coursesRes.data ?? []).map((s: any) => ({
    id: String(s.id),
    slug: s.slug,
    title: s.title,
    description: s.description ?? "",
    price: s.price ?? 0,
    category: s.category ?? "General",
    is_published: !!s.is_published,
    is_free: !!s.is_free,
    created_at: s.created_at,
    preview_image_url: s.preview_image_url ?? null,
    publish_at: s.publish_at ?? null,
    sales: sales.get(String(s.id)) ?? 0,
  }));

  const live = courses.filter((c) => c.is_published).length;

  return (
    <div className="space-y-6">
      <PageHeader title="Courses" description={`${courses.length} total · ${live} live · ${courses.length - live} not live`}>
        <Link href="/admin/cheatsheets/new" className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700">
          <Plus className="h-4 w-4" /> New course
        </Link>
      </PageHeader>
      <CoursesTable courses={courses} />
    </div>
  );
}
