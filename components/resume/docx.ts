// Word (.docx) export. Deliberately a plain single-column layout whatever the
// visual template: it's the format applicant-tracking systems parse best and
// the easiest to edit further in Word or Google Docs.
import { contactItems, lines, view, type ResumeData } from "@/lib/resume/types";

export async function downloadDocx(data: ResumeData, accent: string, fileBase: string) {
  const { Document, Paragraph, TextRun, Packer, AlignmentType, BorderStyle, TabStopType } = await import("docx");
  type Para = InstanceType<typeof Paragraph>;
  const ACCENT = accent.replace("#", "").slice(0, 6).toUpperCase();
  const INDENT = 360;
  const RIGHT_TAB = 10080;
  const v = view(data);

  const secHead = (title: string): Para => new Paragraph({
    border: { bottom: { color: ACCENT, space: 1, style: BorderStyle.SINGLE, size: 6 } },
    spacing: { before: 240, after: 80 },
    children: [new TextRun({ text: title.toUpperCase(), bold: true, size: 22, color: ACCENT })],
  });
  const bullet = (text: string): Para => new Paragraph({
    indent: { left: INDENT }, spacing: { after: 40 },
    children: [new TextRun({ text: `•  ${text}`, size: 20, color: "333333" })],
  });
  const titleLine = (left: string, right: string): Para => new Paragraph({
    tabStops: [{ type: TabStopType.RIGHT, position: RIGHT_TAB }], spacing: { after: 30 },
    children: [
      new TextRun({ text: left, bold: true, size: 21, color: "111111" }),
      new TextRun({ text: "\t" }),
      new TextRun({ text: right, size: 18, color: "666666" }),
    ],
  });
  const sub = (text: string): Para => new Paragraph({ spacing: { after: 50 }, children: [new TextRun({ text, size: 19, color: "444444" })] });

  const ch: Para[] = [];
  ch.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 40 }, children: [new TextRun({ text: data.name || "Your Name", bold: true, size: 40, color: "111111" })] }));
  if (data.headline) ch.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 40 }, children: [new TextRun({ text: data.headline, size: 22, color: ACCENT })] }));
  const contact = contactItems(data).map((c) => c.value).join("  |  ");
  if (contact) ch.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 80 }, children: [new TextRun({ text: contact, size: 18, color: "555555" })] }));

  if (data.summary.trim()) {
    ch.push(secHead("Summary"));
    ch.push(new Paragraph({ spacing: { after: 60 }, children: [new TextRun({ text: data.summary, size: 20, color: "333333" })] }));
  }
  if (v.experience.length) {
    ch.push(secHead("Experience"));
    for (const e of v.experience) {
      ch.push(titleLine(e.title, e.period));
      if (e.company || e.location) ch.push(sub([e.company, e.location].filter(Boolean).join("  |  ")));
      lines(e.bullets).forEach((b) => ch.push(bullet(b)));
      ch.push(new Paragraph({ spacing: { after: 60 }, children: [] }));
    }
  }
  if (v.projects.length) {
    ch.push(secHead("Projects"));
    for (const p of v.projects) {
      ch.push(new Paragraph({ spacing: { after: 30 }, children: [new TextRun({ text: p.name, bold: true, size: 21, color: "111111" })] }));
      lines(p.bullets).forEach((b) => ch.push(bullet(b)));
      ch.push(new Paragraph({ spacing: { after: 60 }, children: [] }));
    }
  }
  if (v.education.length) {
    ch.push(secHead("Education"));
    for (const e of v.education) {
      ch.push(titleLine(e.degree, e.year));
      ch.push(sub([e.university, e.gpa && `GPA ${e.gpa}`].filter(Boolean).join("  |  ")));
    }
  }
  if (v.skills.length) {
    ch.push(secHead("Skills"));
    for (const s of v.skills) {
      ch.push(new Paragraph({ spacing: { after: 50 }, children: [
        new TextRun({ text: s.category ? `${s.category}: ` : "", bold: true, size: 20, color: "222222" }),
        new TextRun({ text: s.items, size: 20, color: "333333" }),
      ] }));
    }
  }
  if (v.certifications.length) {
    ch.push(secHead("Certifications"));
    v.certifications.forEach((c) => ch.push(bullet(c)));
  }
  if (v.languages.length) {
    ch.push(secHead("Languages"));
    ch.push(sub(v.languages.join(", ")));
  }

  const doc = new Document({
    sections: [{ properties: { page: { margin: { top: 1000, right: 1000, bottom: 1000, left: 1000 } } }, children: ch }],
  });
  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${fileBase}.docx`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
