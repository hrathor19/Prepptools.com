import { SquareUser, IdCard, Eraser, ScanText, Images } from "lucide-react";
import type { ToolGroup } from "../tool-types";

export const group: ToolGroup = {
  tools: [
    {
      slug: "passport-photo-maker",
      name: "Passport Photo Maker",
      description: "Make passport and visa photos for India, US, UK, Schengen, Canada and more — crop with face guides, change the background, and print a 4×6 sheet.",
      category: "image",
      icon: "SquareUser",
      featured: true,
      tags: ["passport photo maker", "passport size photo", "visa photo", "35x45 photo", "2x2 photo", "passport photo online", "photo for pan card"],
    },
    {
      slug: "exam-photo-signature-resizer",
      name: "Exam Photo & Signature Resizer",
      description: "Resize your photo and signature to the exact pixels and KB range for SSC, UPSC, IBPS, SBI, RRB, NEET and JEE forms — with pass/fail checks.",
      category: "image",
      icon: "IdCard",
      featured: true,
      tags: ["photo resizer for exam", "signature resize 20kb", "ssc photo size", "ibps photo size", "upsc photo size", "neet photo size", "photo and signature resizer"],
    },
    {
      slug: "background-remover",
      name: "Background Remover",
      description: "Remove the background from any photo automatically with on-device AI. Download a transparent PNG or swap in white, blue or any colour.",
      category: "image",
      icon: "Eraser",
      featured: true,
      tags: ["background remover", "remove background", "transparent background", "remove bg", "white background photo", "background eraser"],
    },
    {
      slug: "image-to-text",
      name: "Image to Text (OCR)",
      description: "Extract text from images, screenshots and scanned documents in English, Hindi and 10+ other languages. Copy or download the text — free and private.",
      category: "image",
      icon: "ScanText",
      tags: ["image to text", "ocr online", "extract text from image", "photo to text", "screenshot to text", "hindi ocr", "jpg to text"],
    },
    {
      slug: "heic-to-jpg",
      name: "HEIC to JPG Converter",
      description: "Convert iPhone HEIC/HEIF photos to JPG or PNG in your browser. Batch convert many photos at once, choose quality, and download — nothing is uploaded.",
      category: "image",
      icon: "Images",
      tags: ["heic to jpg", "heic to jpeg", "heic converter", "iphone photo to jpg", "heif to jpg", "heic to png"],
    },
  ],

  descriptions: {
    "passport-photo-maker": {
      howItWorks: "Choose the document you need (for example India 3.5 × 4.5 cm, US 2 × 2 in or UK 35 × 45 mm), upload a photo, and position your face inside the oval guide with drag and zoom. Optionally replace the background with white, grey or blue using on-device AI. The tool exports a 300 DPI JPG at the exact size, plus a 4 × 6 inch print sheet with as many copies as fit.",
      whyUse: "Studio passport photos cost money and a trip, and a rejected photo delays your application. Here you get the correct dimensions and a plain background from a phone photo, and the print sheet means one 4 × 6 print at any photo shop gives you several copies for a few rupees. Your photo never leaves your device.",
    },
    "exam-photo-signature-resizer": {
      howItWorks: "Pick your exam and document — photo, signature, and for banking exams the thumb impression and handwritten declaration — and the tool loads the typical pixel size and KB range. Crop with drag and zoom, then it resizes to the exact pixels and searches JPG quality to land inside the size range, showing a pass/fail check for dimensions, size and format.",
      whyUse: "Recruitment portals reject uploads that are a few pixels or kilobytes off, often with an unhelpful error, right before a deadline. This gets photo and signature right first time without a photo editor, and a Custom option covers any notification with different numbers.",
    },
    "background-remover": {
      howItWorks: "Upload a photo and press Remove Background. An AI segmentation model (MODNet) runs directly in your browser — using your graphics card where available — to separate the subject from the background. You get a transparent PNG, or you can fill the background with white, blue or any colour and download it as PNG or JPG.",
      whyUse: "Product listings, profile pictures, ID photos and presentations often need a clean or transparent background. Most online removers upload your photo to their servers and charge for full-resolution downloads; this one is free at full resolution and keeps your photo on your device.",
    },
    "image-to-text": {
      howItWorks: "Upload or paste an image, choose the language(s) it contains, and the Tesseract OCR engine reads it in your browser. You'll see progress as it works, then editable text with a word count and a confidence score that you can copy or save as a .txt file.",
      whyUse: "Retyping text from a screenshot, notice, receipt or book page is slow and error-prone. OCR turns it into editable text in seconds, including Hindi and other Indian languages, without sending your image to a server.",
    },
    "heic-to-jpg": {
      howItWorks: "Drop in one or many .heic or .heif files from an iPhone or iPad. Each is decoded in your browser and re-saved as JPG (with a quality slider) or PNG. Download files individually or all at once.",
      whyUse: "iPhones save photos as HEIC, which many Windows apps, websites and government portals won't accept. Converting to JPG makes them work everywhere — without installing software or uploading personal photos to a converter site.",
    },
  },

  faqs: {
    "passport-photo-maker": [
      { q: "What size is an Indian passport photo?", a: "For an Indian passport application through Passport Seva, the photo is 2 × 2 inches (51 × 51 mm) with a white background. Many other Indian forms, PAN applications and exams use 3.5 × 4.5 cm. Both are available in the size list." },
      { q: "Can I change my photo background to white?", a: "Yes. Choose White (or grey or blue) under Background and the on-device AI removes the original background and replaces it. The first time, it downloads a model of about 25 MB; after that it's cached." },
      { q: "How do I print the photos?", a: "Download the 4 × 6 in sheet as JPG or PDF and print it at a photo shop or at home on 4 × 6 (10 × 15 cm) photo paper at 100% / actual size. Then cut along the grey lines." },
      { q: "What makes a passport photo get rejected?", a: "Common reasons: shadows on the face or background, tilted head, glasses with glare, a face that's too small or too large in the frame, and a non-plain background. Face the camera in even daylight and use the oval guide." },
      { q: "Is my photo uploaded anywhere?", a: "No. Cropping, background removal and the print sheet are all created in your browser, so your photo stays on your device." },
      { q: "Is the output accepted for online applications?", a: "The tool produces the correct dimensions at 300 DPI. Some online portals also have a file size limit — if so, run the photo through our Compress Image or Exam Photo Resizer tools." },
    ],
    "exam-photo-signature-resizer": [
      { q: "What is the photo size for SSC, IBPS and other exams?", a: "Typical values: IBPS/SBI photo 200 × 230 px at 20–50 KB and signature 140 × 60 px at 10–20 KB; SSC photo 20–50 KB and signature 10–20 KB; UPSC photo and signature 350–1000 px square at 20–300 KB. They change, so always check your notification." },
      { q: "My signature is under the minimum size. What does the tool do?", a: "A small signature on white paper is often naturally tiny. If it falls below the minimum, the tool adds harmless padding inside the JPG file so it passes the size check — the picture itself doesn't change." },
      { q: "How should I photograph my signature?", a: "Sign in black ink on plain white paper, place it on a flat surface in good light, and take the photo straight from above. Crop tightly around the signature in the tool." },
      { q: "Can I use a size that isn't listed?", a: "Yes. Choose “Custom size” and enter the width, height and KB range from your notification." },
      { q: "Does it work for thumb impressions and the IBPS declaration?", a: "Yes. Choosing IBPS / SBI adds the left thumb impression (240 × 240 px) and handwritten declaration (800 × 400 px) to the document options." },
      { q: "Are my documents uploaded?", a: "No. Everything happens in your browser; nothing is sent to our servers." },
    ],
    "background-remover": [
      { q: "Is this background remover really free?", a: "Yes — free, with full-resolution downloads and no watermark, sign-up or credits." },
      { q: "Why does the first use take longer?", a: "The AI model (about 25 MB) downloads the first time and is then cached by your browser, so later uses start almost instantly." },
      { q: "What photos work best?", a: "Photos with a clear main subject — people, pets and products — and some contrast with the background. Fine hair and transparent objects may need touch-ups." },
      { q: "Can I get a white background instead of transparent?", a: "Yes. Pick White, any preset colour or a custom colour, then download. JPG downloads can't be transparent, so a transparent background is saved as white." },
      { q: "Is my photo uploaded to a server?", a: "No. The AI runs entirely in your browser, so your image never leaves your device." },
    ],
    "image-to-text": [
      { q: "Can it read Hindi and other Indian languages?", a: "Yes. Select Hindi, Marathi, Bengali, Tamil, Telugu, Gujarati, Kannada, Punjabi or Urdu, along with English if the image mixes languages." },
      { q: "Can it read handwriting?", a: "It's designed for printed text. Very neat handwriting sometimes works, but results are unreliable — check the output carefully." },
      { q: "How do I get the best accuracy?", a: "Use a sharp, well-lit, straight-on image with good contrast. Crop out unrelated areas and select the correct language. Screenshots usually give near-perfect results." },
      { q: "Can I paste a screenshot directly?", a: "Yes — copy a screenshot and press Ctrl+V (Cmd+V on Mac) on this page, or use the Paste button." },
      { q: "Is my image uploaded?", a: "No. Text recognition runs in your browser. Only the OCR engine and language data are downloaded the first time." },
      { q: "Can I extract text from a PDF?", a: "For PDFs with selectable text, use our PDF to Text tool. For scanned PDFs, convert the pages to images with PDF to Image first, then use this tool." },
    ],
    "heic-to-jpg": [
      { q: "What is a HEIC file?", a: "HEIC (High Efficiency Image Container) is the format iPhones and iPads use by default. It saves space but isn't supported by many Windows apps, websites and forms." },
      { q: "Can I convert many HEIC photos at once?", a: "Yes. Add as many files as you like and they're converted one after another. Use Download all to save them." },
      { q: "Will the photo quality drop?", a: "At the default 90% quality, the difference is not visible. Choose 100% or PNG if you need the highest fidelity." },
      { q: "Does it keep Live Photos or bursts?", a: "HEIC files containing several images are converted using the first (main) image." },
      { q: "How can I stop my iPhone saving HEIC?", a: "On your iPhone, go to Settings → Camera → Formats and choose Most Compatible. New photos will then be saved as JPG." },
      { q: "Are my photos uploaded?", a: "No. Conversion happens entirely in your browser." },
    ],
  },

  icons: { SquareUser, IdCard, Eraser, ScanText, Images },

  alsoUsed: {
    "passport-photo-maker": ["exam-photo-signature-resizer", "background-remover", "compress-image"],
    "exam-photo-signature-resizer": ["passport-photo-maker", "compress-image", "image-cropper"],
    "background-remover": ["passport-photo-maker", "resize-image", "compress-image"],
    "image-to-text": ["pdf-to-text", "word-counter", "compress-image"],
    "heic-to-jpg": ["compress-image", "convert-image", "image-to-pdf"],
  },
};
