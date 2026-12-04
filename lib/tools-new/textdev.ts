import { ALargeSmall, ChartColumn, Database, Disc3, FileCode2, FileSpreadsheet } from "lucide-react";
import type { ToolGroup } from "../tool-types";

export const group: ToolGroup = {
  tools: [
    {
      slug: "fancy-text-generator",
      name: "Fancy Text Generator",
      description: "Turn plain text into 30+ stylish Unicode fonts for Instagram bios, WhatsApp, X and YouTube — bold, cursive, bubble, gothic and more. Copy with one tap.",
      category: "text",
      icon: "ALargeSmall",
      tags: ["fancy text generator", "instagram fonts", "stylish text", "cool fonts copy paste", "bold text generator", "cursive font generator", "font changer", "stylish name"],
    },
    {
      slug: "spin-the-wheel",
      name: "Spin the Wheel",
      description: "Random name picker wheel — add names or options, spin, and get a fair, random winner. Great for classrooms, giveaways and team decisions.",
      category: "productivity",
      icon: "Disc3",
      tags: ["spin the wheel", "random name picker", "wheel of names", "spinner wheel", "random picker", "decision wheel", "giveaway picker"],
    },
    {
      slug: "json-to-csv",
      name: "JSON to CSV Converter",
      description: "Convert JSON to CSV and CSV to JSON in your browser. Flattens nested objects, supports custom delimiters and downloads Excel-ready files.",
      category: "developer",
      icon: "FileSpreadsheet",
      tags: ["json to csv", "csv to json", "json to excel", "convert json to csv", "json converter", "csv converter"],
    },
    {
      slug: "sql-formatter",
      name: "SQL Formatter",
      description: "Beautify or minify SQL queries for PostgreSQL, MySQL, SQL Server, BigQuery, Oracle and more. Choose keyword case and indentation, then copy.",
      category: "developer",
      icon: "Database",
      tags: ["sql formatter", "sql beautifier", "format sql online", "sql pretty print", "sql minifier", "postgresql formatter", "mysql formatter"],
    },
    {
      slug: "yaml-json-converter",
      name: "YAML to JSON Converter",
      description: "Convert YAML to JSON and JSON to YAML instantly, with exact line and column numbers for syntax errors. Handles multi-document YAML.",
      category: "developer",
      icon: "FileCode2",
      tags: ["yaml to json", "json to yaml", "yaml converter", "yaml validator", "convert yaml", "yml to json"],
    },
    {
      slug: "word-frequency-counter",
      name: "Word Frequency Counter",
      description: "Find the most used words and 2–3 word phrases in any text, with counts and keyword density. Filter common words and export to CSV.",
      category: "text",
      icon: "ChartColumn",
      tags: ["word frequency counter", "keyword density checker", "word frequency", "most used words", "phrase frequency", "keyword counter"],
    },
  ],

  descriptions: {
    "fancy-text-generator": {
      howItWorks:
        "Type your text and every style updates instantly. Each “font” swaps ordinary letters for look-alike Unicode characters (for example mathematical bold or circled letters), so the result is plain text you can paste anywhere that accepts emoji. Tap Copy next to a style to put it on your clipboard.",
      whyUse:
        "Instagram, WhatsApp and X don't let you change fonts, so a stylish bio, name or caption stands out. Unlike many font sites, this one shows exactly which characters it uses, works offline once loaded, and is honest about the trade-off: some styles may appear as boxes on older devices and screen readers may not read them.",
    },
    "spin-the-wheel": {
      howItWorks:
        "Enter one name or option per line and the wheel redraws instantly. When you spin, the winner is chosen first using your browser's cryptographic random generator, then the wheel animates to land on it — so the animation never biases the result. You can remove each winner automatically for draws without repeats.",
      whyUse:
        "Teachers use it to pick students fairly, streamers and brands for giveaways, and teams to decide who presents first or where to order lunch. Share a link with the entries built in, so everyone can see the same list and trust the draw.",
    },
    "json-to-csv": {
      howItWorks:
        "Paste JSON (an array of objects or a single object) and get CSV instantly. Nested objects become dot-separated columns like address.city, and lists of plain values are joined with semicolons. Switch direction to turn CSV back into JSON, with optional number detection and re-nesting of dot-keys.",
      whyUse:
        "APIs return JSON but managers and spreadsheets want CSV. This converter handles the awkward parts — nested fields, missing keys across rows, commas inside values, and Excel-friendly UTF-8 downloads — without sending your data to a server.",
    },
    "sql-formatter": {
      howItWorks:
        "Paste any SQL and it's parsed and re-indented using the rules of the dialect you pick, with keywords in upper, lower or original case. Minify mode collapses whitespace and strips comments while leaving string literals untouched.",
      whyUse:
        "Queries copied from logs, ORMs or one-line strings are nearly impossible to review. Consistent formatting makes joins, filters and subqueries readable for code review and debugging, and dialect awareness avoids mangling syntax like PostgreSQL casts or T-SQL brackets.",
    },
    "yaml-json-converter": {
      howItWorks:
        "Paste YAML to get formatted JSON, or paste JSON to get clean YAML. Parsing errors show the exact line and column, so you can fix indentation mistakes quickly. Multiple YAML documents separated by --- become a JSON array.",
      whyUse:
        "Kubernetes manifests, GitHub Actions, Docker Compose and OpenAPI files are written in YAML, while most code and APIs speak JSON. Converting between them — and validating YAML indentation before you deploy — saves time and prevents broken pipelines.",
    },
    "word-frequency-counter": {
      howItWorks:
        "The text is split into words (including Hindi and other scripts), counted, and ranked. Switch to 2- or 3-word phrases to find repeated expressions. Density shows what share of all words each term takes up, and common words like ‘the’ and ‘is’ can be filtered out.",
      whyUse:
        "Writers use it to spot overused words, SEO writers to check a target keyword appears naturally without stuffing, and students to vary their vocabulary in essays. Export the table to CSV to compare drafts or competitor pages.",
    },
  },

  faqs: {
    "fancy-text-generator": [
      { q: "Can I use these fonts in my Instagram bio?", a: "Yes. Copy any style and paste it into your Instagram bio, name, captions or comments. The same works for WhatsApp, Facebook, X, YouTube, TikTok and Discord." },
      { q: "Why do some styles show as boxes or question marks?", a: "Those characters aren't in the font installed on that device. Bold, italic, script and bubble styles work almost everywhere; rarer styles like squared letters may not show on older Android phones." },
      { q: "Are these real fonts?", a: "No — they're special Unicode characters that look like styled letters. That's why they survive copy and paste into apps that don't support fonts." },
      { q: "Will fancy text hurt my profile's searchability?", a: "It can. Search inside apps and screen readers treat these characters differently from normal letters, so keep your actual name or keywords in plain text and use fancy text for decoration." },
      { q: "Does it work with numbers and Hindi text?", a: "Numbers are supported in bold, double-struck, monospace, circled and a few other styles. Hindi and other non-Latin scripts are left unchanged, because Unicode has no styled versions of them." },
    ],
    "spin-the-wheel": [
      { q: "Is the spin really random?", a: "Yes. The winner is picked with crypto.getRandomValues — the same secure random source browsers use for encryption — and each entry has exactly equal odds. The animation just lands on the chosen slice." },
      { q: "How many names can I add?", a: "Up to 200 entries. Long names are shortened on the wheel but shown in full when they win." },
      { q: "Can I remove the winner after each spin?", a: "Yes. Tick “Remove the winner after each spin” to run a draw with no repeats, such as picking presentation order." },
      { q: "How do I share my wheel?", a: "Click Share. The names are stored in the link itself, so anyone who opens it sees the same wheel — nothing is saved on our servers." },
      { q: "Can I add the same name twice to give it better odds?", a: "Yes. Each line is one slice, so a name entered twice is twice as likely to win." },
    ],
    "json-to-csv": [
      { q: "How are nested JSON objects handled?", a: "They're flattened into dot-notation columns. {\"address\": {\"city\": \"Pune\"}} becomes a column named address.city. Converting back to JSON can rebuild the nesting." },
      { q: "What happens if rows have different keys?", a: "All keys from every row become columns. Rows that don't have a key get an empty cell." },
      { q: "Will the CSV open correctly in Excel?", a: "Yes. Downloads include a UTF-8 marker so Excel shows Indian rupee signs and non-English text correctly. Use the semicolon delimiter if your Excel uses commas for decimals." },
      { q: "Is there a size limit?", a: "No fixed limit — it depends on your device's memory. Files of several megabytes convert in a second or two." },
      { q: "Is my data uploaded?", a: "No. Conversion runs entirely in your browser, so API responses and customer data stay on your computer." },
    ],
    "sql-formatter": [
      { q: "Which SQL dialects are supported?", a: "Standard SQL, PostgreSQL, MySQL, MariaDB, SQLite, BigQuery, SQL Server (T-SQL), Oracle PL/SQL, Snowflake, Redshift and Spark SQL." },
      { q: "Does formatting change what my query does?", a: "No. Only whitespace and keyword case change. In Minify mode comments are removed too, but string values are never altered." },
      { q: "Why did I get a formatting error?", a: "The parser didn't recognise some syntax for the chosen dialect. Pick the dialect your database uses — for example square brackets need SQL Server, and $1 placeholders need PostgreSQL." },
      { q: "Can I format several queries at once?", a: "Yes. Separate them with semicolons and each query is formatted with a blank line in between." },
      { q: "Is my query sent anywhere?", a: "No. Formatting happens in your browser, which matters when queries contain table names or data you'd rather keep private." },
    ],
    "yaml-json-converter": [
      { q: "Why does my YAML fail to convert?", a: "The most common cause is indentation — YAML uses spaces, never tabs, and items at the same level must line up exactly. The error message shows the line and column to check." },
      { q: "Are YAML comments kept?", a: "No. JSON has no comment syntax, so comments are dropped when converting to JSON and can't be restored when converting back." },
      { q: "How are multiple YAML documents handled?", a: "Documents separated by --- become items in a JSON array." },
      { q: "Can I use this to validate Kubernetes or GitHub Actions files?", a: "It validates YAML syntax, which catches indentation and quoting mistakes. It doesn't check Kubernetes or Actions schemas, such as whether a field name is spelled correctly." },
      { q: "Why do yes/no values change?", a: "This converter follows YAML 1.2, where only true and false are booleans; yes, no, on and off stay as strings. Quote values if you need to be explicit." },
    ],
    "word-frequency-counter": [
      { q: "What is keyword density?", a: "The percentage of all words taken up by a word or phrase. A keyword used 5 times in a 500-word article has 1% density; a 2-word phrase used 5 times takes 2%." },
      { q: "What's a good keyword density for SEO?", a: "There's no magic number. Search engines reward natural writing, so use your main keyword where it fits and avoid repeating it so often that it reads awkwardly — often that ends up around 0.5–2%." },
      { q: "What are ‘common words’?", a: "Short words like the, and, is, of and to that appear in every text. Filtering them shows the words that actually describe your content. For phrases, the filter skips phrases that start or end with one." },
      { q: "Does it work with Hindi or other languages?", a: "Yes, words in any script are counted. The common-word filter only covers English, so turn it off for other languages." },
      { q: "Can I export the results?", a: "Yes. Click CSV to download every word or phrase with its count and density, ready for Excel or Google Sheets." },
    ],
  },

  icons: { ALargeSmall, Disc3, FileSpreadsheet, Database, FileCode2, ChartColumn },

  alsoUsed: {
    "fancy-text-generator": ["case-converter", "character-limit", "ai-bio-generator"],
    "spin-the-wheel": ["random-number", "coin-flip", "countdown-timer"],
    "json-to-csv": ["json-formatter", "csv-to-excel", "yaml-json-converter"],
    "sql-formatter": ["json-formatter", "css-minifier", "regex-tester"],
    "yaml-json-converter": ["json-formatter", "json-to-csv", "base64"],
    "word-frequency-counter": ["word-counter", "readability-score", "reading-time"],
  },
};
