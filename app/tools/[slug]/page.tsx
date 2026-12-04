import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronRight, ArrowLeft, ChevronDown, Calculator, TrendingUp, Type, ArrowLeftRight, Heart, Code2, Palette, Clock, FileImage, Sparkles } from "lucide-react";
import { getToolBySlug, getCategoryById, getToolsByCategory, isMostUsed, tools, type Tool } from "@/lib/tools-data";
import MostUsedBadge from "@/components/MostUsedBadge";
import { getVariant, getVariantsOf, toolVariants } from "@/lib/tool-variants";
import ToolIcon from "@/components/ToolIcon";
import { toolDescriptions } from "@/lib/tool-descriptions";
import { faqData } from "@/lib/faq-data";
import { alsoUsed } from "@/lib/also-used-data";
import ToolCard from "@/components/ToolCard";
import FeedbackWidget from "@/components/FeedbackWidget";
import ToolRating from "@/components/ToolRating";
import FavouriteToolButton from "@/components/tools/FavouriteToolButton";
import ToolRunner from "./ToolRunner";


const categoryIconMap: Record<string, React.ReactNode> = {
  text: <Type className="w-4 h-4" />,
  math: <Calculator className="w-4 h-4" />,
  converters: <ArrowLeftRight className="w-4 h-4" />,
  finance: <TrendingUp className="w-4 h-4" />,
  health: <Heart className="w-4 h-4" />,
  developer: <Code2 className="w-4 h-4" />,
  color: <Palette className="w-4 h-4" />,
  datetime: <Clock className="w-4 h-4" />,
  pdf: <FileImage className="w-4 h-4" />,
  image: <Palette className="w-4 h-4" />,
  "ai-tools": <Sparkles className="w-4 h-4" />,
};


export async function generateStaticParams() {
  return [...tools.map((t) => ({ slug: t.slug })), ...toolVariants.map((v) => ({ slug: v.slug }))];
}

/** Resolves a tool or a keyword variant page to what the page renders. */
function resolve(slug: string) {
  const variant = getVariant(slug);
  if (variant) {
    const parent = getToolBySlug(variant.parent);
    if (!parent) return null;
    const tool: Tool = { ...parent, slug: variant.slug, name: variant.name, description: variant.description, tags: variant.tags };
    return {
      tool, parent, variant, componentSlug: parent.slug, preset: variant.preset,
      title: variant.title,
      faqs: variant.faqs,
      description: { howItWorks: variant.howItWorks, whyUse: variant.whyUse },
    };
  }
  const tool = getToolBySlug(slug);
  if (!tool) return null;
  return {
    tool, parent: tool, variant: undefined, componentSlug: slug, preset: undefined,
    title: `${tool.name} — Free Online Tool`,
    faqs: faqData[slug] ?? [],
    description: toolDescriptions[slug],
  };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const r = resolve(slug);
  if (!r) return { title: "Tool Not Found" };
  const { tool } = r;
  const url = `https://www.prepptools.com/tools/${slug}`;
  return {
    title: r.title,
    description: tool.description,
    keywords: [...tool.tags, tool.name, "free online", "PreppTools"],
    alternates: { canonical: url },
    openGraph: {
      title: r.title,
      description: tool.description,
      url,
      type: "website",
    },
    twitter: {
      card: "summary",
      title: r.title,
      description: tool.description,
    },
  };
}

export default async function ToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const r = resolve(slug);
  if (!r) notFound();
  const { tool, parent, variant, componentSlug, preset } = r;
  const presetChips = getVariantsOf(parent.slug).filter((v) => v.slug !== slug);

  const category = getCategoryById(tool.category);
  const related = getToolsByCategory(tool.category)
    .filter((t) => t.slug !== tool.slug)
    .slice(0, 3);

  const faqs = r.faqs;
  const description = r.description;

  const alsoUsedSlugs = alsoUsed[componentSlug] ?? [];
  const alsoUsedTools = alsoUsedSlugs
    .map((s) => getToolBySlug(s))
    .filter((t) => t !== undefined)
    .slice(0, 3);

  const jsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: tool.name,
    description: tool.description,
    url: `https://www.prepptools.com/tools/${slug}`,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    provider: { "@type": "Organization", name: "PreppTools", url: "https://www.prepptools.com" },
  };

  if (faqs.length > 0) {
    jsonLd["mainEntity"] = {
      "@type": "FAQPage",
      mainEntity: faqs.map((faq) => ({
        "@type": "Question",
        name: faq.q,
        acceptedAnswer: { "@type": "Answer", text: faq.a },
      })),
    };
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm text-gray-400 mb-6">
        <Link href="/" className="hover:text-gray-600 dark:hover:text-gray-300 transition-colors">Home</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href="/tools" className="hover:text-gray-600 dark:hover:text-gray-300 transition-colors">Tools</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href={`/tools?category=${tool.category}`} className="hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
          {category?.name}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        {variant && (
          <>
            <Link href={`/tools/${parent.slug}`} className="hover:text-gray-600 dark:hover:text-gray-300 transition-colors">{parent.name}</Link>
            <ChevronRight className="w-3.5 h-3.5" />
          </>
        )}
        <span className="text-gray-600 dark:text-gray-300 font-medium">{tool.name}</span>
      </nav>

      {/* Tool Header */}
      <div className="flex items-start gap-4 mb-8">
        <div className={`flex-shrink-0 w-14 h-14 rounded-2xl flex items-center justify-center ${category?.bgColor ?? "bg-blue-50"} ${category?.color ?? "text-blue-600"}`}>
          <ToolIcon name={tool.icon} className="w-7 h-7" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <Link
              href={`/tools?category=${tool.category}`}
              className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full ${category?.bgColor} ${category?.color} ${category?.borderColor} border`}
            >
              {categoryIconMap[tool.category]}
              {category?.name}
            </Link>
            <span className="text-xs bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 border border-green-200 dark:border-green-700 px-2.5 py-1 rounded-full font-medium">
              Free
            </span>
            {isMostUsed(parent.slug) && <MostUsedBadge size="md" />}
          </div>
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">{tool.name}</h1>
              <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm sm:text-base">{tool.description}</p>
            </div>
            <FavouriteToolButton slug={slug} />
          </div>
        </div>
      </div>

      {/* Tool Panel */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-sm p-6 mb-10">
        <ToolRunner slug={componentSlug} preset={preset} />
      </div>

      {/* Popular presets (keyword pages for this tool) */}
      {presetChips.length > 0 && (
        <div className="-mt-6 mb-10">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-2">Popular presets</p>
          <div className="flex flex-wrap gap-2">
            {variant && (
              <Link href={`/tools/${parent.slug}`} className="text-sm px-3 py-1.5 rounded-full border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-blue-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                {parent.name}
              </Link>
            )}
            {presetChips.map((v) => (
              <Link key={v.slug} href={`/tools/${v.slug}`} className="text-sm px-3 py-1.5 rounded-full border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-blue-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                {v.chip}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* SEO Description */}
      {description && (
        <div className="bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 mb-8 space-y-5">
          <div>
            <h2 className="text-base font-bold text-gray-900 dark:text-white mb-2">How it works</h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{description.howItWorks}</p>
          </div>
          <div>
            <h2 className="text-base font-bold text-gray-900 dark:text-white mb-2">Why use this tool?</h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{description.whyUse}</p>
          </div>
        </div>
      )}

      {/* FAQ */}
      {faqs.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Frequently Asked Questions</h2>
          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <details
                key={i}
                className="group bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden"
              >
                <summary className="flex items-center justify-between gap-3 px-5 py-4 cursor-pointer list-none font-medium text-sm text-gray-800 dark:text-gray-100 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                  {faq.q}
                  <ChevronDown className="w-4 h-4 shrink-0 text-gray-400 group-open:rotate-180 transition-transform duration-200" />
                </summary>
                <div className="px-5 pb-4 text-sm text-gray-600 dark:text-gray-300 leading-relaxed border-t border-gray-100 dark:border-gray-700 pt-3">
                  {faq.a}
                </div>
              </details>
            ))}
          </div>
        </div>
      )}

      {/* Rating + Feedback */}
      <div className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl px-5 py-4 mb-8 flex flex-col sm:flex-row sm:items-center gap-4">
        <ToolRating slug={componentSlug} />
        <span className="hidden sm:block w-px h-6 bg-gray-200 dark:bg-gray-600" />
        <FeedbackWidget slug={componentSlug} />
      </div>

      {/* Back link */}
      <Link href="/tools" className="inline-flex items-center gap-2 text-sm text-gray-400 dark:text-gray-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors mb-10">
        <ArrowLeft className="w-4 h-4" />
        Back to all tools
      </Link>

      {/* People Also Used */}
      {alsoUsedTools.length > 0 && (
        <div className="mb-10">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">People Also Used</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {alsoUsedTools.map((t) => (
              <ToolCard key={t.slug} tool={t} />
            ))}
          </div>
        </div>
      )}

      {/* Related Tools */}
      {related.length > 0 && (
        <div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
            More {category?.name} Tools
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {related.map((t) => (
              <ToolCard key={t.slug} tool={t} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
