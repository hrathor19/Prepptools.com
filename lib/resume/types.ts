// Resume builder data model, shared by the editor, the visual templates and
// the Word export.

export type Exp = { id: string; title: string; company: string; location: string; period: string; bullets: string };
export type Edu = { id: string; degree: string; university: string; year: string; gpa: string };
export type Skill = { id: string; category: string; items: string };
export type Proj = { id: string; name: string; bullets: string };

export type ResumeData = {
  name: string;
  /** Job title shown under the name, e.g. "Senior Software Engineer". */
  headline: string;
  email: string;
  phone: string;
  linkedin: string;
  /** GitHub, portfolio or personal website. */
  github: string;
  location: string;
  summary: string;
  experience: Exp[];
  education: Edu[];
  skills: Skill[];
  projects: Proj[];
  /** One per line. */
  certifications: string;
  /** Comma separated, e.g. "English (Fluent), Hindi (Native)". */
  languages: string;
};

export const uid = () => Math.random().toString(36).slice(2, 9);

export const emptyResume = (): ResumeData => ({
  name: "", headline: "", email: "", phone: "", linkedin: "", github: "", location: "",
  summary: "",
  experience: [{ id: uid(), title: "", company: "", location: "", period: "", bullets: "" }],
  education: [{ id: uid(), degree: "", university: "", year: "", gpa: "" }],
  skills: [{ id: uid(), category: "Skills", items: "" }],
  projects: [],
  certifications: "",
  languages: "",
});

// ── Helpers used by every template ───────────────────────────────────────────
export const lines = (s: string) => s.split("\n").map((l) => l.replace(/^[-•*]\s*/, "").trim()).filter(Boolean);
export const csv = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean);
export const cleanUrl = (s: string) => s.replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/$/, "");

export function contactItems(d: ResumeData) {
  return [
    { key: "email", value: d.email },
    { key: "phone", value: d.phone },
    { key: "location", value: d.location },
    { key: "linkedin", value: cleanUrl(d.linkedin) },
    { key: "github", value: cleanUrl(d.github) },
  ].filter((c) => c.value.trim());
}

/** Visible content of the resume, with empty entries dropped. */
export function view(d: ResumeData) {
  return {
    experience: d.experience.filter((e) => e.title.trim() || e.company.trim()),
    education: d.education.filter((e) => e.degree.trim() || e.university.trim()),
    skills: d.skills.filter((s) => s.items.trim()),
    projects: d.projects.filter((p) => p.name.trim()),
    certifications: lines(d.certifications),
    languages: csv(d.languages),
  };
}

/** Normalises anything loaded from storage into a complete ResumeData. */
export function normalise(raw: unknown): ResumeData | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Partial<ResumeData>;
  const str = (v: unknown) => (typeof v === "string" ? v : "");
  const arr = <T,>(v: unknown, map: (x: Record<string, unknown>) => T): T[] =>
    Array.isArray(v) ? v.filter((x) => x && typeof x === "object").map((x) => map(x as Record<string, unknown>)) : [];
  return {
    name: str(r.name), headline: str(r.headline), email: str(r.email), phone: str(r.phone),
    linkedin: str(r.linkedin), github: str(r.github), location: str(r.location), summary: str(r.summary),
    experience: arr(r.experience, (x) => ({ id: str(x.id) || uid(), title: str(x.title), company: str(x.company), location: str(x.location), period: str(x.period), bullets: str(x.bullets) })),
    education: arr(r.education, (x) => ({ id: str(x.id) || uid(), degree: str(x.degree), university: str(x.university), year: str(x.year), gpa: str(x.gpa) })),
    skills: arr(r.skills, (x) => ({ id: str(x.id) || uid(), category: str(x.category), items: str(x.items) })),
    projects: arr(r.projects, (x) => ({ id: str(x.id) || uid(), name: str(x.name), bullets: str(x.bullets) })),
    certifications: str(r.certifications),
    languages: str(r.languages),
  };
}
