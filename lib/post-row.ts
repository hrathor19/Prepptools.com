import { parsePublishAt } from "./schedule";

/** Maps the PostForm payload to a blog_posts row. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function postRow(body: any) {
  const publishAt = parsePublishAt(body.publishAt);
  return {
    slug: body.slug,
    title: body.title,
    excerpt: body.excerpt,
    content: body.content,
    author: body.author,
    date: body.date,
    read_time: Number(body.readTime),
    cover_emoji: body.coverEmoji,
    cover_image_url: body.coverImageUrl ?? null,
    tags: body.tags,
    // A scheduled post stays a draft until its publish time.
    published: publishAt ? false : !!body.published,
    publish_at: publishAt,
  };
}
