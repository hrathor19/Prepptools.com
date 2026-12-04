import Link from "next/link";
import { Plus } from "lucide-react";
import { getAllPostsAdmin } from "@/lib/admin-data";
import { requireAdminPage } from "@/lib/admin-users";
import { PageHeader } from "@/components/admin/ui";
import PostsTable from "@/components/admin/PostsTable";

export const dynamic = "force-dynamic";
export const metadata = { title: "Blog Posts" };

export default async function AdminPostsPage() {
  await requireAdminPage("any");
  const posts = await getAllPostsAdmin();
  const published = posts.filter((p) => p.published).length;
  const scheduled = posts.filter((p) => !p.published && p.publishAt).length;
  const drafts = posts.length - published - scheduled;

  // Only send what the table renders (not full post bodies) to the client.
  const rows = posts.map(({ id, slug, title, date, coverEmoji, coverImageUrl, likes, published, publishAt, tags }) => ({
    id, slug, title, date, coverEmoji, coverImageUrl, likes, published, publishAt, tags,
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Blog posts"
        description={`${posts.length} total · ${published} published · ${drafts} draft${drafts === 1 ? "" : "s"}${scheduled ? ` · ${scheduled} scheduled` : ""}`}
      >
        <Link href="/admin/posts/new" className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700">
          <Plus className="h-4 w-4" /> New post
        </Link>
      </PageHeader>
      <PostsTable posts={rows} />
    </div>
  );
}
