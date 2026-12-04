"use client";

import { useMemo, useState } from "react";
import { format, type SqlLanguage, type KeywordCase } from "sql-formatter";
import { CopyButton, ErrorNote, labelCls, panelCls, segBtn, textareaCls } from "./ToolKit";

const DIALECTS: { id: SqlLanguage; label: string }[] = [
  { id: "sql", label: "Standard SQL" },
  { id: "postgresql", label: "PostgreSQL" },
  { id: "mysql", label: "MySQL" },
  { id: "mariadb", label: "MariaDB" },
  { id: "sqlite", label: "SQLite" },
  { id: "bigquery", label: "BigQuery" },
  { id: "transactsql", label: "SQL Server (T-SQL)" },
  { id: "plsql", label: "Oracle PL/SQL" },
  { id: "snowflake", label: "Snowflake" },
  { id: "redshift", label: "Redshift" },
  { id: "spark", label: "Spark SQL" },
];

const SAMPLE = `select u.id, u.name, count(o.id) as orders, sum(o.amount) total from users u left join orders o on o.user_id = u.id where u.created_at >= '2026-01-01' and u.status in ('active','trial') group by u.id, u.name having count(o.id) > 2 order by total desc limit 20;`;

/** Collapses whitespace outside string literals and comments. */
function minify(sql: string) {
  let out = "";
  let i = 0;
  while (i < sql.length) {
    const ch = sql[i];
    if (ch === "'" || ch === '"' || ch === "`") {
      const end = sql.indexOf(ch, i + 1);
      const j = end === -1 ? sql.length : end + 1;
      out += sql.slice(i, j);
      i = j;
    } else if (ch === "-" && sql[i + 1] === "-") {
      const nl = sql.indexOf("\n", i);
      i = nl === -1 ? sql.length : nl + 1; // drop line comments
    } else if (ch === "/" && sql[i + 1] === "*") {
      const end = sql.indexOf("*/", i + 2);
      i = end === -1 ? sql.length : end + 2; // drop block comments
    } else if (/\s/.test(ch)) {
      if (out && !/\s$/.test(out)) out += " ";
      i++;
    } else {
      out += ch;
      i++;
    }
  }
  return out.replace(/\s*([(),;=<>])\s*/g, "$1").replace(/,/g, ", ").trim();
}

export default function SQLFormatter() {
  const [sql, setSql] = useState(SAMPLE);
  const [dialect, setDialect] = useState<SqlLanguage>("sql");
  const [keywordCase, setKeywordCase] = useState<KeywordCase>("upper");
  const [indent, setIndent] = useState<2 | 4 | "tab">(2);
  const [mode, setMode] = useState<"format" | "minify">("format");

  const { output, error } = useMemo(() => {
    if (!sql.trim()) return { output: "", error: "" };
    if (mode === "minify") return { output: minify(sql), error: "" };
    try {
      return {
        output: format(sql, {
          language: dialect,
          keywordCase,
          tabWidth: indent === "tab" ? 2 : indent,
          useTabs: indent === "tab",
          linesBetweenQueries: 1,
        }),
        error: "",
      };
    } catch (e) {
      return { output: "", error: (e as Error).message.split("\n")[0] };
    }
  }, [sql, dialect, keywordCase, indent, mode]);

  const selectCls = "border border-gray-300 dark:border-gray-600 rounded-lg px-2 py-1.5 text-sm bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-100";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex gap-2">
          <button onClick={() => setMode("format")} className={segBtn(mode === "format")}>Beautify</button>
          <button onClick={() => setMode("minify")} className={segBtn(mode === "minify")}>Minify</button>
        </div>
        {mode === "format" && (
          <>
            <label className="flex flex-col gap-1 text-xs text-gray-500">Dialect
              <select value={dialect} onChange={(e) => setDialect(e.target.value as SqlLanguage)} className={selectCls}>
                {DIALECTS.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-xs text-gray-500">Keywords
              <select value={keywordCase} onChange={(e) => setKeywordCase(e.target.value as KeywordCase)} className={selectCls}>
                <option value="upper">UPPERCASE</option>
                <option value="lower">lowercase</option>
                <option value="preserve">Keep as typed</option>
              </select>
            </label>
            <label className="flex flex-col gap-1 text-xs text-gray-500">Indent
              <select value={String(indent)} onChange={(e) => setIndent(e.target.value === "tab" ? "tab" : (Number(e.target.value) as 2 | 4))} className={selectCls}>
                <option value="2">2 spaces</option>
                <option value="4">4 spaces</option>
                <option value="tab">Tabs</option>
              </select>
            </label>
          </>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <label htmlFor="sql-in" className={labelCls}>SQL query</label>
          <textarea id="sql-in" value={sql} onChange={(e) => setSql(e.target.value)} rows={16} spellCheck={false}
            placeholder="Paste a SQL query…" className={`${textareaCls} font-mono`} />
        </div>
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <p className={labelCls + " !mb-0"}>{mode === "format" ? "Formatted" : "Minified"}</p>
            <CopyButton text={output} className="!px-3 !py-1" />
          </div>
          <pre className={`${panelCls} p-4 text-sm font-mono text-gray-800 dark:text-gray-100 overflow-auto h-[386px] whitespace-pre`}>{output}</pre>
        </div>
      </div>
      {error && <ErrorNote>Couldn&apos;t format this query for {DIALECTS.find((d) => d.id === dialect)?.label}: {error}. Try a different dialect.</ErrorNote>}
    </div>
  );
}
