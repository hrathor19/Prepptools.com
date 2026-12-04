"use client";

import Link from "next/link";
import FavoriteButton from "./FavoriteButton";
import { ArrowRight } from "lucide-react";
import ToolIcon from "./ToolIcon";
import type { Tool } from "@/lib/tools-data";
import { categories, isMostUsed } from "@/lib/tools-data";
import MostUsedBadge from "./MostUsedBadge";


export default function ToolCard({ tool }: { tool: Tool }) {
  const category = categories.find((c) => c.id === tool.category);

  return (
    <Link
      href={`/tools/${tool.slug}`}
      className="group relative block bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-5 hover:border-blue-300 dark:hover:border-blue-500 hover:shadow-md transition-all duration-200"
    >
      {/* Favorite button */}
      <div className="absolute top-3 right-3">
        <FavoriteButton slug={tool.slug} />
      </div>

      <div className="flex items-start gap-4">
        <div
          className={`flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center ${category?.bgColor ?? "bg-blue-50"} ${category?.color ?? "text-blue-600"}`}
        >
          <ToolIcon name={tool.icon} className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0 pr-6">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors flex min-w-0 items-center gap-1.5">
            <span className="truncate">{tool.name}</span>
            {isMostUsed(tool.slug) && <MostUsedBadge />}
            <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity -translate-x-1 group-hover:translate-x-0 transform duration-200" />
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 leading-relaxed line-clamp-2">
            {tool.description}
          </p>
        </div>
      </div>
    </Link>
  );
}
