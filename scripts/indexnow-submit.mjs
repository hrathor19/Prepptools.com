// Submits every URL in the live sitemap to IndexNow (Bing, Yandex and others).
// Run once after the key file is deployed:  node scripts/indexnow-submit.mjs
// Day-to-day changes are submitted automatically by the admin panel.
const KEY = "13c0a110f2c64fbd99af73567f1c5874";
const HOST = "www.prepptools.com";
const BASE = `https://${HOST}`;

const keyRes = await fetch(`${BASE}/${KEY}.txt`);
const keyText = keyRes.ok ? (await keyRes.text()).trim() : "";
if (keyText !== KEY) {
  console.error(`Key file not live yet at ${BASE}/${KEY}.txt (status ${keyRes.status}). Deploy first.`);
  process.exit(1);
}

const xml = await (await fetch(`${BASE}/sitemap.xml`)).text();
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
console.log(`Submitting ${urlList.length} URLs from the sitemap…`);

const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `${BASE}/${KEY}.txt`, urlList }),
});
const meaning = { 200: "accepted", 202: "accepted (key verification pending)", 400: "bad request", 403: "key not valid for this host", 422: "URLs don't match the host", 429: "too many requests — try later" };
console.log(`IndexNow: ${res.status} ${meaning[res.status] ?? ""}`);
process.exit(res.ok ? 0 : 1);
