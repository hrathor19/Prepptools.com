// Typical photo/signature upload specs for Indian recruitment & entrance exams.
// These come from recent notifications and change from year to year — the UI
// always tells people to check the official notification for their exam.

export type DocSpec = {
  label: string;
  /** Output size in pixels. */
  width: number;
  height: number;
  /** True if the portal checks the exact pixel size; false = recommended size. */
  exactPixels: boolean;
  minKB: number;
  maxKB: number;
  note?: string;
};

export type ExamSpec = {
  id: string;
  name: string;
  covers: string;
  background: string;
  docs: { photo: DocSpec; signature: DocSpec } & Partial<Record<"thumb" | "declaration", DocSpec>>;
  notes?: string[];
};

export const EXAM_SPECS: ExamSpec[] = [
  {
    id: "ssc",
    name: "SSC",
    covers: "CGL, CHSL, MTS, GD Constable, CPO, Stenographer",
    background: "Plain light background; recent colour photo without cap or spectacles",
    docs: {
      photo: { label: "Photograph", width: 100, height: 120, exactPixels: false, minKB: 20, maxKB: 50, note: "About 3.5 × 4.5 cm" },
      signature: { label: "Signature", width: 140, height: 60, exactPixels: false, minKB: 10, maxKB: 20, note: "About 4.0 × 2.0 cm, black ink on white paper" },
    },
    notes: ["Recent SSC applications capture a live photo through the website or app during the form. Keep a compliant photo ready in case it's requested."],
  },
  {
    id: "upsc",
    name: "UPSC",
    covers: "Civil Services (CSE), ESE, CDS, NDA, CAPF — One Time Registration",
    background: "Plain light background, face clearly visible, photo not older than 10 days at the start of the application",
    docs: {
      photo: { label: "Photograph", width: 600, height: 600, exactPixels: false, minKB: 20, maxKB: 300, note: "Any size from 350 × 350 to 1000 × 1000 px" },
      signature: { label: "Signature", width: 600, height: 600, exactPixels: false, minKB: 20, maxKB: 300, note: "Any size from 350 × 350 to 1000 × 1000 px" },
    },
    notes: ["UPSC also asks for a photo ID document upload (PDF) during registration."],
  },
  {
    id: "ibps",
    name: "IBPS / SBI",
    covers: "IBPS PO, Clerk, SO, RRB; SBI PO and Clerk",
    background: "Light-coloured, preferably white background",
    docs: {
      photo: { label: "Photograph", width: 200, height: 230, exactPixels: true, minKB: 20, maxKB: 50 },
      signature: { label: "Signature", width: 140, height: 60, exactPixels: true, minKB: 10, maxKB: 20, note: "Black ink on white paper; not in capital letters" },
      thumb: { label: "Left thumb impression", width: 240, height: 240, exactPixels: true, minKB: 20, maxKB: 50, note: "Black or blue ink on white paper" },
      declaration: { label: "Handwritten declaration", width: 800, height: 400, exactPixels: true, minKB: 50, maxKB: 100, note: "In English, in your own handwriting, black ink" },
    },
  },
  {
    id: "rrb",
    name: "RRB (Railways)",
    covers: "NTPC, Group D, ALP, JE, Technician",
    background: "Light background; recent colour photo",
    docs: {
      photo: { label: "Photograph", width: 240, height: 320, exactPixels: false, minKB: 30, maxKB: 70, note: "Recent RRB CEN notifications ask for 30–70 KB; check your CEN" },
      signature: { label: "Signature", width: 140, height: 60, exactPixels: false, minKB: 30, maxKB: 70, note: "Black ink on white paper" },
    },
    notes: ["RRB specifications have changed between CENs (some years used 20–50 KB). Follow the exact numbers in your notification."],
  },
  {
    id: "nta",
    name: "NTA (NEET, JEE Main, CUET)",
    covers: "NEET UG, JEE Main, CUET UG/PG, UGC NET",
    background: "White background; face covering about 80% of the photo, ears visible",
    docs: {
      photo: { label: "Passport-size photograph", width: 413, height: 531, exactPixels: false, minKB: 10, maxKB: 200, note: "Passport size (3.5 × 4.5 cm); no fixed pixel size" },
      signature: { label: "Signature", width: 400, height: 150, exactPixels: false, minKB: 4, maxKB: 30, note: "Running handwriting, black ink, on white paper" },
    },
    notes: ["NEET also asks for a postcard-size (4 × 6 in) photo and a left/right thumb impression. Requirements are listed in each year's information bulletin."],
  },
  {
    id: "psc",
    name: "State PSC (typical)",
    covers: "Most state public service commissions (e.g. UPPSC, BPSC, MPSC, RPSC)",
    background: "Light background; recent colour photo",
    docs: {
      photo: { label: "Photograph", width: 200, height: 230, exactPixels: false, minKB: 20, maxKB: 50, note: "About 3.5 × 4.5 cm" },
      signature: { label: "Signature", width: 140, height: 60, exactPixels: false, minKB: 10, maxKB: 20 },
    },
    notes: ["Every state commission sets its own limits — this is a common pattern, not a rule. Check your commission's notification."],
  },
];

export const getExamSpec = (id: string | undefined) => EXAM_SPECS.find((e) => e.id === id);
