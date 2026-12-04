import { Barcode, Mic, ScanQrCode, Volume2, Watch } from "lucide-react";
import type { ToolGroup } from "../tool-types";

export const group: ToolGroup = {
  tools: [
    {
      slug: "barcode-generator",
      name: "Barcode Generator",
      description: "Create Code 128, EAN-13, EAN-8, UPC-A, Code 39 and ITF-14 barcodes with automatic check digits. Download print-quality PNG or vector SVG.",
      category: "utilities",
      icon: "Barcode",
      tags: ["barcode generator", "ean 13 barcode", "upc barcode generator", "code 128 generator", "barcode maker", "create barcode online"],
    },
    {
      slug: "qr-code-scanner",
      name: "QR Code Scanner",
      description: "Scan QR codes with your camera or from a screenshot or photo — right in the browser. Shows the link safely before you open it. Nothing is uploaded.",
      category: "utilities",
      icon: "ScanQrCode",
      tags: ["qr code scanner", "scan qr code online", "qr reader", "scan qr from image", "qr code scanner from screenshot", "qr scanner"],
    },
    {
      slug: "stopwatch",
      name: "Online Stopwatch",
      description: "Accurate online stopwatch with lap and split times, fastest/slowest lap highlights, keyboard shortcuts, full-screen mode and CSV export.",
      category: "productivity",
      icon: "Watch",
      tags: ["online stopwatch", "stopwatch", "stopwatch with laps", "lap timer", "split timer", "full screen stopwatch"],
    },
    {
      slug: "text-to-speech",
      name: "Text to Speech",
      description: "Read any text aloud in natural voices, including Indian English and Hindi where your device has them. Adjust speed and pitch, and follow along as it reads.",
      category: "text",
      icon: "Volume2",
      tags: ["text to speech", "tts online", "read text aloud", "text to voice", "hindi text to speech", "text reader"],
    },
    {
      slug: "speech-to-text",
      name: "Speech to Text",
      description: "Dictate in English, Hindi and 10+ Indian languages and watch your words appear live. Spoken punctuation, editable transcript, copy or download as text.",
      category: "text",
      icon: "Mic",
      tags: ["speech to text", "voice typing", "voice to text", "hindi voice typing", "dictation online", "talk to text"],
    },
  ],

  descriptions: {
    "barcode-generator": {
      howItWorks:
        "Pick a barcode type, enter your number or text, and the barcode is drawn instantly. For EAN, UPC and ITF-14 the check digit is calculated for you (or verified if you type it), and each format's character rules are checked with a clear message. Download a high-resolution PNG for printing or an SVG that stays sharp at any size.",
      whyUse:
        "Small sellers, warehouses and event organisers need barcodes for products, shelves, cartons and badges without buying label software. Correct check digits matter — a wrong one makes retail scanners reject the code — and this tool gets them right.",
    },
    "qr-code-scanner": {
      howItWorks:
        "Allow camera access and point it at a QR code, or upload, drop or paste a screenshot. The code is decoded on your device using the browser's built-in barcode detector where available, with a JavaScript decoder as a fallback. Links are shown with their domain before you open them.",
      whyUse:
        "Handy on a laptop when someone sends a QR code in a screenshot or PDF, or when your phone's camera app won't read it. Because QR codes are increasingly used for payment and phishing scams, showing the real destination before you tap is a genuine safety feature.",
    },
    stopwatch: {
      howItWorks:
        "Press Start (or the Space bar) to begin. Time is measured with the browser's high-resolution clock rather than by counting ticks, so it stays accurate even when the screen updates slowly or the tab is in the background. Press Lap (L) to record a split; the fastest and slowest laps are highlighted.",
      whyUse:
        "Useful for workouts and running intervals, timing presentations and speeches, classroom activities, cooking and productivity sprints. Full-screen mode makes it readable from across a room, and you can export laps to a spreadsheet.",
    },
    "text-to-speech": {
      howItWorks:
        "Paste text, choose a voice, and press Play. The text is read sentence by sentence using your browser's speech engine, with the current sentence highlighted so you can follow along. Speed and pitch can be adjusted before playing.",
      whyUse:
        "Listening helps with proofreading (you hear mistakes you'd skim past), learning pronunciation, studying on the go, and accessibility for people with dyslexia or low vision. It's free with no character limits because the voices run on your own device.",
    },
    "speech-to-text": {
      howItWorks:
        "Choose your language and press Start dictation. Your browser's speech recognition converts what you say into text in real time, showing grey interim words that firm up as it becomes confident. Say “comma”, “full stop” or “new line” to add punctuation, then edit, copy or download the transcript.",
      whyUse:
        "Speaking is about three times faster than typing, which makes dictation ideal for drafting emails, notes, essays and messages — especially in Hindi and other Indian languages where typing is slow. It's free, needs no sign-up and lets you correct the text before you copy it.",
    },
  },

  faqs: {
    "barcode-generator": [
      { q: "Which barcode type should I use?", a: "For products sold in shops, use EAN-13 (or UPC-A in the US). For inventory, shipping labels and internal use, Code 128 is the most flexible because it handles letters and numbers compactly. Use ITF-14 for cartons and Code 39 if an older system requires it." },
      { q: "Can I make an EAN-13 barcode for my product to sell on Amazon or in shops?", a: "You can draw any EAN-13 here, but retailers and marketplaces require a number officially assigned to your company by GS1 (GS1 India for Indian businesses). Made-up numbers can clash with other products." },
      { q: "What is a check digit?", a: "The last digit of EAN, UPC and ITF barcodes is calculated from the others so scanners can catch misreads. Enter the number without it and it's added automatically, or include it and the tool verifies it." },
      { q: "Which download should I use for printing?", a: "SVG is vector, so it prints perfectly sharp at any size — best for designers and label software. The PNG is rendered at 3× resolution, which is fine for most printers." },
      { q: "Why won't my barcode scan?", a: "Make sure bars are dark on a light background, leave white space on both sides, and don't print it too small. Thermal printers and low-contrast colours are the usual culprits." },
    ],
    "qr-code-scanner": [
      { q: "Can I scan a QR code from a screenshot?", a: "Yes. Click Upload image, drag a file in, or paste a screenshot with Ctrl+V (⌘+V on Mac). This is handy for QR codes received on WhatsApp or in a PDF." },
      { q: "Is the camera image uploaded anywhere?", a: "No. Decoding happens entirely in your browser. The camera feed is never recorded or sent to PreppTools." },
      { q: "Why doesn't the camera start?", a: "Your browser needs permission to use the camera, and it only works on secure (https) pages. If you denied permission earlier, enable it in the site settings (the lock icon in the address bar)." },
      { q: "Can it scan UPI payment QR codes?", a: "It can read them and shows the UPI details, but to pay you should scan with your UPI app (Google Pay, PhonePe, Paytm, BHIM) after checking the payee name." },
      { q: "Why does it show a warning before opening a link?", a: "Fake QR codes stuck over real ones are a common scam. Seeing the actual website address before visiting lets you spot suspicious links." },
      { q: "Does it read barcodes too?", a: "This tool focuses on QR codes. To create barcodes, use the barcode generator." },
    ],
    stopwatch: [
      { q: "How accurate is this stopwatch?", a: "It uses the browser's high-resolution clock, so elapsed time is accurate to the millisecond and doesn't drift. The display shows hundredths of a second." },
      { q: "Does it keep running if I switch tabs?", a: "Yes. Time is calculated from the start moment, so it stays correct even when the tab is in the background and comes back up to date when you return." },
      { q: "What's the difference between lap time and total time?", a: "Lap time is how long that lap took; total (split) time is the overall time when you pressed Lap. Both are listed for every lap." },
      { q: "What are the keyboard shortcuts?", a: "Space starts and stops, L records a lap and R resets. Shortcuts are ignored while you're typing in a text box." },
      { q: "Will my laps be saved if I close the page?", a: "No — download them with the CSV button first. Nothing is stored on a server." },
    ],
    "text-to-speech": [
      { q: "Can I download the audio as an MP3?", a: "Not from a website. Browsers play their speech voices directly and don't let web pages record them. If you need a file, use your device's built-in screen or audio recorder while it plays." },
      { q: "Does it support Hindi and Indian English?", a: "Yes, if your device or browser has those voices. Chrome and Edge include online Hindi and Indian English voices; Android and Windows also offer them in their speech settings." },
      { q: "Why is the voice list different on my phone?", a: "Voices come from your operating system and browser, so each device offers a different set. Installing extra voices in your system settings adds them here." },
      { q: "Is there a character limit?", a: "You can paste up to 20,000 characters. Long text is read sentence by sentence, which avoids the cut-offs some browsers have with long passages." },
      { q: "Is my text sent to a server?", a: "Voices marked ‘online’ are provided by your browser maker's speech service; local voices run entirely on your device. PreppTools never receives your text." },
    ],
    "speech-to-text": [
      { q: "Which browsers support speech to text?", a: "Google Chrome and Microsoft Edge on Windows, Mac and Android work best. Safari support is partial, and Firefox doesn't support it yet. On iPhone, the keyboard's microphone button is a good alternative." },
      { q: "Can I type in Hindi with my voice?", a: "Yes. Select Hindi and speak — the text appears in Devanagari. Tamil, Telugu, Bengali, Marathi, Gujarati, Kannada, Malayalam, Punjabi and Urdu are also available." },
      { q: "How do I add punctuation?", a: "Say “comma”, “full stop” (or “period”), “question mark”, “exclamation mark”, “new line” or “new paragraph”. You can switch this off if you'd rather add punctuation yourself." },
      { q: "Why does it stop listening?", a: "Browsers end recognition after a pause; this tool restarts automatically until you press Stop. If it stops completely, check your internet connection and microphone." },
      { q: "Is my voice recorded or stored?", a: "PreppTools never receives your audio. In Chrome and Edge, the browser sends audio to its own speech service to transcribe it, under that company's privacy policy." },
      { q: "How can I get better accuracy?", a: "Use a headset or speak close to the mic in a quiet room, talk at a natural pace, and pick the right regional language (English India understands Indian names and accents better)." },
    ],
  },

  icons: { Barcode, ScanQrCode, Watch, Volume2, Mic },

  alsoUsed: {
    "barcode-generator": ["qr-code-generator", "qr-code-scanner", "invoice-generator"],
    "qr-code-scanner": ["qr-code-generator", "barcode-generator", "url-encoder"],
    stopwatch: ["countdown-timer", "pomodoro-timer", "typing-speed-test"],
    "text-to-speech": ["speech-to-text", "reading-time", "grammar-checker"],
    "speech-to-text": ["text-to-speech", "word-counter", "grammar-checker"],
  },
};
