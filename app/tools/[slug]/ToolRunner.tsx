"use client";

import { Component, useEffect, type ReactNode } from "react";
import { RotateCcw } from "lucide-react";
import { toolComponents } from "@/components/tools";
import { addRecentTool } from "@/hooks/useRecentTools";
import { track } from "@/lib/track";
import type { ToolPreset } from "@/lib/tool-types";

/**
 * Catches a crash inside a tool so the rest of the page keeps working, shows a
 * friendly reset panel, and reports the tool slug (no personal data) so broken
 * tools show up in the admin Analytics page.
 */
class ToolErrorBoundary extends Component<{ slug: string; children: ReactNode }, { failed: boolean; attempt: number }> {
  state = { failed: false, attempt: 0 };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error(`Tool "${this.props.slug}" crashed:`, error);
    track("tool_error", { ref: this.props.slug });
  }

  componentDidUpdate(prev: { slug: string }) {
    if (prev.slug !== this.props.slug && this.state.failed) this.setState({ failed: false });
  }

  render() {
    if (!this.state.failed) return <div key={this.state.attempt} data-testid="tool-runner">{this.props.children}</div>;
    return (
      <div role="alert" data-testid="tool-crashed" className="text-center py-12">
        <p className="font-semibold text-gray-800 dark:text-gray-100">Something went wrong in this tool.</p>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Reload the tool and try again. The problem has been reported so we can fix it.
        </p>
        <div className="mt-5 flex justify-center gap-3">
          <button
            onClick={() => this.setState((s) => ({ failed: false, attempt: s.attempt + 1 }))}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <RotateCcw className="h-4 w-4" /> Reload the tool
          </button>
          <button
            onClick={() => window.location.reload()}
            className="rounded-xl border border-gray-200 dark:border-gray-600 px-4 py-2 text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
          >
            Refresh page
          </button>
        </div>
      </div>
    );
  }
}

export default function ToolRunner({ slug, preset }: { slug: string; preset?: ToolPreset }) {
  useEffect(() => {
    addRecentTool(slug);
  }, [slug]);

  const ToolComponent = toolComponents[slug];

  if (!ToolComponent) {
    return (
      <div data-testid="tool-coming-soon" className="text-center py-16 text-gray-400 dark:text-gray-500">
        <p className="text-4xl mb-3">🚧</p>
        <p className="font-medium text-gray-600 dark:text-gray-300">This tool is coming soon!</p>
        <p className="text-sm mt-1">We&apos;re working on it.</p>
      </div>
    );
  }

  return (
    <ToolErrorBoundary slug={slug}>
      <ToolComponent preset={preset} />
    </ToolErrorBoundary>
  );
}
