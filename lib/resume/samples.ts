import { templates as roleExamples, type ResumeContent } from "@/components/ResumeTemplatesClient";
import { uid, type ResumeData } from "./types";

/**
 * Example content per role, reused from the Resume Templates page. Names are
 * fictional so the previews read like a real resume.
 */
const PEOPLE: Record<string, string> = {
  "classic-professional": "Ananya Rao",
  "modern-clean": "Kabir Malhotra",
  "fresher-entry": "Riya Verma",
  "executive-senior": "Vikram Iyer",
  "software-engineer": "Aarav Mehta",
  "data-analyst": "Sneha Kulkarni",
  "data-scientist": "Rohan Das",
  "product-manager": "Meera Nair",
  "graphic-designer": "Ishaan Kapoor",
  "devops-engineer": "Arjun Reddy",
  "business-analyst": "Priya Menon",
  "marketing-manager": "Neha Joshi",
};

function splitContact(contact: string) {
  const out = { email: "", phone: "", linkedin: "", github: "", location: "" };
  for (const part of contact.split("|").map((p) => p.trim()).filter(Boolean)) {
    if (part.includes("@")) out.email = part.replace("your.email", "hello");
    else if (/^\+?[\d\s()-]{8,}$/.test(part)) out.phone = part;
    else if (/linkedin\./i.test(part)) out.linkedin = part.replace("yourname", "profile");
    else if (/github\.|behance\.|dribbble\.|portfolio|\.dev|\.io/i.test(part)) out.github = part.replace("yourname", "profile");
    else out.location = part === "City, State" ? "Bengaluru, India" : part;
  }
  return out;
}

function toResume(id: string, c: ResumeContent): ResumeData {
  const contact = splitContact(c.contact);
  return {
    name: PEOPLE[id] ?? "Alex Kumar",
    headline: c.experience[0]?.title ?? "",
    ...contact,
    summary: c.summary,
    experience: c.experience.map((e) => ({ id: uid(), title: e.title, company: e.company, location: e.location, period: e.period, bullets: e.bullets.join("\n") })),
    education: c.education.map((e) => ({ id: uid(), degree: e.degree, university: e.university, year: e.year, gpa: e.gpa ?? "" })),
    skills: c.skills.map((s) => ({ id: uid(), category: s.category, items: s.items })),
    projects: (c.projects ?? []).map((p) => ({ id: uid(), name: p.name.replace(/yourname/g, "profile"), bullets: p.bullets.join("\n") })),
    certifications: (c.certifications ?? []).join("\n"),
    languages: "English (Fluent), Hindi (Native)",
  };
}

export type RoleSample = { id: string; label: string; data: () => ResumeData };

export const roleSamples: RoleSample[] = roleExamples.map((t) => ({
  id: t.id,
  label: t.name,
  data: () => toResume(t.id, t.content),
}));

export const getRoleSample = (id: string) => roleSamples.find((s) => s.id === id);
