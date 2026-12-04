"use client";

import { useMemo, useState } from "react";
import { dump, loadAll, YAMLException } from "js-yaml";
import { ArrowLeftRight, Download } from "lucide-react";
import { CopyButton, ErrorNote, btnSecondary, downloadBlob, labelCls, panelCls, segBtn, textareaCls } from "./ToolKit";

type Mode = "yaml-to-json" | "json-to-yaml";

const SAMPLE_YAML = `# docker-compose style example
version: "3.9"
services:
  web:
    image: nginx:1.27
    ports:
      - "8080:80"
    environment:
      NODE_ENV: production
      DEBUG: false
  db:
    image: postgres:16
    volumes: [db-data:/var/lib/postgresql/data]
volumes:
  db-data: {}
`;

export default function YAMLJSONConverter() {
  const [mode, setMode] = useState<Mode>("yaml-to-json");
  const [input, setInput] = useState(SAMPLE_YAML);
  const [indent, setIndent] = useState(2);

  const { output, error } = useMemo(() => {
    if (!input.trim()) return { output: "", error: "" };
    try {
      if (mode === "yaml-to-json") {
        const docs = loadAll(input);
        const value = docs.length === 1 ? docs[0] : docs;
        return { output: JSON.stringify(value, null, indent), error: "" };
      }
      const value = JSON.parse(input);
      return { output: dump(value, { indent, lineWidth: 120, noRefs: true }), error: "" };
    } catch (e) {
      if (e instanceof YAMLException) {
        const m = e.mark;
        const where = m ? `line ${m.line + 1}, column ${m.column + 1}` : "unknown position";
        return { output: "", error: `YAML error at ${where}: ${e.reason}` };
      }
      const msg = (e as Error).message;
      // Translate "position N" from JSON.parse into a line/column.
      const pos = msg.match(/position (\d+)/);
      if (pos) {
        const before = input.slice(0, Number(pos[1]));
        const line = before.split("\n").length;
        const col = before.length - before.lastIndexOf("\n");
        return { output: "", error: `JSON error at line ${line}, column ${col}: ${msg}` };
      }
      return { output: "", error: `JSON error: ${msg}` };
    }
  }, [input, mode, indent]);

  function switchMode(next: Mode) {
    if (next === mode) return;
    if (output && !error) setInput(output);
    setMode(next);
  }

  const outExt = mode === "yaml-to-json" ? "json" : "yaml";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={() => switchMode("yaml-to-json")} className={segBtn(mode === "yaml-to-json")}>YAML → JSON</button>
        <button onClick={() => switchMode("json-to-yaml")} className={segBtn(mode === "json-to-yaml")}>JSON → YAML</button>
        <button onClick={() => switchMode(mode === "yaml-to-json" ? "json-to-yaml" : "yaml-to-json")} className="p-2 text-gray-400 hover:text-blue-600" aria-label="Swap direction">
          <ArrowLeftRight className="w-4 h-4" />
        </button>
        <div className="ml-auto flex items-center gap-2">
          <span className="text-sm text-gray-600 dark:text-gray-300">Indent</span>
          {[2, 4].map((n) => <button key={n} onClick={() => setIndent(n)} className={segBtn(indent === n)}>{n}</button>)}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <label htmlFor="yj-in" className={labelCls}>{mode === "yaml-to-json" ? "YAML" : "JSON"}</label>
          <textarea id="yj-in" value={input} onChange={(e) => setInput(e.target.value)} rows={18} spellCheck={false} className={`${textareaCls} font-mono`} />
        </div>
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <p className={labelCls + " !mb-0"}>{mode === "yaml-to-json" ? "JSON" : "YAML"}</p>
            <div className="flex gap-2">
              <CopyButton text={output} className="!px-3 !py-1" />
              <button onClick={() => downloadBlob(output, `converted.${outExt}`, mode === "yaml-to-json" ? "application/json" : "application/yaml")}
                disabled={!output} className={`${btnSecondary} !px-3 !py-1`}><Download className="w-4 h-4" />Download</button>
            </div>
          </div>
          <pre className={`${panelCls} p-4 text-sm font-mono text-gray-800 dark:text-gray-100 overflow-auto h-[434px] whitespace-pre`}>{output}</pre>
        </div>
      </div>
      {error && <ErrorNote>{error}</ErrorNote>}
      <p className="text-xs text-gray-400">Multi-document YAML (separated by ---) becomes a JSON array. Comments and anchors aren&apos;t kept when converting, because JSON can&apos;t store them.</p>
    </div>
  );
}
