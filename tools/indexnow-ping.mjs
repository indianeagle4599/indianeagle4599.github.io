// Usage: node tools/indexnow-ping.mjs
const host = "hiteshgoyal.me";
const key = "cf9e907011cdc26d625018766077fa2e";

const locs = async (url) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return [...(await res.text()).matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map((m) => m[1]);
};

const sitemaps = await locs(`https://${host}/sitemap.xml`);
const urlList = [...new Set((await Promise.all(sitemaps.map(locs))).flat())];
const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host, key, keyLocation: `https://${host}/${key}.txt`, urlList }),
});
console.log(`IndexNow: HTTP ${res.status}, ${urlList.length} URLs`);
if (!res.ok) {
  console.error(await res.text());
  process.exitCode = 1;
}
