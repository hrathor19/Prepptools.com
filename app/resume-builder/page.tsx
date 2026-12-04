import type { Metadata } from "next";
import ResumeBuilderClient from "@/components/ResumeBuilderClient";

export const metadata: Metadata = {
  title: "Free Resume Builder — 8 Professional Templates | PreppTools",
  description: "Build a professional resume online: choose from 8 modern templates, start from an example for your role, and download a PDF or Word file. Free, no sign-up.",
  keywords: ["resume builder", "free resume builder", "resume templates", "ATS resume builder", "online resume maker", "resume builder India", "resume pdf download", "cv maker"],
  alternates: { canonical: "https://www.prepptools.com/resume-builder" },
  openGraph: {
    title: "Free Resume Builder — 8 Professional Templates | PreppTools",
    description: "Choose a modern resume template, start from an example for your role, and download a PDF or Word file. Free, no sign-up.",
    url: "https://www.prepptools.com/resume-builder",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Free Resume Builder | PreppTools",
    description: "8 professional resume templates with live preview. Download PDF or Word. Free, no sign-up.",
  },
};

export default function ResumeBuilderPage() {
  return <ResumeBuilderClient />;
}
