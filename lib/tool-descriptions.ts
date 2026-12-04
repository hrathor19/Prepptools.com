import { newToolDescriptions } from "./tools-new";
/**
 * SEO-rich descriptions for each tool page.
 * Rendered as a "How it works" section below the tool UI.
 */
const base_toolDescriptions: Record<string, { howItWorks: string; whyUse: string }> = {
  "word-counter": {
    howItWorks:
      "Paste or type your text and this free word counter tool instantly counts words, characters (with and without spaces), sentences, and paragraphs in real time. No need to install Microsoft Word or any software — it works entirely in your browser.",
    whyUse:
      "Writers, bloggers, students, and SEO professionals use this tool to meet word limits for essays, articles, meta descriptions, and social media posts. It also helps check reading time and text density for better content optimization.",
  },
  "case-converter": {
    howItWorks:
      "Type or paste your text and instantly convert it to UPPERCASE, lowercase, Title Case, Sentence case, camelCase, snake_case, or kebab-case with one click. The conversion happens in real time with no sign-up required.",
    whyUse:
      "Developers use it for naming variables and functions, writers use it to fix accidental caps lock, and marketers use it to format headings correctly. It's the fastest free online case converter tool available.",
  },
  "lorem-ipsum": {
    howItWorks:
      "Select how many paragraphs, sentences, or words you need, click Generate, and get standard Lorem Ipsum placeholder text instantly. You can also copy the output with one click for use in Figma, Adobe XD, or any design tool.",
    whyUse:
      "Designers and developers use Lorem Ipsum dummy text as filler content during UI prototyping and web development. It prevents clients from focusing on content before the design is finalized.",
  },
  "text-reverser": {
    howItWorks:
      "Paste any text and click Reverse to flip every character in the string, reverse word order, or reverse line by line. The reversed output updates instantly in your browser without any server processing.",
    whyUse:
      "Useful for fun social media posts, creating mirror text, or testing string manipulation in programming. It's also used in puzzles, games, and creative writing.",
  },
  "percentage-calculator": {
    howItWorks:
      "Enter any two values and the free percentage calculator instantly computes the result — whether you need to find what percentage one number is of another, calculate percentage increase or decrease, or find the original value before a percentage change.",
    whyUse:
      "Used by students for math homework, shoppers to calculate discounts, business analysts for growth metrics, and finance professionals for profit margin calculations. One of the most searched free online calculators.",
  },
  "tip-calculator": {
    howItWorks:
      "Enter the total bill amount, choose a tip percentage (10%, 15%, 20%, or custom), and optionally split between multiple people. The tip calculator instantly shows the tip amount, total per person, and grand total.",
    whyUse:
      "Perfect for restaurants, cafes, and group dining. Avoid awkward bill-splitting conversations by getting the exact amount each person owes including a fair tip for the server.",
  },
  "scientific-calculator": {
    howItWorks:
      "Use the on-screen keypad or your keyboard to enter complex mathematical expressions including trigonometric functions (sin, cos, tan), logarithms, square roots, exponents, and factorials. Supports memory functions (M+, M-, MR).",
    whyUse:
      "Ideal for students, engineers, and scientists who need a free online scientific calculator without downloading any app. Handles everything from basic arithmetic to advanced math calculations.",
  },
  "length-converter": {
    howItWorks:
      "Enter a value in any unit — meters, kilometers, miles, feet, inches, centimeters, yards, or nautical miles — and instantly see the converted value in all other units simultaneously.",
    whyUse:
      "Used by travelers converting miles to kilometers, construction workers converting feet to meters, and students solving physics problems. The fastest free online length and distance unit converter available.",
  },
  "temperature-converter": {
    howItWorks:
      "Type a temperature in Celsius, Fahrenheit, or Kelvin and instantly see the converted values in all three scales. The conversion formula is applied in real time as you type.",
    whyUse:
      "Essential for travelers checking weather forecasts in foreign countries, cooks following international recipes, and science students working with different temperature scales. Free, instant, and accurate.",
  },
  "weight-converter": {
    howItWorks:
      "Enter a weight value in kilograms, pounds, grams, ounces, metric tons, or stone and instantly convert it to all other units. No formulas to remember — just type and get results.",
    whyUse:
      "Used by people tracking fitness goals in different units, chefs converting recipe measurements, and importers checking shipping weights. A must-have free online weight and mass converter.",
  },
  "loan-calculator": {
    howItWorks:
      "Enter your loan amount, annual interest rate, and loan tenure (in months or years). The EMI calculator instantly shows your monthly EMI, total interest payable, and a full amortization schedule breaking down principal and interest for each month.",
    whyUse:
      "Used by home buyers, car loan applicants, and personal loan seekers to understand their monthly repayment obligations before signing any agreement. One of the most used free online loan EMI calculators in India.",
  },
  "compound-interest": {
    howItWorks:
      "Enter your principal amount, annual interest rate, compounding frequency (daily, monthly, quarterly, or annually), and investment duration. The calculator shows your final amount and total interest earned using the compound interest formula A = P(1 + r/n)^(nt).",
    whyUse:
      "Investors, students, and financial planners use this tool to understand the power of compounding for savings accounts, FDs, mutual funds, and long-term investments. Albert Einstein called compound interest the eighth wonder of the world.",
  },
  "bmi-calculator": {
    howItWorks:
      "Enter your height and weight (in metric or imperial units) and click Calculate. The free BMI calculator instantly computes your Body Mass Index using the formula BMI = weight(kg) / height(m)² and tells you whether you are underweight, normal weight, overweight, or obese.",
    whyUse:
      "BMI is the most widely used screening tool by doctors and fitness professionals to assess body weight relative to height. Track your BMI over time to monitor health progress and set realistic fitness goals.",
  },
  "age-calculator": {
    howItWorks:
      "Enter your date of birth and click Calculate. The age calculator instantly shows your exact age in years, months, days, hours, and minutes. It also shows the day of the week you were born and how many days until your next birthday.",
    whyUse:
      "Used for government forms requiring exact age, medical history records, astrology, retirement planning, and fun birthday countdowns. Handles leap years and month-length differences accurately.",
  },
  "calorie-calculator": {
    howItWorks:
      "Enter your age, gender, height, weight, and activity level. The calorie calculator uses the Mifflin-St Jeor equation to calculate your Basal Metabolic Rate (BMR) and Total Daily Energy Expenditure (TDEE) — the number of calories you need to maintain, lose, or gain weight.",
    whyUse:
      "Used by fitness enthusiasts, dietitians, and anyone starting a weight loss or muscle gain journey. Knowing your TDEE is the first step to a successful nutrition plan and calorie deficit diet.",
  },
  "json-formatter": {
    howItWorks:
      "Paste your raw or minified JSON data and the formatter instantly validates the syntax, beautifies it with proper indentation, and highlights any errors. You can also minify formatted JSON back to a single line for production use.",
    whyUse:
      "Developers use this free online JSON formatter to debug API responses, validate JSON configuration files, and make unreadable minified JSON human-friendly. Supports JSON up to several megabytes in size.",
  },
  "base64": {
    howItWorks:
      "Type or paste any text string and click Encode to convert it to Base64 format. Paste a Base64 string and click Decode to convert it back to plain text. The conversion happens instantly in your browser with no data sent to any server.",
    whyUse:
      "Widely used by developers to encode binary data for transmission in APIs, embed images as data URIs in HTML/CSS, and store credentials in HTTP Basic Auth headers. A must-have free online Base64 encoder decoder tool.",
  },
  "password-generator": {
    howItWorks:
      "Select your desired password length and choose which character types to include — uppercase letters, lowercase letters, numbers, and special symbols. Click Generate to instantly create a cryptographically random strong password you can copy with one click.",
    whyUse:
      "Using a strong, unique password for every account is the single most effective way to prevent hacking. This free password generator creates passwords that are virtually impossible to crack by brute force or dictionary attacks.",
  },
  "color-converter": {
    howItWorks:
      "Enter a color value in HEX (#ff6600), RGB (255, 102, 0), HSL (24°, 100%, 50%), or HSV format and instantly see it converted to all other formats. A live color preview updates as you type so you always know exactly what color you're working with.",
    whyUse:
      "Designers working across different tools (Figma, CSS, Photoshop) frequently need to convert color formats. This free online color converter is faster than any other tool and supports all major color models.",
  },
  "date-calculator": {
    howItWorks:
      "Select a start date and an end date using the date pickers. The date difference calculator instantly shows the exact number of days, weeks, months, and years between the two dates, accounting for leap years correctly.",
    whyUse:
      "Used for calculating project deadlines, contract durations, age in days, days until an event, and business day calculations. One of the most searched free online date difference calculators.",
  },
  "image-to-pdf": {
    howItWorks:
      "Upload one or more JPG, PNG, or WebP images and click Convert. The tool arranges them into a single PDF file — one image per page — which you can download instantly. All processing happens in your browser; your images are never uploaded to any server.",
    whyUse:
      "The most common use case is converting photos taken on a phone into a single PDF for submitting documents, applications, or portfolios. No Photoshop or Adobe Acrobat needed — completely free.",
  },
  "merge-pdf": {
    howItWorks:
      "Upload two or more PDF files, drag to reorder them if needed, and click Merge. The tool combines all PDFs into a single document while preserving the original formatting, fonts, and images on every page.",
    whyUse:
      "Used by professionals to combine reports, students to merge multiple assignment files, and HR teams to collate documents. Avoid paying for Adobe Acrobat Pro — this free PDF merger does the same job instantly.",
  },
  "split-pdf": {
    howItWorks:
      "Upload your PDF and choose whether to extract all pages as individual files or specify a custom page range (e.g. pages 3–7). The split tool downloads your selected pages as a new PDF without altering the original.",
    whyUse:
      "Useful when you need to share only specific pages of a large document, extract a chapter from a book PDF, or separate a multi-section report. The fastest free online PDF splitter — no email required.",
  },
  "compress-pdf": {
    howItWorks:
      "Upload your PDF and the compressor reduces its file size by optimizing internal streams, fonts, and image data. The resulting file is smaller and easier to email or upload while retaining readable quality.",
    whyUse:
      "Email size limits, upload restrictions on government portals, and storage constraints make PDF compression essential. This free PDF compressor is one of the most searched tools for reducing PDF size online.",
  },
  "rotate-pdf": {
    howItWorks:
      "Upload your PDF, select whether to rotate all pages or specific ones, and choose a rotation angle — 90° clockwise, 90° counterclockwise, or 180°. Download the corrected PDF instantly.",
    whyUse:
      "Scanned documents often come out sideways or upside down. This free PDF rotation tool fixes orientation issues without any software installation.",
  },
  "remove-pdf-pages": {
    howItWorks:
      "Upload a PDF and enter the page numbers you want to delete (e.g. 2, 5, 8-10). The tool removes those pages and downloads the cleaned PDF with the remaining pages intact.",
    whyUse:
      "Remove blank pages, confidential pages, or unwanted appendices before sharing a document. Saves time compared to re-creating the PDF from scratch.",
  },
  "watermark-pdf": {
    howItWorks:
      "Upload your PDF, type your watermark text (e.g. 'CONFIDENTIAL' or your company name), choose the position, opacity, and font size, then download the watermarked PDF. Applied to every page automatically.",
    whyUse:
      "Businesses add watermarks to protect intellectual property, indicate document status (DRAFT, APPROVED), or brand their client deliverables. This free PDF watermark tool does it in seconds.",
  },
  "pdf-to-image": {
    howItWorks:
      "Upload a PDF and the tool converts each page into a high-resolution PNG image. Download all page images as a ZIP file or save individual pages. Works entirely in your browser — no server upload needed.",
    whyUse:
      "Used to extract images from PDFs, create thumbnails of document pages for previews, or convert PDF slides into image files for presentations and social media.",
  },
  "sign-pdf": {
    howItWorks:
      "Upload your PDF, then draw your signature with a mouse or touchscreen, type it in a signature font, or upload a signature image. Drag it to the correct position on any page and download the signed PDF.",
    whyUse:
      "Electronically signing PDFs saves time and money compared to printing, signing, and scanning. This free online PDF signer is ideal for contracts, consent forms, and offer letters.",
  },
  "lock-pdf": {
    howItWorks:
      "Choose a PDF, set a password and pick whether people may print, copy or edit it. The file is encrypted with AES-256 right in your browser — it is never uploaded — and can only be opened with the password.",
    whyUse:
      "Use this free PDF locker to protect sensitive documents like financial statements, legal agreements, and medical records before emailing them. Prevents unauthorized viewing and editing.",
  },
  "unlock-pdf": {
    howItWorks:
      "Drop in a protected PDF. If it only restricts printing, copying or editing, those restrictions are removed straight away. If it needs a password to open, enter it once and the tool saves a decrypted copy that opens without a password. Everything runs in your browser.",
    whyUse:
      "Typing the same password every time you open a bank statement, payslip or e-ticket gets old fast, and restricted PDFs block you from printing or copying your own information. This saves an unlocked copy for your records. It never guesses or bypasses a password you don't know.",
  },
  "page-numbers-pdf": {
    howItWorks:
      "Upload a PDF and choose the position (bottom center, bottom right, top center, etc.), starting number, and font size for your page numbers. The tool stamps every page and lets you download the numbered PDF instantly.",
    whyUse:
      "Adding page numbers to reports, thesis documents, legal filings, and books makes them professional and easy to navigate. This free tool saves hours compared to doing it manually in Word.",
  },
  "crop-pdf": {
    howItWorks:
      "Upload your PDF and enter the margin values (in points) you want to trim from the top, bottom, left, and right of each page. The tool adjusts the crop box on every page and downloads the cropped PDF.",
    whyUse:
      "Useful for removing unwanted white margins from scanned PDFs, cropping watermarks from the edges, or adjusting page size before printing.",
  },
  "edit-pdf": {
    howItWorks:
      "Upload your PDF and use the editor to add text boxes, sticky notes, or annotations directly on top of any page. Drag to reposition them, then download the annotated PDF.",
    whyUse:
      "Ideal for reviewing documents, adding comments before sending, or filling in fields on non-interactive PDF forms. A lightweight free alternative to Adobe Acrobat's PDF editor.",
  },
  "reorder-pdf": {
    howItWorks:
      "Upload your PDF and drag the page thumbnails into your preferred order. Click Download to get the rearranged PDF. All content on each page is preserved exactly as it was.",
    whyUse:
      "Useful when pages are scanned out of order, or when you need to restructure a presentation or report without re-creating the entire document.",
  },
  "header-footer-pdf": {
    howItWorks:
      "Upload your PDF and enter the header and footer text. Choose alignment (left, center, right) and optionally include page numbers or the current date. Download the PDF with headers and footers added to every page.",
    whyUse:
      "Legal documents, academic papers, and corporate reports often require consistent headers and footers. This free tool handles it in seconds without needing Microsoft Word or Adobe Acrobat.",
  },
  "flatten-pdf": {
    howItWorks:
      "Upload a PDF with fillable form fields or annotations and click Flatten. The tool bakes all interactive elements into the page as static content, making the PDF read-only and preventing any further editing.",
    whyUse:
      "Flattening is required when submitting completed forms to government agencies or clients who shouldn't be able to modify the data. Prevents accidental changes to signed or completed PDFs.",
  },
  "grayscale-pdf": {
    howItWorks:
      "Upload a color PDF and the tool converts all pages to grayscale (black and white) by stripping color information. The output is smaller in file size and ready for black-and-white printing.",
    whyUse:
      "Save on printer ink by converting color PDFs to grayscale before printing. Also useful for standardizing document appearance and reducing file size for archiving.",
  },
  "compress-image": {
    howItWorks:
      "Upload a JPG or PNG image and use the quality slider to control the compression level. The tool reduces the file size while showing you a side-by-side comparison of the original and compressed image. All processing happens locally in your browser.",
    whyUse:
      "Compressed images load faster on websites, reducing bounce rates and improving Google PageSpeed scores. Essential for bloggers, e-commerce store owners, and web developers optimizing Core Web Vitals.",
  },
  "resize-image": {
    howItWorks:
      "Upload an image and enter your target width and height in pixels. Optionally lock the aspect ratio to avoid distortion. The resizer processes the image in your browser and lets you download the resized version instantly.",
    whyUse:
      "Social media platforms, e-commerce sites, and email templates all require specific image dimensions. This free image resizer handles everything from profile photos to product images without Photoshop.",
  },
  "convert-image": {
    howItWorks:
      "Upload any JPG, PNG, or WebP image and select your target format. Click Convert and download the image in the new format instantly. No quality is lost during format conversion — all processing is browser-based.",
    whyUse:
      "WebP images are 30% smaller than JPEG and load faster on websites. Convert images to WebP for better SEO performance, or convert PNG to JPG to reduce file size for email attachments.",
  },
  "flip-image": {
    howItWorks:
      "Upload an image and click Flip Horizontal, Flip Vertical, or choose a rotation angle (90°, 180°, 270°). Preview the result instantly before downloading the transformed image in its original format.",
    whyUse:
      "Useful for fixing selfie mirror issues, rotating incorrectly oriented photos, creating symmetrical graphics, and preparing images for design mockups.",
  },
  "word-to-pdf": {
    howItWorks:
      "Upload a .docx Word file and click Convert. The tool processes the document in your browser using the Mammoth.js library and generates a clean PDF version that preserves headings, paragraphs, and basic formatting.",
    whyUse:
      "Convert Word documents to PDF for professional sharing — PDF files look the same on every device and cannot be accidentally edited. Perfect for resumes, cover letters, and reports.",
  },
  "word-to-text": {
    howItWorks:
      "Upload any .docx Word document and the tool extracts all plain text content, stripping out formatting, images, and markup. Download the clean text as a .txt file instantly.",
    whyUse:
      "Useful for extracting content from Word files for further processing, importing into other tools, or analyzing text without formatting overhead.",
  },
  "excel-to-csv": {
    howItWorks:
      "Upload an .xlsx or .xls Excel file and the tool converts the first sheet to a comma-separated values (CSV) file. Download the CSV instantly for use in databases, analytics tools, or other spreadsheet software.",
    whyUse:
      "CSV is the universal data format supported by every database, CRM, and data analytics tool. Convert Excel to CSV to import data into MySQL, Google Sheets, Salesforce, or Python pandas.",
  },
  "csv-to-excel": {
    howItWorks:
      "Upload a .csv file and the tool converts it into a properly formatted .xlsx Excel spreadsheet with all rows and columns preserved. Download and open directly in Microsoft Excel or Google Sheets.",
    whyUse:
      "CSV files lack formatting and can't handle multiple sheets. Convert CSV to Excel when you need to apply formulas, create charts, or present data professionally to stakeholders.",
  },
  "excel-to-pdf": {
    howItWorks:
      "Upload an .xlsx Excel spreadsheet and convert it to a PDF document that preserves the table layout and data. Ideal for creating printable reports from spreadsheet data.",
    whyUse:
      "Share financial reports, data tables, and budget sheets as PDFs to ensure they look the same for every recipient, regardless of whether they have Excel installed.",
  },
  "pdf-to-text": {
    howItWorks:
      "Upload a PDF and the tool extracts all readable text from every page using PDF.js. Download the extracted content as a .txt file. Works best with text-based PDFs (not scanned images).",
    whyUse:
      "Extract text from PDFs for editing, research, data analysis, or copying content into another document. Saves hours of manual typing compared to rewriting PDF content from scratch.",
  },
  "pdf-to-word": {
    howItWorks:
      "Choose a PDF and the tool reads its text layer page by page, rebuilds paragraphs, turns larger text into headings and saves an editable .docx file for Word, Google Docs or LibreOffice. Images, tables and exact layout are not carried over, and scanned PDFs have no text to extract.",
    whyUse:
      "Get the words out of a read-only PDF so you can edit, translate, quote or reuse them without retyping. Because it works in your browser, it's safe for contracts and reports you'd rather not upload.",
  },
  "text-diff": {
    howItWorks:
      "Paste two versions of text into the left and right panels. The diff checker instantly highlights additions in green and deletions in red, making it easy to spot every change between the two versions.",
    whyUse:
      "Writers use it to compare draft revisions, developers use it to review code changes, and legal teams use it to compare contract versions. The fastest free online text comparison tool.",
  },
  "remove-duplicate-lines": {
    howItWorks:
      "Paste a list of lines into the input box. The tool instantly removes all duplicate entries and returns only unique lines, preserving the original order. Optionally sort the output alphabetically.",
    whyUse:
      "Clean up email lists, keyword lists, product catalogs, or any data with repeated entries in seconds. Essential for data cleaning and deduplication tasks.",
  },
  "text-to-slug": {
    howItWorks:
      "Type or paste any title or phrase. The slug generator instantly converts it to a URL-friendly format — lowercase, with spaces replaced by hyphens and special characters removed. Copy the slug with one click.",
    whyUse:
      "Every blog post, product page, and category URL needs a clean slug for SEO. This free tool ensures your URLs are search-engine-friendly and readable by both humans and Google bots.",
  },
  "markdown-preview": {
    howItWorks:
      "Type Markdown syntax on the left — headers, bold, italic, lists, code blocks, and blockquotes — and see a real-time HTML preview on the right. Copy the rendered HTML or download the .md file.",
    whyUse:
      "Used by developers writing README files, bloggers drafting content, and technical writers creating documentation. Supports full CommonMark Markdown spec with live preview.",
  },
  "find-replace": {
    howItWorks:
      "Paste your text, enter the word or phrase to find, and type what you want to replace it with. Click Replace All to swap every occurrence instantly. Supports case-sensitive and whole-word matching.",
    whyUse:
      "Bulk-replace terms in documents, rename variables in code snippets, update old brand names across content, or fix recurring typos across large blocks of text in seconds.",
  },
  "remove-extra-spaces": {
    howItWorks:
      "Paste any text with inconsistent spacing and the tool removes extra spaces between words, strips leading and trailing whitespace, and eliminates blank lines. The cleaned text is ready to copy instantly.",
    whyUse:
      "Clean up copy-pasted text from PDFs, websites, or emails that often contain hidden double spaces, non-breaking spaces, and formatting artifacts that cause issues in databases and documents.",
  },
  "gst-calculator": {
    howItWorks:
      "Enter the base price and select the GST rate (5%, 12%, 18%, or 28%). The GST calculator instantly shows the GST amount and the final price including GST (GST-inclusive) or the base price before GST (GST-exclusive). Works for both adding and removing GST.",
    whyUse:
      "Freelancers, small business owners, and accountants in India use this free GST calculator daily to prepare invoices, verify bills, and file GST returns accurately.",
  },
  "discount-calculator": {
    howItWorks:
      "Enter the original price and the discount percentage or flat discount amount. The calculator instantly shows the discounted price, the amount saved, and the final price you pay. Works for any currency.",
    whyUse:
      "Used by shoppers to verify sale prices, retailers to set promotional pricing, and e-commerce sellers to calculate markdown amounts during seasonal sales and flash deals.",
  },
  "fuel-cost-calculator": {
    howItWorks:
      "Enter the total trip distance (in km or miles), your vehicle's fuel efficiency (km per litre or MPG), and the current fuel price per litre. The calculator instantly shows the total fuel cost for your trip.",
    whyUse:
      "Plan road trips, calculate daily commute costs, or compare fuel expenses between vehicles. Essential for fleet managers, truck drivers, and budget-conscious travelers.",
  },
  "roman-numeral": {
    howItWorks:
      "Type any number from 1 to 3,999 to instantly convert it to Roman numerals, or enter a Roman numeral string to convert it back to a decimal number. Validates the input and handles edge cases correctly.",
    whyUse:
      "Used for chapter numbering, clock faces, copyright years, outlines, and formal documents. Also widely used by students for history, math, and classical literature assignments.",
  },
  "sip-calculator": {
    howItWorks:
      "Enter your monthly SIP investment amount, expected annual return rate, and investment duration in years. The SIP calculator uses the compound interest formula for recurring investments to show your total invested amount, estimated returns, and final maturity value.",
    whyUse:
      "SIP (Systematic Investment Plan) is the most popular way to invest in mutual funds in India. This free SIP calculator helps first-time investors and experienced investors plan their wealth creation goals.",
  },
  "currency-converter": {
    howItWorks:
      "Select the source currency and target currency, enter the amount, and instantly see the converted value using the European Central Bank's daily reference rates (updated once each working day). Supports 30+ major world currencies including USD, EUR, INR, GBP, JPY, and AED.",
    whyUse:
      "Used by travellers, freelancers receiving international payments, shoppers comparing prices abroad, and small businesses estimating invoices. For trading, use a live market feed instead. One of the most searched free online currency converter tools globally.",
  },
  "salary-calculator": {
    howItWorks:
      "Enter your annual CTC (Cost to Company). The salary calculator breaks it down into basic salary, HRA, PF deduction, professional tax, and other allowances to show your monthly and annual in-hand take-home salary.",
    whyUse:
      "Job seekers in India use this tool to evaluate offer letters and negotiate salaries. HR professionals use it to explain CTC breakdowns to candidates. One of the most searched salary tools in India.",
  },
  "fd-calculator": {
    howItWorks:
      "Enter your principal amount, interest rate, and tenure for an FD. For RD, enter your monthly deposit amount, rate, and duration. The calculator shows the maturity amount and total interest earned using simple and compound interest formulas.",
    whyUse:
      "Compare FD and RD returns across banks before choosing where to invest your savings. Used by conservative investors, retirees, and anyone planning short to medium-term financial goals.",
  },
  "water-intake": {
    howItWorks:
      "Enter your body weight (in kg or lbs) and activity level (sedentary, moderate, active). The water intake calculator uses the standard formula (30-35 ml per kg of body weight) to recommend your ideal daily water intake in litres and glasses.",
    whyUse:
      "Staying properly hydrated improves energy, skin health, digestion, and cognitive performance. Most people underestimate how much water they need — this free hydration calculator gives a science-backed daily target.",
  },
  "sleep-calculator": {
    howItWorks:
      "Enter the time you need to wake up (or the time you plan to sleep) and the sleep calculator generates a list of optimal bedtimes or wake-up times based on 90-minute sleep cycles plus an average 15-minute time to fall asleep.",
    whyUse:
      "Waking up at the end of a sleep cycle — rather than in the middle — leaves you feeling refreshed instead of groggy. This free sleep cycle calculator is used by students, shift workers, and anyone optimizing their sleep quality.",
  },
  "ideal-weight": {
    howItWorks:
      "Enter your height and gender. The ideal weight calculator uses four established formulas (Robinson, Miller, Hamwi, and Devine) to give you a healthy body weight range. Results are shown in both kilograms and pounds.",
    whyUse:
      "Doctors use ideal weight ranges as a reference point alongside BMI for health assessments. Fitness beginners and athletes use it to set realistic weight goals based on their height and frame.",
  },
  "pregnancy-calculator": {
    howItWorks:
      "Enter the first day of your last menstrual period (LMP). The pregnancy due date calculator adds 280 days (40 weeks) to estimate your Expected Due Date (EDD) and shows your current week of pregnancy along with key milestones.",
    whyUse:
      "One of the most searched health tools globally. Every expecting mother uses a pregnancy due date calculator to plan prenatal appointments, maternity leave, and baby preparation timelines.",
  },
  "heart-rate-zones": {
    howItWorks:
      "Enter your age. The tool calculates your Maximum Heart Rate (MHR = 220 - age) and then shows your five target heart rate zones: Rest, Warm-up, Fat Burn, Cardio, and Peak — expressed as both BPM ranges and percentages of MHR.",
    whyUse:
      "Training in the right heart rate zone is the key to maximizing fat burn, building aerobic endurance, or improving cardiovascular fitness. Used by runners, cyclists, and gym-goers to optimize every workout.",
  },
  "url-encoder": {
    howItWorks:
      "Paste any URL or text string and click Encode to percent-encode special characters (spaces become %20, & becomes %26, etc.). Click Decode to reverse the process. Essential for building and debugging URLs and query strings.",
    whyUse:
      "Developers use URL encoding when building API requests, handling form submissions, and constructing redirect URLs. Prevents special characters from breaking URL parsing in browsers and servers.",
  },
  "html-entities": {
    howItWorks:
      "Paste HTML content to encode special characters into HTML entities (< becomes &lt;, > becomes &gt;, & becomes &amp;). Or paste encoded HTML to decode it back to readable characters. Handles the full HTML5 entity set.",
    whyUse:
      "Required when embedding user-generated content in HTML to prevent XSS (cross-site scripting) attacks. Also used when displaying raw HTML code in blog posts and documentation without the browser rendering it.",
  },
  "jwt-decoder": {
    howItWorks:
      "Paste any JWT (JSON Web Token) string into the decoder. It instantly splits the token into header, payload, and signature sections, decodes the Base64 content, and displays the claims — including expiry (exp), issued-at (iat), and subject (sub).",
    whyUse:
      "Developers debugging authentication issues use this free JWT decoder to inspect token contents without needing jwt.io. Works fully offline — your token never leaves your browser.",
  },
  "cron-builder": {
    howItWorks:
      "Use the visual interface to select minute, hour, day, month, and weekday fields. The cron expression is generated in real time, with a human-readable description (e.g. 'Every day at 9:00 AM') shown below. Copy the expression for use in crontab, AWS EventBridge, or GitHub Actions.",
    whyUse:
      "Cron syntax is notoriously difficult to memorize. This free cron expression builder helps DevOps engineers, system administrators, and developers schedule tasks correctly without referencing documentation every time.",
  },
  "regex-tester": {
    howItWorks:
      "Enter your regular expression pattern in the top field and your test string below. All matches are highlighted in real time as you type. Supports JavaScript regex flags (global, case-insensitive, multiline) and shows match groups separately.",
    whyUse:
      "Every developer needs a fast, reliable regex tester for validating email addresses, parsing log files, extracting data from strings, and writing form validation rules. No setup required — works instantly in the browser.",
  },
  "uuid-generator": {
    howItWorks:
      "Click Generate to create one or multiple version 4 (v4) UUIDs — randomly generated, RFC 4122-compliant unique identifiers. Choose how many UUIDs to generate (up to 100 at once) and copy them all with one click.",
    whyUse:
      "UUIDs are used as unique primary keys in databases, session identifiers, file names, and API request IDs. This free UUID generator creates standards-compliant IDs that are guaranteed to be globally unique.",
  },
  "hash-generator": {
    howItWorks:
      "Type or paste any text and the hash generator instantly computes MD5, SHA-1, SHA-256, and SHA-512 hashes simultaneously. The output updates in real time as you type. All hashing is performed client-side using the Web Crypto API.",
    whyUse:
      "Used by developers to verify file integrity, store passwords securely, generate checksums, and create digital fingerprints. SHA-256 is the industry standard for secure password hashing and file verification.",
  },
  "ip-lookup": {
    howItWorks:
      "The tool shows the public IP address your connection uses, plus its approximate country, region, city, postal code, timezone and coordinates. The location comes from our hosting network\'s IP data — no third-party lookup service is called, and your IP is not stored.",
    whyUse:
      "Used to verify VPN connections, troubleshoot network issues, check geo-restrictions, and confirm that a proxy is working. Also used by webmasters to understand their own server's IP visibility.",
  },
  "css-minifier": {
    howItWorks:
      "Paste your CSS code and click Minify to strip all whitespace, comments, and redundant characters — reducing file size by up to 40%. Click Beautify to expand minified CSS back into human-readable, properly indented code.",
    whyUse:
      "Minified CSS loads faster and improves your website's PageSpeed score. Beautifying minified CSS is essential when debugging third-party stylesheets or legacy code without source maps.",
  },
  "image-cropper": {
    howItWorks:
      "Upload an image and drag the crop handles to select the area you want to keep. Set exact pixel dimensions or choose a preset aspect ratio (1:1 for Instagram, 16:9 for YouTube, 4:3 for presentations). Download the cropped image instantly.",
    whyUse:
      "Used by social media managers to crop images to platform-specific dimensions, by photographers to remove unwanted backgrounds, and by developers preparing assets for web and mobile apps.",
  },
  "watermark-image": {
    howItWorks:
      "Upload your image and type your watermark text. Customize the font size, color, opacity, and position (corner or centered). The watermark is applied in your browser and the image is ready to download immediately.",
    whyUse:
      "Photographers and content creators watermark images to protect their work from unauthorized use and credit themselves when images are shared online. This free tool does it instantly without Photoshop.",
  },
  "image-color-picker": {
    howItWorks:
      "Upload any image and hover your mouse over it to see the color under your cursor in real time. Click to lock the picked color and copy its HEX, RGB, or HSL value. Works with photos, logos, screenshots, and UI designs.",
    whyUse:
      "Designers use color pickers to extract brand colors from logos, match colors from inspiration images, and maintain visual consistency across design projects. A free browser-based alternative to desktop eyedropper tools.",
  },
  "image-to-base64": {
    howItWorks:
      "Upload any image (JPG, PNG, GIF, WebP, SVG) and the tool converts it to a Base64-encoded data URL string. Copy the string to embed the image directly in HTML (<img src='data:...'>) or CSS (background-image: url('data:...')) without hosting it on a server.",
    whyUse:
      "Base64 images eliminate an HTTP request per image, improving load time for small icons and inline images. Widely used in email templates, offline HTML pages, and React component libraries.",
  },
  "ats-score": {
    howItWorks:
      "Upload your resume (PDF or Word) and paste the job description into the text box. The ATS resume scorer analyzes keyword matches, skills alignment, formatting issues, and missing sections. It gives you a compatibility score out of 100 with specific suggestions to improve your chances.",
    whyUse:
      "Over 98% of Fortune 500 companies use Applicant Tracking Systems (ATS) to filter resumes before a human ever reads them. A low ATS score means your resume gets rejected automatically — even if you're qualified. This free ATS checker helps you optimize your resume for every job application.",
  },
  "qr-code-generator": {
    howItWorks:
      "Type or paste any URL, text, email, phone number, or Wi-Fi credentials. The QR code generates instantly as you type. Download it as a PNG image in your chosen size for printing or digital use.",
    whyUse:
      "QR codes are used on business cards, restaurant menus, product packaging, event posters, and marketing materials to instantly direct people to a website or action. This free QR code generator requires no sign-up and creates high-resolution codes.",
  },
  "pomodoro-timer": {
    howItWorks:
      "The Pomodoro technique splits work into 25-minute focused sessions separated by 5-minute breaks. Click Start to begin a session. After 4 pomodoros, take a 15-minute long break. The timer plays an alert sound when each session ends.",
    whyUse:
      "The Pomodoro technique is one of the most scientifically-backed productivity methods for fighting procrastination, maintaining focus, and preventing burnout. Used by students, writers, programmers, and remote workers worldwide.",
  },
  "countdown-timer": {
    howItWorks:
      "Set your desired countdown duration in hours, minutes, and seconds. Click Start and the timer counts down with a visual progress ring. An alarm fires when the countdown reaches zero, making it impossible to miss.",
    whyUse:
      "Used for cooking, exam timing, workout intervals, meeting time-boxes, and presentation rehearsals. A simple, reliable free online timer that works in any browser without any app download.",
  },
  "random-number": {
    howItWorks:
      "Enter a minimum and maximum value, choose how many numbers to generate, and optionally require unique values. Click Generate and get instant random numbers. Great for generating lottery numbers, random samples, and test data.",
    whyUse:
      "Used for games, giveaway drawings, statistical sampling, classroom activities, and generating test data. The numbers are generated using a cryptographically random algorithm for true unpredictability.",
  },
  "coin-flip": {
    howItWorks:
      "Click Flip Coin to get an animated heads or tails result. Switch to Dice Roller to roll 1 to 6 dice simultaneously. Each roll is independently random with equal probability for every outcome.",
    whyUse:
      "Used for settling decisions, playing board games, running classroom activities, and making fair random choices between two options. A fun, free alternative to a physical coin or dice.",
  },
  "reading-time": {
    howItWorks:
      "Paste your article, blog post, or any text into the box. The reading time estimator instantly calculates how long it would take an average adult reader (200-250 words per minute) to read the content, along with word and character counts.",
    whyUse:
      "Showing estimated reading time on blog posts increases click-through rates and sets reader expectations. Bloggers, content marketers, and newsletter writers use this tool before publishing every piece of content.",
  },
  "character-limit": {
    howItWorks:
      "Type or paste your text and the tool shows your character count against the limits for Twitter/X (280), LinkedIn post (3,000), LinkedIn headline (220), SMS (160), Google meta description (160), and more — all at once with visual progress bars.",
    whyUse:
      "Social media managers, SEO specialists, and copywriters use character limit checkers daily to craft posts that aren't cut off. Writing within platform limits improves engagement and ensures your full message is seen.",
  },
  "invoice-generator": {
    howItWorks:
      "Fill in your business name, client details, line items with quantities and rates, and payment terms. The invoice generator creates a professional PDF invoice in seconds. Download and send it directly — no account needed.",
    whyUse:
      "Freelancers, consultants, and small business owners use this free invoice generator to create professional invoices without paying for accounting software. Works for any currency and any type of service.",
  },
  "typing-speed-test": {
    howItWorks:
      "Choose a difficulty level (Easy, Medium, or Hard) and start typing the displayed passage. Your WPM (words per minute) and accuracy update live as you type. Errors are highlighted in red. Your final score, speed rating, and accuracy are shown at the end.",
    whyUse:
      "Typing speed directly impacts productivity for anyone who works on a computer — developers, writers, data entry professionals, and students. The average typist types at 40 WPM; professionals aim for 80+ WPM. Use this free typing speed test to track your improvement over time.",
  },
  "timezone-converter": {
    howItWorks:
      "Select a source timezone and a target timezone from the dropdown list of major world cities. Enter the time you want to convert and instantly see the equivalent time in the target timezone, including date changes when crossing midnight.",
    whyUse:
      "Remote teams, freelancers working with international clients, and travelers use timezone converters to schedule meetings, set deadlines, and avoid confusion across time zones. One of the most searched free online time zone tools.",
  },
  "aspect-ratio": {
    howItWorks:
      "Enter a width and height and the tool calculates the simplified aspect ratio (e.g. 1920×1080 → 16:9). Or enter a ratio and one dimension to calculate the other. Instantly see all equivalent resolutions for your aspect ratio.",
    whyUse:
      "Video editors, UI designers, and photographers use aspect ratio calculators to ensure images and videos fit correctly on screens, banners, and social media without stretching or cropping.",
  },
  "readability-score": {
    howItWorks:
      "Paste your text and the tool computes the Flesch Reading Ease score and Flesch-Kincaid Grade Level — two of the most widely used readability metrics. It also shows word count, sentence count, syllable count, and average words per sentence.",
    whyUse:
      "Content written at the right reading level gets more engagement and is ranked higher by Google. Bloggers, UX writers, and educators use readability scores to ensure content is accessible to their target audience.",
  },
  "number-base-converter": {
    howItWorks:
      "Enter a number and select its current base (binary, octal, decimal, or hexadecimal). The converter instantly shows the equivalent value in all other number bases simultaneously. Handles both positive integers and large values.",
    whyUse:
      "Computer science students and developers use number base converters when working with binary logic, hexadecimal color codes, memory addresses, and bitwise operations in programming.",
  },
  "epoch-converter": {
    howItWorks:
      "Enter a Unix timestamp (seconds since January 1, 1970) to convert it to a human-readable date and time in your local timezone and UTC. Or enter a date to convert it to a Unix epoch timestamp. Supports both seconds and milliseconds.",
    whyUse:
      "Developers working with APIs, databases, and log files frequently encounter Unix timestamps. This free epoch converter is faster than writing a quick script and works instantly in the browser.",
  },
  "ai-prompt-generator": {
    howItWorks:
      "Select your AI platform (ChatGPT, Claude, Gemini, Midjourney, DALL·E, or Stable Diffusion), enter your topic or scene description, choose tone, format, and length, then click Generate. The tool builds a structured, optimized prompt tailored to each AI model's best practices.",
    whyUse:
      "Writing effective AI prompts is a skill — the right prompt gets dramatically better results from ChatGPT, Midjourney, and other AI tools. This free AI prompt generator helps beginners and experts alike craft precise, high-quality prompts in seconds without prompt engineering expertise.",
  },
  "grammar-checker": {
    howItWorks:
      "Paste or type your text, click Check Grammar, and the tool instantly scans for grammar errors, repeated words, missing punctuation spacing, sentences starting in lowercase, passive voice, weak filler words, and common spelling mistakes. Each issue is flagged with a severity level and a clear explanation.",
    whyUse:
      "Poor grammar hurts your credibility in emails, essays, job applications, and blog posts. This free grammar checker — a Grammarly alternative with no sign-up — helps students, writers, and professionals improve writing quality and clarity before hitting send.",
  },
  "plagiarism-checker": {
    howItWorks:
      "Paste a source text and the text you want to check, then click Check Similarity. The tool highlights every phrase of five or more words copied word-for-word, shows what share of the checked text is copied, and lists sentences that look closely paraphrased. It compares only the two texts you provide — it does not search the internet or academic databases.",
    whyUse:
      "Teachers use it to compare student submissions against source material. Writers use it to ensure paraphrased content is sufficiently original. Everything runs in your browser, so neither text is uploaded. To check a document against the whole web, you'd need a database-backed service such as Turnitin or Copyscape.",
  },
  "tax-regime-calculator": {
    howItWorks:
      "Enter your gross annual income, indicate whether you're salaried, and fill in your Old Regime deductions (80C, HRA, 80D, other). The calculator computes your taxable income and final tax liability under both regimes using FY 2025-26 slabs, including the Budget 2025 update where no tax is levied up to ₹12 lakh under the New Regime.",
    whyUse:
      "Every salaried Indian must choose between the Old and New Tax Regime at the start of each financial year. This free Old vs New Tax Regime calculator shows exactly which regime saves you more money, with a side-by-side breakdown of taxable income, deductions, and final tax payable.",
  },
  "cgpa-calculator": {
    howItWorks:
      "Enter your CGPA, select your scale (10-point or 4-point), then choose the conversion formula your university uses (most Indian universities use × 9.5). The tool multiplies your CGPA by the chosen factor and shows the equivalent percentage along with your class (Distinction, First Class, etc.).",
    whyUse:
      "Many job applications, higher education programs, and government exams ask for percentage rather than CGPA. This free CGPA to percentage calculator supports Anna University's × 9.5 formula and other common Indian university scales, so you always enter the right number.",
  },
  "loan-eligibility": {
    howItWorks:
      "Enter your monthly income, monthly expenses, expected interest rate, and preferred loan tenure. The calculator applies the standard FOIR rule (banks allow EMI up to 50% of net income) and the EMI formula to compute the maximum loan amount you qualify for.",
    whyUse:
      "Knowing your loan eligibility before visiting a bank saves time and prevents surprises. This free home loan and personal loan eligibility calculator gives you an instant estimate based on the same criteria banks use — income, expenses, rate, and tenure.",
  },
  "cover-letter-generator": {
    howItWorks:
      "Enter your name, the role you're applying for, company name, years of experience, key skills, and an optional top achievement. Select your preferred tone (Professional, Enthusiastic, Confident, or Concise) and click Generate. The tool produces a structured, personalised cover letter you can copy and paste instantly.",
    whyUse:
      "A tailored cover letter increases your chances of getting an interview by up to 50%. This free cover letter generator creates a professional, personalised letter in under 60 seconds — no sign-up, no generic templates, and no AI subscription required.",
  },
  "notice-period-calculator": {
    howItWorks:
      "Select your resignation date, choose your notice period (15 days, 1 month, 2 months, 3 months, or custom), and the tool instantly shows your last working day and how many days remain. Optionally enter your monthly salary to compute the notice buyout cost.",
    whyUse:
      "When you resign, two things matter most: when your last day is and how much it costs to leave early. This free notice period calculator answers both instantly — with no sign-up.",
  },
  "freelancer-hub": {
    howItWorks:
      "The Freelancer Hub has two calculators in one place. The Rate Calculator takes your target annual income, billable hours per week, weeks off per year, business expenses, and desired profit margin — then computes the minimum hourly rate you must charge to hit your goal. The Platform Fee Calculator lets you enter a project value and instantly see how much Upwork, Fiverr, Toptal, Freelancer.com, and other platforms deduct in commission, so you know your true take-home before accepting any gig.",
    whyUse:
      "Most freelancers undercharge because they never run the numbers. This free tool helps you set a rate that actually covers your taxes, expenses, and time off — not just your rent. The platform comparison prevents fee surprises: the same project on different platforms can leave very different amounts in your pocket once commissions are deducted.",
  },
  "ai-logo-maker": {
    howItWorks:
      "Enter your brand name and optional tagline, then choose a layout (horizontal, stacked, icon-only, or text-only), an icon shape from 11 options, a font style, and your colours. The tool generates a fully scalable SVG logo in real time — no waiting, no server processing. Apply a preset theme in one click or customise every detail including gradient direction, background style, corner radius, and drop shadow. Download as SVG for infinite scalability or PNG at 3× resolution for social media and print.",
    whyUse:
      "Professional logo design costs thousands of rupees and takes days. This free AI logo maker generates a clean, customisable SVG logo in seconds — directly in your browser, with no account required. SVG logos never pixelate, making them perfect for websites, business cards, and app icons at any size.",
  },
  "ai-ad-copy-generator": {
    howItWorks:
      "Enter your product or service name, describe your target audience, and state the key benefit you offer. Select your advertising platform (Google Ads, Facebook, Instagram, or LinkedIn) and choose a tone (Professional, Casual, Urgent, Inspiring, or Humorous). Click Generate and instantly receive a platform-optimised ad with a headline, body copy, and call-to-action — ready to paste into your ad manager.",
    whyUse:
      "Writing ad copy that converts is hard. Each platform has its own format, character limits, and audience expectations. This free AI ad copy generator handles that complexity for you — producing tailored copy for Google, Facebook, Instagram, and LinkedIn in seconds, so you can test more variations and find what works faster.",
  },
  "ai-hashtag-generator": {
    howItWorks:
      "Type your topic or niche (e.g. fitness, travel photography, startup marketing), select your platform, and choose how many hashtags you need (10, 20, or 30). The generator produces a curated mix of high-volume, mid-tier, and niche-specific hashtags optimised for your chosen platform — ready to copy and paste directly into your post.",
    whyUse:
      "Using the right hashtags can dramatically increase your organic reach on Instagram, Twitter, TikTok, LinkedIn, and YouTube. But researching them manually takes time. This free hashtag generator gives you a ready-to-use set in seconds, mixing broad discovery tags with niche-specific ones for maximum visibility without shadowban risk.",
  },
  "ai-bio-generator": {
    howItWorks:
      "Enter your name (optional), profession or role, and 2–3 key skills or interests. Select the platform you're writing for (Instagram, Twitter/X, LinkedIn, GitHub, or YouTube) and choose a tone (Professional, Witty, Inspiring, Casual, or Bold). The generator produces a platform-appropriate bio in the right length and style — ready to copy and paste.",
    whyUse:
      "Your bio is the first thing people read when they decide whether to follow or connect with you. A generic bio loses potential followers; a platform-optimised one converts them. This free bio generator creates tailored bios for every platform in seconds — no writer's block, no generic templates.",
  },
  "ai-email-subject-generator": {
    howItWorks:
      "Enter your email topic or product name and optionally your target audience. Select the email purpose (Newsletter, Cold Outreach, Sales/Promo, Re-engagement, Product Launch, or Event Invite) and a tone (Urgent, Curious, Professional, Friendly, or Bold). Click Generate and receive 3 subject line options — each can be copied individually with one click.",
    whyUse:
      "Email subject lines determine whether your email gets opened or ignored. A good subject line can double your open rate. This free email subject line generator produces 3 ready-to-test options for any campaign type in seconds — helping you A/B test without spending hours brainstorming.",
  },
};

export const toolDescriptions = { ...base_toolDescriptions, ...newToolDescriptions };
