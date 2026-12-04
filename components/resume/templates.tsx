// Visual resume templates. Each renders one A4 page (794 × 1123 CSS px at
// 96 dpi) from ResumeData. Inline styles keep them self-contained, so any
// accent colour works and the printed PDF matches the on-screen preview.
import type { CSSProperties, ReactNode } from "react";
import { contactItems, lines, view, type ResumeData } from "@/lib/resume/types";

export const A4 = { width: 794, height: 1123 };

const SANS = 'Inter, "Segoe UI", "Helvetica Neue", Helvetica, Arial, sans-serif';
const SERIF = 'Georgia, Cambria, "Times New Roman", serif';

export type TemplateProps = { data: ResumeData; accent: string };

export type TemplateMeta = {
  id: string;
  name: string;
  description: string;
  /** "ATS-safe": single column, plain structure. "Two-column": some ATS read columns out of order. */
  layout: "ATS-safe" | "Two-column";
  style: "Classic" | "Modern" | "Creative";
  accents: string[];
  /** Role sample used for the gallery preview. */
  sample: string;
  Component: (p: TemplateProps) => ReactNode;
};

// ── Shared building blocks ───────────────────────────────────────────────────
/** Page wrapper. box-decoration-break: clone repeats the padding on every printed page. */
const page = (extra: CSSProperties = {}): CSSProperties => ({
  width: A4.width,
  minHeight: A4.height,
  boxSizing: "border-box",
  background: "#fff",
  color: "#1f2937",
  textAlign: "left", // don't inherit centring from a wrapping <button> (gallery cards)
  fontSize: 12.5,
  lineHeight: 1.5,
  WebkitBoxDecorationBreak: "clone",
  boxDecorationBreak: "clone",
  WebkitPrintColorAdjust: "exact",
  printColorAdjust: "exact",
  ...extra,
});
const keep: CSSProperties = { breakInside: "avoid", pageBreakInside: "avoid" };
const clone: CSSProperties = { WebkitBoxDecorationBreak: "clone", boxDecorationBreak: "clone" };

/**
 * A full-height coloured strip on the left. position: fixed makes the browser
 * repeat it on every printed page; in the on-screen preview the scaled
 * (transformed) wrapper becomes its containing block, so it fills the page.
 */
function Band({ width, color }: { width: number; color: string }) {
  return <div aria-hidden="true" style={{ position: "fixed", top: 0, bottom: 0, left: 0, width, background: color, zIndex: 0 }} />;
}

function Bullets({ text, color = "#374151", marker }: { text: string; color?: string; marker?: string }) {
  const items = lines(text);
  if (!items.length) return null;
  return (
    <ul style={{ margin: "4px 0 0", paddingLeft: 16, color, listStyleType: marker ? "none" : "disc" }}>
      {items.map((b, i) => (
        <li key={i} style={{ marginBottom: 2, position: "relative" }}>
          {marker && <span style={{ position: "absolute", left: -13, color: marker }}>▸</span>}
          {b}
        </li>
      ))}
    </ul>
  );
}

const nameOf = (d: ResumeData) => d.name.trim() || "Your Name";
const muted = (d: ResumeData): CSSProperties => (d.name.trim() ? {} : { opacity: 0.35 });

type Sections = ReturnType<typeof view>;

/** Standard single-column body: summary → experience → projects → education → skills → certs → languages. */
function SingleColumnBody({ d, v, Head, accent, entry }: {
  d: ResumeData; v: Sections; Head: (p: { children: string; accent: string }) => ReactNode; accent: string;
  entry: { title: CSSProperties; sub: CSSProperties; date: CSSProperties; bullet?: string };
}) {
  return (
    <>
      {d.summary.trim() && (
        <section style={keep}>
          <Head accent={accent}>Summary</Head>
          <p style={{ margin: 0, color: "#374151" }}>{d.summary}</p>
        </section>
      )}
      {v.experience.length > 0 && (
        <section>
          <Head accent={accent}>Experience</Head>
          {v.experience.map((e) => (
            <div key={e.id} style={{ ...keep, marginBottom: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "baseline" }}>
                <span style={entry.title}>{e.title}</span>
                <span style={{ ...entry.date, whiteSpace: "nowrap" }}>{e.period}</span>
              </div>
              {(e.company || e.location) && <div style={entry.sub}>{[e.company, e.location].filter(Boolean).join(" · ")}</div>}
              <Bullets text={e.bullets} marker={entry.bullet} />
            </div>
          ))}
        </section>
      )}
      {v.projects.length > 0 && (
        <section>
          <Head accent={accent}>Projects</Head>
          {v.projects.map((p) => (
            <div key={p.id} style={{ ...keep, marginBottom: 8 }}>
              <div style={entry.title}>{p.name}</div>
              <Bullets text={p.bullets} marker={entry.bullet} />
            </div>
          ))}
        </section>
      )}
      {v.education.length > 0 && (
        <section style={keep}>
          <Head accent={accent}>Education</Head>
          {v.education.map((e) => (
            <div key={e.id} style={{ marginBottom: 6 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "baseline" }}>
                <span style={entry.title}>{e.degree}</span>
                <span style={{ ...entry.date, whiteSpace: "nowrap" }}>{e.year}</span>
              </div>
              <div style={entry.sub}>{[e.university, e.gpa && `GPA ${e.gpa}`].filter(Boolean).join(" · ")}</div>
            </div>
          ))}
        </section>
      )}
      {v.skills.length > 0 && (
        <section style={keep}>
          <Head accent={accent}>Skills</Head>
          {v.skills.map((s) => (
            <div key={s.id} style={{ marginBottom: 3, color: "#374151" }}>
              {s.category && <strong style={{ color: "#111827" }}>{s.category}: </strong>}
              {s.items}
            </div>
          ))}
        </section>
      )}
      {v.certifications.length > 0 && (
        <section style={keep}>
          <Head accent={accent}>Certifications</Head>
          <Bullets text={d.certifications} marker={entry.bullet} />
        </section>
      )}
      {v.languages.length > 0 && (
        <section style={keep}>
          <Head accent={accent}>Languages</Head>
          <p style={{ margin: 0, color: "#374151" }}>{v.languages.join(" · ")}</p>
        </section>
      )}
    </>
  );
}

// ── 1. Classic ───────────────────────────────────────────────────────────────
function ClassicHead({ children, accent }: { children: string; accent: string }) {
  return (
    <h2 style={{ fontSize: 12.5, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "#111827", borderBottom: `1px solid ${accent}`, padding: "0 0 3px", margin: "16px 0 8px" }}>{children}</h2>
  );
}

function Classic({ data: d, accent }: TemplateProps) {
  const v = view(d);
  return (
    <div style={page({ fontFamily: SERIF, padding: "44px 56px" })}>
      <header style={{ textAlign: "center" }}>
        <h1 style={{ ...muted(d), fontSize: 30, fontWeight: 700, margin: 0, color: "#111827", letterSpacing: "0.01em" }}>{nameOf(d)}</h1>
        {d.headline && <p style={{ margin: "4px 0 0", fontSize: 14, fontStyle: "italic", color: "#4b5563" }}>{d.headline}</p>}
        <p style={{ margin: "8px 0 0", fontSize: 11.5, color: "#4b5563" }}>{contactItems(d).map((c) => c.value).join("  ·  ")}</p>
      </header>
      <SingleColumnBody d={d} v={v} accent={accent} Head={ClassicHead} entry={{
        title: { fontWeight: 700, color: "#111827" },
        sub: { fontStyle: "italic", color: "#4b5563" },
        date: { fontSize: 11.5, color: "#4b5563" },
      }} />
    </div>
  );
}

// ── 2. Modern ────────────────────────────────────────────────────────────────
function ModernHead({ children, accent }: { children: string; accent: string }) {
  return (
    <h2 style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 11.5, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: accent, margin: "18px 0 8px" }}>
      {children}<span style={{ flex: 1, height: 1, background: "#e5e7eb" }} />
    </h2>
  );
}

function Modern({ data: d, accent }: TemplateProps) {
  const v = view(d);
  return (
    <div style={page({ fontFamily: SANS, padding: "46px 52px" })}>
      <header>
        <h1 style={{ ...muted(d), fontSize: 32, fontWeight: 800, margin: 0, color: accent, letterSpacing: "-0.01em", lineHeight: 1.1 }}>{nameOf(d)}</h1>
        {d.headline && <p style={{ margin: "6px 0 0", fontSize: 15, fontWeight: 500, color: "#374151" }}>{d.headline}</p>}
        <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 16px", marginTop: 10, fontSize: 11.5, color: "#4b5563" }}>
          {contactItems(d).map((c) => <span key={c.key}>{c.value}</span>)}
        </div>
      </header>
      <SingleColumnBody d={d} v={v} accent={accent} Head={ModernHead} entry={{
        title: { fontWeight: 700, color: "#111827" },
        sub: { color: accent, fontWeight: 500 },
        date: { fontSize: 11.5, color: "#6b7280" },
      }} />
    </div>
  );
}

// ── 3. Minimal ───────────────────────────────────────────────────────────────
function MinimalRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section style={{ display: "grid", gridTemplateColumns: "128px 1fr", gap: 20, padding: "14px 0", borderTop: "1px solid #f0f0f0" }}>
      <h2 style={{ margin: 0, fontSize: 10.5, fontWeight: 600, letterSpacing: "0.14em", textTransform: "uppercase", color: "#9ca3af", paddingTop: 2 }}>{label}</h2>
      <div>{children}</div>
    </section>
  );
}

function Minimal({ data: d, accent }: TemplateProps) {
  const v = view(d);
  const title: CSSProperties = { fontWeight: 600, color: "#111827" };
  return (
    <div style={page({ fontFamily: SANS, padding: "56px 60px", color: "#374151" })}>
      <header style={{ marginBottom: 18 }}>
        <h1 style={{ ...muted(d), fontSize: 28, fontWeight: 600, margin: 0, color: "#111827", letterSpacing: "-0.01em" }}>
          {nameOf(d)}<span style={{ color: accent }}>.</span>
        </h1>
        {d.headline && <p style={{ margin: "4px 0 0", fontSize: 14, color: "#6b7280" }}>{d.headline}</p>}
        <p style={{ margin: "10px 0 0", fontSize: 11.5, color: "#6b7280" }}>{contactItems(d).map((c) => c.value).join("   /   ")}</p>
      </header>
      {d.summary.trim() && <MinimalRow label="Profile"><p style={{ margin: 0 }}>{d.summary}</p></MinimalRow>}
      {v.experience.length > 0 && (
        <MinimalRow label="Experience">
          {v.experience.map((e) => (
            <div key={e.id} style={{ ...keep, marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                <span style={title}>{e.title}{e.company && <span style={{ fontWeight: 400, color: "#6b7280" }}> — {e.company}</span>}</span>
                <span style={{ fontSize: 11.5, color: "#9ca3af", whiteSpace: "nowrap" }}>{e.period}</span>
              </div>
              <Bullets text={e.bullets} />
            </div>
          ))}
        </MinimalRow>
      )}
      {v.projects.length > 0 && (
        <MinimalRow label="Projects">
          {v.projects.map((p) => <div key={p.id} style={{ ...keep, marginBottom: 8 }}><div style={title}>{p.name}</div><Bullets text={p.bullets} /></div>)}
        </MinimalRow>
      )}
      {v.education.length > 0 && (
        <MinimalRow label="Education">
          {v.education.map((e) => (
            <div key={e.id} style={{ marginBottom: 6 }}>
              <div style={title}>{e.degree}</div>
              <div style={{ color: "#6b7280" }}>{[e.university, e.year, e.gpa && `GPA ${e.gpa}`].filter(Boolean).join(" · ")}</div>
            </div>
          ))}
        </MinimalRow>
      )}
      {v.skills.length > 0 && (
        <MinimalRow label="Skills">
          {v.skills.map((s) => <div key={s.id} style={{ marginBottom: 3 }}>{s.category && <span style={{ color: "#111827", fontWeight: 600 }}>{s.category} — </span>}{s.items}</div>)}
        </MinimalRow>
      )}
      {v.certifications.length > 0 && <MinimalRow label="Certifications"><Bullets text={d.certifications} /></MinimalRow>}
      {v.languages.length > 0 && <MinimalRow label="Languages">{v.languages.join(", ")}</MinimalRow>}
    </div>
  );
}

// ── 4. Executive ─────────────────────────────────────────────────────────────
function ExecutiveHead({ children, accent }: { children: string; accent: string }) {
  return (
    <h2 style={{ fontSize: 13, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: accent, borderBottom: `2px solid ${accent}`, padding: "0 0 4px", margin: "15px 0 8px" }}>{children}</h2>
  );
}

function Executive({ data: d, accent }: TemplateProps) {
  const v = view(d);
  return (
    <div style={page({ fontFamily: SANS })}>
      <header style={{ background: accent, color: "#fff", padding: "34px 52px 26px" }}>
        <h1 style={{ ...muted(d), fontSize: 32, fontWeight: 700, margin: 0, letterSpacing: "0.01em" }}>{nameOf(d)}</h1>
        {d.headline && <p style={{ margin: "6px 0 0", fontSize: 15, opacity: 0.9, letterSpacing: "0.04em", textTransform: "uppercase" }}>{d.headline}</p>}
        <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 18px", marginTop: 14, fontSize: 11.5, opacity: 0.92 }}>
          {contactItems(d).map((c) => <span key={c.key}>{c.value}</span>)}
        </div>
      </header>
      <div style={{ ...clone, padding: "26px 52px 40px" }}>
        <SingleColumnBody d={d} v={v} accent={accent} Head={ExecutiveHead} entry={{
          title: { fontWeight: 700, color: "#111827", fontSize: 13 },
          sub: { color: "#4b5563", fontWeight: 600 },
          date: { fontSize: 11.5, color: "#6b7280", fontWeight: 600 },
        }} />
      </div>
    </div>
  );
}

// ── 5. Sidebar (two-column) ─────────────────────────────────────────────────
function SidebarSideHead({ children, accent }: { children: string; accent: string }) {
  return (
    <h2 style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: accent, margin: "20px 0 8px" }}>{children}</h2>
  );
}
function SidebarMainHead({ children, accent }: { children: string; accent: string }) {
  return (
    <h2 style={{ fontSize: 13, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#111827", margin: "20px 0 10px", display: "flex", alignItems: "center", gap: 8 }}>
      <span style={{ width: 18, height: 3, background: accent, borderRadius: 2 }} />{children}
    </h2>
  );
}

function Sidebar({ data: d, accent }: TemplateProps) {
  const v = view(d);
  const SIDE = 262;
  const initials = nameOf(d).split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  return (
    <div style={page({ fontFamily: SANS, display: "flex", position: "relative", background: "transparent" })}>
      <Band width={SIDE} color={`${accent}14`} />
      <aside style={{ ...clone, position: "relative", zIndex: 1, width: SIDE, boxSizing: "border-box", padding: "40px 26px", fontSize: 11.5, color: "#374151" }}>
        <div style={{ ...muted(d), width: 64, height: 64, borderRadius: 999, background: accent, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, fontWeight: 700 }}>{initials}</div>
        <SidebarSideHead accent={accent}>Contact</SidebarSideHead>
        {contactItems(d).map((c) => <div key={c.key} style={{ marginBottom: 4, wordBreak: "break-word" }}>{c.value}</div>)}
        {v.skills.length > 0 && <>
          <SidebarSideHead accent={accent}>Skills</SidebarSideHead>
          {v.skills.map((s) => (
            <div key={s.id} style={{ ...keep, marginBottom: 8 }}>
              {s.category && <div style={{ fontWeight: 700, color: "#111827", marginBottom: 2 }}>{s.category}</div>}
              <div>{s.items}</div>
            </div>
          ))}
        </>}
        {v.education.length > 0 && <>
          <SidebarSideHead accent={accent}>Education</SidebarSideHead>
          {v.education.map((e) => (
            <div key={e.id} style={{ ...keep, marginBottom: 8 }}>
              <div style={{ fontWeight: 700, color: "#111827" }}>{e.degree}</div>
              <div>{e.university}</div>
              <div style={{ color: "#6b7280" }}>{[e.year, e.gpa && `GPA ${e.gpa}`].filter(Boolean).join(" · ")}</div>
            </div>
          ))}
        </>}
        {v.certifications.length > 0 && <><SidebarSideHead accent={accent}>Certifications</SidebarSideHead>{v.certifications.map((c, i) => <div key={i} style={{ marginBottom: 4 }}>{c}</div>)}</>}
        {v.languages.length > 0 && <><SidebarSideHead accent={accent}>Languages</SidebarSideHead>{v.languages.map((l) => <div key={l} style={{ marginBottom: 2 }}>{l}</div>)}</>}
      </aside>
      <main style={{ ...clone, position: "relative", zIndex: 1, flex: 1, padding: "40px 40px 40px 34px" }}>
        <h1 style={{ ...muted(d), fontSize: 30, fontWeight: 800, margin: 0, color: "#111827", lineHeight: 1.1 }}>{nameOf(d)}</h1>
        {d.headline && <p style={{ margin: "6px 0 0", fontSize: 14.5, fontWeight: 600, color: accent }}>{d.headline}</p>}
        {d.summary.trim() && <><SidebarMainHead accent={accent}>Profile</SidebarMainHead><p style={{ margin: 0, color: "#374151" }}>{d.summary}</p></>}
        {v.experience.length > 0 && <>
          <SidebarMainHead accent={accent}>Experience</SidebarMainHead>
          {v.experience.map((e) => (
            <div key={e.id} style={{ ...keep, marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                <span style={{ fontWeight: 700, color: "#111827" }}>{e.title}</span>
                <span style={{ fontSize: 11, color: "#6b7280", whiteSpace: "nowrap" }}>{e.period}</span>
              </div>
              <div style={{ color: accent, fontWeight: 500 }}>{[e.company, e.location].filter(Boolean).join(" · ")}</div>
              <Bullets text={e.bullets} />
            </div>
          ))}
        </>}
        {v.projects.length > 0 && <>
          <SidebarMainHead accent={accent}>Projects</SidebarMainHead>
          {v.projects.map((p) => <div key={p.id} style={{ ...keep, marginBottom: 8 }}><div style={{ fontWeight: 700, color: "#111827" }}>{p.name}</div><Bullets text={p.bullets} /></div>)}
        </>}
      </main>
    </div>
  );
}

// ── 6. Compact ───────────────────────────────────────────────────────────────
function CompactHead({ children, accent }: { children: string; accent: string }) {
  return (
    <h2 style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: accent, borderBottom: "1px solid #e5e7eb", padding: "0 0 2px", margin: "12px 0 6px" }}>{children}</h2>
  );
}

function Compact({ data: d, accent }: TemplateProps) {
  const v = view(d);
  return (
    <div style={page({ fontFamily: SANS, padding: "34px 42px", fontSize: 11.5, lineHeight: 1.42 })}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 20, borderBottom: `3px solid ${accent}`, paddingBottom: 10 }}>
        <div>
          <h1 style={{ ...muted(d), fontSize: 25, fontWeight: 800, margin: 0, color: "#111827", lineHeight: 1.1 }}>{nameOf(d)}</h1>
          {d.headline && <p style={{ margin: "3px 0 0", fontSize: 13, fontWeight: 600, color: accent }}>{d.headline}</p>}
        </div>
        <div style={{ textAlign: "right", fontSize: 10.5, color: "#4b5563", lineHeight: 1.5 }}>
          {contactItems(d).map((c) => <div key={c.key}>{c.value}</div>)}
        </div>
      </header>
      {d.summary.trim() && <section style={keep}><CompactHead accent={accent}>Summary</CompactHead><p style={{ margin: 0, color: "#374151" }}>{d.summary}</p></section>}
      {v.skills.length > 0 && (
        <section style={keep}>
          <CompactHead accent={accent}>Skills</CompactHead>
          {v.skills.map((s) => (
            <div key={s.id} style={{ display: "flex", gap: 8, marginBottom: 4, alignItems: "baseline" }}>
              {s.category && <span style={{ fontWeight: 700, color: "#111827", minWidth: 110 }}>{s.category}</span>}
              <span style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                {s.items.split(",").map((x) => x.trim()).filter(Boolean).map((x) => (
                  <span key={x} style={{ background: "#f3f4f6", borderRadius: 4, padding: "0 6px", color: "#374151" }}>{x}</span>
                ))}
              </span>
            </div>
          ))}
        </section>
      )}
      {v.experience.length > 0 && (
        <section>
          <CompactHead accent={accent}>Experience</CompactHead>
          {v.experience.map((e) => (
            <div key={e.id} style={{ ...keep, marginBottom: 8 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                <span><strong style={{ color: "#111827" }}>{e.title}</strong>{e.company && <span style={{ color: "#4b5563" }}> · {e.company}</span>}{e.location && <span style={{ color: "#9ca3af" }}> · {e.location}</span>}</span>
                <span style={{ color: "#6b7280", whiteSpace: "nowrap" }}>{e.period}</span>
              </div>
              <Bullets text={e.bullets} />
            </div>
          ))}
        </section>
      )}
      {v.projects.length > 0 && (
        <section><CompactHead accent={accent}>Projects</CompactHead>{v.projects.map((p) => <div key={p.id} style={{ ...keep, marginBottom: 6 }}><strong style={{ color: "#111827" }}>{p.name}</strong><Bullets text={p.bullets} /></div>)}</section>
      )}
      <div style={{ display: "grid", gridTemplateColumns: v.certifications.length || v.languages.length ? "1fr 1fr" : "1fr", gap: 24 }}>
        {v.education.length > 0 && (
          <section style={keep}>
            <CompactHead accent={accent}>Education</CompactHead>
            {v.education.map((e) => <div key={e.id} style={{ marginBottom: 4 }}><strong style={{ color: "#111827" }}>{e.degree}</strong><div style={{ color: "#4b5563" }}>{[e.university, e.year, e.gpa && `GPA ${e.gpa}`].filter(Boolean).join(" · ")}</div></div>)}
          </section>
        )}
        {(v.certifications.length > 0 || v.languages.length > 0) && (
          <section style={keep}>
            {v.certifications.length > 0 && <><CompactHead accent={accent}>Certifications</CompactHead>{v.certifications.map((c, i) => <div key={i}>{c}</div>)}</>}
            {v.languages.length > 0 && <><CompactHead accent={accent}>Languages</CompactHead><div>{v.languages.join(" · ")}</div></>}
          </section>
        )}
      </div>
    </div>
  );
}

// ── 7. Elegant ───────────────────────────────────────────────────────────────
function ElegantHead({ children, accent }: { children: string; accent: string }) {
  return (
    <h2 style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 12, fontWeight: 400, letterSpacing: "0.28em", textTransform: "uppercase", color: "#111827", margin: "20px 0 10px" }}>
      <span style={{ flex: 1, height: 1, background: `${accent}55` }} />{children}<span style={{ flex: 1, height: 1, background: `${accent}55` }} />
    </h2>
  );
}

function Elegant({ data: d, accent }: TemplateProps) {
  const v = view(d);
  return (
    <div style={page({ fontFamily: SERIF, padding: "52px 62px" })}>
      <header style={{ textAlign: "center" }}>
        <h1 style={{ ...muted(d), fontSize: 30, fontWeight: 400, margin: 0, color: "#111827", letterSpacing: "0.18em", textTransform: "uppercase" }}>{nameOf(d)}</h1>
        {d.headline && <p style={{ margin: "8px 0 0", fontSize: 14, fontStyle: "italic", color: accent }}>{d.headline}</p>}
        <p style={{ margin: "10px 0 0", fontSize: 11.5, color: "#4b5563", fontFamily: SANS }}>{contactItems(d).map((c) => c.value).join("   ◦   ")}</p>
      </header>
      <SingleColumnBody d={d} v={v} accent={accent} Head={ElegantHead} entry={{
        title: { fontWeight: 700, color: "#111827" },
        sub: { fontStyle: "italic", color: accent },
        date: { fontSize: 11.5, color: "#6b7280", fontStyle: "italic" },
      }} />
    </div>
  );
}

// ── 8. Bold ──────────────────────────────────────────────────────────────────
function BoldHead({ children, accent }: { children: string; accent: string }) {
  return (
    <h2 style={{ fontSize: 15, fontWeight: 800, color: "#111827", margin: "20px 0 10px", letterSpacing: "-0.01em" }}>
      <span style={{ background: `linear-gradient(transparent 60%, ${accent}40 60%)`, padding: "0 2px" }}>{children}</span>
    </h2>
  );
}

function Bold({ data: d, accent }: TemplateProps) {
  const v = view(d);
  return (
    <div style={page({ fontFamily: SANS, padding: "48px 54px 48px 64px", position: "relative", background: "transparent" })}>
      <Band width={10} color={accent} />
      <header>
        <h1 style={{ ...muted(d), fontSize: 38, fontWeight: 900, margin: 0, color: "#111827", lineHeight: 1.05, letterSpacing: "-0.02em" }}>
          {nameOf(d)}<span style={{ color: accent }}>.</span>
        </h1>
        {d.headline && <p style={{ margin: "8px 0 0", fontSize: 13, fontWeight: 700, color: accent, letterSpacing: "0.16em", textTransform: "uppercase" }}>{d.headline}</p>}
        <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 16px", marginTop: 12, fontSize: 11.5, color: "#4b5563" }}>
          {contactItems(d).map((c) => <span key={c.key}>{c.value}</span>)}
        </div>
      </header>
      {d.summary.trim() && <section style={keep}><BoldHead accent={accent}>About me</BoldHead><p style={{ margin: 0, color: "#374151", fontSize: 13 }}>{d.summary}</p></section>}
      {v.experience.length > 0 && (
        <section>
          <BoldHead accent={accent}>Experience</BoldHead>
          <div style={{ borderLeft: `2px solid ${accent}33`, paddingLeft: 18, marginLeft: 4 }}>
            {v.experience.map((e) => (
              <div key={e.id} style={{ ...keep, position: "relative", marginBottom: 12 }}>
                <span style={{ position: "absolute", left: -25, top: 5, width: 10, height: 10, borderRadius: 999, background: accent, border: "2px solid #fff" }} />
                <div style={{ fontSize: 11, fontWeight: 700, color: accent, letterSpacing: "0.04em" }}>{e.period}</div>
                <div style={{ fontWeight: 800, color: "#111827", fontSize: 13.5 }}>{e.title}</div>
                <div style={{ color: "#4b5563", fontWeight: 500 }}>{[e.company, e.location].filter(Boolean).join(" · ")}</div>
                <Bullets text={e.bullets} />
              </div>
            ))}
          </div>
        </section>
      )}
      {v.projects.length > 0 && <section><BoldHead accent={accent}>Projects</BoldHead>{v.projects.map((p) => <div key={p.id} style={{ ...keep, marginBottom: 8 }}><div style={{ fontWeight: 800, color: "#111827" }}>{p.name}</div><Bullets text={p.bullets} /></div>)}</section>}
      {v.skills.length > 0 && (
        <section style={keep}>
          <BoldHead accent={accent}>Skills</BoldHead>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {v.skills.flatMap((s) => s.items.split(",").map((x) => x.trim()).filter(Boolean)).map((x, i) => (
              <span key={`${x}-${i}`} style={{ background: `${accent}14`, color: "#111827", border: `1px solid ${accent}33`, borderRadius: 999, padding: "2px 10px", fontSize: 11.5 }}>{x}</span>
            ))}
          </div>
        </section>
      )}
      {v.education.length > 0 && (
        <section style={keep}>
          <BoldHead accent={accent}>Education</BoldHead>
          {v.education.map((e) => <div key={e.id} style={{ marginBottom: 6 }}><div style={{ fontWeight: 800, color: "#111827" }}>{e.degree}</div><div style={{ color: "#4b5563" }}>{[e.university, e.year, e.gpa && `GPA ${e.gpa}`].filter(Boolean).join(" · ")}</div></div>)}
        </section>
      )}
      {(v.certifications.length > 0 || v.languages.length > 0) && (
        <section style={{ ...keep, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
          {v.certifications.length > 0 && <div><BoldHead accent={accent}>Certifications</BoldHead>{v.certifications.map((c, i) => <div key={i} style={{ marginBottom: 3 }}>{c}</div>)}</div>}
          {v.languages.length > 0 && <div><BoldHead accent={accent}>Languages</BoldHead>{v.languages.join(" · ")}</div>}
        </section>
      )}
    </div>
  );
}

export const TEMPLATES: TemplateMeta[] = [
  { id: "modern", name: "Modern", description: "Clean sans-serif with a coloured name and section accents. A safe, contemporary default.", layout: "ATS-safe", style: "Modern", accents: ["#2563eb", "#0f766e", "#7c3aed", "#be123c", "#111827"], sample: "software-engineer", Component: Modern },
  { id: "classic", name: "Classic", description: "Traditional serif layout with centred header. Ideal for finance, law, government and academia.", layout: "ATS-safe", style: "Classic", accents: ["#111827", "#1e3a8a", "#7f1d1d", "#14532d"], sample: "classic-professional", Component: Classic },
  { id: "executive", name: "Executive", description: "Bold colour header band for senior and leadership roles. Confident and polished.", layout: "ATS-safe", style: "Modern", accents: ["#1e3a8a", "#0f172a", "#134e4a", "#4c1d95", "#7f1d1d"], sample: "executive-senior", Component: Executive },
  { id: "sidebar", name: "Sidebar", description: "Two columns with a tinted sidebar for contact, skills and education. Great for design and tech.", layout: "Two-column", style: "Creative", accents: ["#0f766e", "#2563eb", "#7c3aed", "#c2410c", "#334155"], sample: "graphic-designer", Component: Sidebar },
  { id: "minimal", name: "Minimal", description: "Generous whitespace with labels in a side column. Calm, understated and very readable.", layout: "ATS-safe", style: "Modern", accents: ["#2563eb", "#059669", "#e11d48", "#111827"], sample: "product-manager", Component: Minimal },
  { id: "compact", name: "Compact", description: "Dense layout with skill chips that fits more on one page. Built for experienced engineers.", layout: "ATS-safe", style: "Modern", accents: ["#0369a1", "#15803d", "#6d28d9", "#b91c1c", "#111827"], sample: "devops-engineer", Component: Compact },
  { id: "elegant", name: "Elegant", description: "Refined serif typography with letter-spaced headings. Suits consulting, marketing and HR.", layout: "ATS-safe", style: "Classic", accents: ["#9f1239", "#1e3a8a", "#065f46", "#78350f"], sample: "marketing-manager", Component: Elegant },
  { id: "bold", name: "Bold", description: "Big name, accent bar and a timeline for experience. Stands out for creative and startup roles.", layout: "ATS-safe", style: "Creative", accents: ["#e11d48", "#2563eb", "#ea580c", "#7c3aed", "#0d9488"], sample: "data-scientist", Component: Bold },
];

export const getTemplate = (id: string | null | undefined) => TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0];
