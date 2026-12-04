"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ExternalLink, Heart, PenSquare } from "lucide-react";
import type { AdminPost } from "@/lib/admin-data";
import { fmtDate } from "@/lib/admin-format";
import { Badge, Empty, Status } from "@/components/admin/ui";
import DeleteButton from "@/components/admin/DeleteButton";
import {
  BulkBar, Checkbox, ListToolbar, bulkConfirm, statusOf, useBulkRunner, useSelection, type StatusTab,
} from "@/components/admin/BulkSelect";

type Row = Pick<AdminPost, "id" | "slug" | "title" | "date" | "coverEmoji" | "coverImageUrl" | "likes" | "published" | "publishAt" | "tags">;

export default function PostsTable({ posts }: { posts: Row[] }) {
  const [tab, setTab] = useState<StatusTab>("all");
  const [query, setQuery] = useState("");

  const counts = useMemo(() => {
    const c: Record<StatusTab, number> = { all: posts.length, published: 0, draft: 0, scheduled: 0 };
    for (const p of posts) c[statusOf(p.published, p.publishAt)] += 1;
    return c;
  }, [posts]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((p) => {
      if (tab !== "all" && statusOf(p.published, p.publishAt) !== tab) return false;
      if (!q) return true;
      return `${p.title} ${p.slug} ${p.tags.join(" ")}`.toLowerCase().includes(q);
    });
  }, [posts, tab, query]);

  const sel = useSelection(visible.map((p) => p.id));
  const { busy, run } = useBulkRunner("posts", sel.clear);

  const th = "whitespace-nowrap px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-gray-500";

  return (
    <div className="rounded-xl border border-gray-200 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <ListToolbar tab={tab} onTab={setTab} counts={counts} query={query} onQuery={setQuery} placeholder="Search title, slug or tag…" />
      <BulkBar
        count={sel.selectedIds.length}
        noun="post"
        busy={busy}
        onClear={sel.clear}
        onAction={(a) => run(a, sel.selectedIds, { confirmText: bulkConfirm(a, sel.selectedIds.length, "post") })}
      />

      {visible.length === 0 ? (
        <Empty
          text={posts.length === 0 ? "No posts yet" : "No posts match"}
          hint={posts.length === 0 ? "Write your first article with “New post”." : "Try another tab or search term."}
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-100 bg-gray-50/60">
              <tr>
                <th scope="col" className="w-10 py-2.5 pl-5 pr-2">
                  <Checkbox checked={sel.allChecked} indeterminate={sel.someChecked} onChange={sel.toggleAll} label="Select all visible posts" />
                </th>
                <th scope="col" className={th}>Post</th>
                <th scope="col" className={`${th} hidden sm:table-cell`}>Date</th>
                <th scope="col" className={th}>Status</th>
                <th scope="col" className={`${th} hidden text-right md:table-cell`}><Heart className="inline h-3.5 w-3.5" aria-label="Likes" /></th>
                <th scope="col" className={`${th} pr-5 text-right`}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {visible.map((post) => {
                const status = statusOf(post.published, post.publishAt);
                const checked = sel.isSelected(post.id);
                return (
                  <tr key={post.id} className={checked ? "bg-blue-50/40" : "hover:bg-gray-50/70"}>
                    <td className="py-3 pl-5 pr-2">
                      <Checkbox checked={checked} onChange={() => sel.toggle(post.id)} label={`Select ${post.title}`} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {post.coverImageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element -- Supabase storage URL
                          <img src={post.coverImageUrl} alt="" className="h-10 w-10 shrink-0 rounded-lg object-cover" />
                        ) : (
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-lg">{post.coverEmoji}</span>
                        )}
                        <div className="min-w-0">
                          <Link href={`/admin/posts/${post.id}/edit`} className="block max-w-xs truncate font-medium text-gray-900 hover:text-blue-700">
                            {post.title}
                          </Link>
                          <p className="truncate font-mono text-xs text-gray-400">/blog/{post.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="hidden whitespace-nowrap px-4 py-3 text-gray-500 sm:table-cell">{fmtDate(post.date)}</td>
                    <td className="whitespace-nowrap px-4 py-3">
                      {status === "scheduled" ? (
                        <Badge tone="info" dot>Scheduled · {fmtDate(post.publishAt, true)}</Badge>
                      ) : (
                        <button
                          type="button"
                          disabled={!!busy}
                          onClick={() => run(post.published ? "unpublish" : "publish", [post.id], { busyKey: `row:${post.id}` })}
                          title={post.published ? "Click to unpublish" : "Click to publish"}
                          className="rounded-full disabled:opacity-50"
                        >
                          <Status live={post.published} />
                        </button>
                      )}
                    </td>
                    <td className="hidden px-4 py-3 text-right tabular-nums text-gray-500 md:table-cell">{post.likes}</td>
                    <td className="py-3 pl-4 pr-5">
                      <div className="flex items-center justify-end gap-2">
                        {post.published && (
                          <Link href={`/blog/${post.slug}`} target="_blank" title="View live" aria-label={`View ${post.title} live`}
                            className="flex items-center rounded-lg border border-gray-200 px-2.5 py-1.5 text-gray-500 hover:border-gray-300 hover:text-gray-700">
                            <ExternalLink className="h-3.5 w-3.5" />
                          </Link>
                        )}
                        <Link href={`/admin/posts/${post.id}/edit`}
                          className="flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:border-gray-300 hover:bg-gray-50">
                          <PenSquare className="h-3.5 w-3.5" /> Edit
                        </Link>
                        <DeleteButton id={post.id} title={post.title} compact />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
