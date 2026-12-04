import Link from "next/link";
import { FileText, Images, Trash2 } from "lucide-react";
import { requireAdminPage } from "@/lib/admin-users";
import { param, withParams } from "@/lib/admin-format";
import { MEDIA_BUCKETS, formatBytes, isMediaBucket, listMedia, loadMediaReferences, usageOf, type MediaBucket } from "@/lib/admin-media";
import { Card, Empty, PageHeader, StatTile } from "@/components/admin/ui";
import MediaGrid, { UploadImageButton, type GridFile } from "@/components/admin/MediaGrid";

export const dynamic = "force-dynamic";
export const metadata = { title: "Media" };

export default async function MediaPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdminPage("any");
  const sp = await searchParams;
  const bucketParam = param(sp, "bucket");
  const bucket: MediaBucket = isMediaBucket(bucketParam) ? bucketParam : "blog-covers";
  const unusedOnly = param(sp, "unused") === "1";

  const [images, pdfs, refs] = await Promise.all([listMedia("blog-covers"), listMedia("cheatsheets"), loadMediaReferences()]);
  const listing = bucket === "blog-covers" ? images : pdfs;

  const all: GridFile[] = listing.files.map((f) => ({
    path: f.path,
    name: f.name,
    size: formatBytes(f.size),
    createdAt: f.createdAt,
    url: f.url,
    isImage: (f.mimetype ?? "").startsWith("image/") || /\.(png|jpe?g|webp|gif|avif|svg)$/i.test(f.name),
    usage: usageOf(bucket, f.path, refs),
  }));
  const unusedCount = all.filter((f) => f.usage.length === 0).length;
  const shown = unusedOnly ? all.filter((f) => f.usage.length === 0) : all;

  const total = (files: { size: number }[]) => formatBytes(files.reduce((a, f) => a + f.size, 0));

  return (
    <div className="space-y-6">
      <PageHeader title="Media library" description="Every image and course PDF you've uploaded, and where each one is used.">
        <UploadImageButton />
      </PageHeader>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatTile label="Images" period="blog-covers bucket" value={String(images.files.length)} foot={`${total(images.files)} stored`} icon={Images}
          href={withParams("/admin/media", {}, { bucket: "blog-covers" })} />
        <StatTile label="Course PDFs" period="cheatsheets bucket (private)" value={String(pdfs.files.length)} foot={`${total(pdfs.files)} stored`} icon={FileText}
          href={withParams("/admin/media", {}, { bucket: "cheatsheets" })} />
        <StatTile label="Clean-up candidates" period={`Unused ${MEDIA_BUCKETS[bucket].label.toLowerCase()}`} value={String(unusedCount)} icon={Trash2}
          tone={unusedCount ? "warning" : "default"} foot={unusedCount ? "Not referenced by any post or course" : "Everything is in use"}
          href={unusedCount ? withParams("/admin/media", {}, { bucket, unused: 1 }) : undefined} />
      </div>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-3">
          <div role="tablist" aria-label="Bucket" className="inline-flex rounded-lg bg-gray-100 p-0.5">
            {(Object.keys(MEDIA_BUCKETS) as MediaBucket[]).map((b) => {
              const active = b === bucket;
              const count = (b === "blog-covers" ? images : pdfs).files.length;
              return (
                <Link key={b} role="tab" aria-selected={active} href={withParams("/admin/media", {}, { bucket: b })}
                  className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium ${active ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-800"}`}>
                  {MEDIA_BUCKETS[b].label}
                  <span className="rounded-full bg-gray-200/70 px-1.5 text-[11px] tabular-nums text-gray-600">{count}</span>
                </Link>
              );
            })}
          </div>
          <Link
            href={withParams("/admin/media", {}, unusedOnly ? { bucket } : { bucket, unused: 1 })}
            aria-pressed={unusedOnly}
            className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm font-medium ${unusedOnly ? "border-amber-300 bg-amber-50 text-amber-800" : "border-gray-200 text-gray-600 hover:bg-gray-50"}`}
          >
            <span className={`h-2 w-2 rounded-full ${unusedOnly ? "bg-amber-500" : "bg-gray-300"}`} />
            Unused only ({unusedCount})
          </Link>
        </div>
        <p className="border-b border-gray-100 px-5 py-2 text-xs text-gray-500">{MEDIA_BUCKETS[bucket].description}</p>

        {listing.error ? (
          <Empty text="Couldn't load this bucket" hint={listing.error} />
        ) : shown.length === 0 ? (
          <Empty text={unusedOnly ? "No unused files" : "No files yet"} hint={unusedOnly ? "Everything here is referenced by a post or course." : undefined} />
        ) : (
          <MediaGrid bucket={bucket} files={shown} />
        )}
      </Card>
    </div>
  );
}
