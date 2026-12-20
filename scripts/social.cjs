const fs = require("node:fs");
const read = name => fs.readFileSync(name + ".js", "utf8");
const data = ["lessons","advanced","components","devkit","bench-basics","bench-devices","hardware-guides"] ;
const { lessons, chapters, hardware } = Function(
  "const sources={};\n" + data.map(read).join("\n") +
  ";return {lessons,chapters,hardware:[devkit,...parts,...benchBasics,...benchDevices,...hardwareGuides]}",
)();

const pages = [
  { path: "/", key: "pin-one", title: "Pin One · Electronics & hardware",
    description: "Explore electronics with interactive lessons, circuit diagrams and 3D hardware models." },
  ...lessons.map((lesson, i) => ({
    path: "/learn/" + lesson.id + "/", hash: "#" + lesson.id,
    key: "lesson-" + lesson.id, title: lesson.title, chapter: chapters[Math.floor(i/5)],
    description: require("./questions.json")[lesson.id],
  })),
  ...hardware.map(part => ({
    path: "/hardware/" + part.id + "/", hash: part.id === "devkit" ? "#devkit" : "#parts/" + part.id,
    key: "hardware-" + part.id, title: part.title, id: part.id,
    description: part.summary || part.definition || "Explore the ESP32-DevKitC V4 in 3D, trace its pins and try a circuit.",
  })),
];
module.exports = {pages, data};

function metadata(page, origin) {
  const title = page.title + (page.hash ? " · Pin One" : "");
  const url = origin + page.path;
  const image = origin + "/files/social/" + page.key + ".png";
  const alt = page.id ? page.title + " · 3D illustration" :
    page.hash ? page.title + " · " + page.description : "Learn electronics with Pin One";
  const escape = value => value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
  const tags = {
    description: page.description,
    "og:type": page.hash ? "article" : "website",
    "og:site_name": "Pin One",
    "og:url": url,
    "og:title": title,
    "og:description": page.description,
    "og:image": image,
    "og:image:type": "image/png",
    "og:image:width": "1200",
    "og:image:height": "630",
    "og:image:alt": alt,
    "twitter:card": "summary_large_image",
    "twitter:title": title,
    "twitter:description": page.description,
    "twitter:image": image,
    "twitter:image:alt": alt,
  };
  return [
    '<base href="/">',
    `<title>${escape(title)}</title>`,
    `<link rel="canonical" href="${url}">`,
    ...Object.entries(tags).map(([key, value]) =>
      `<meta ${key.startsWith("og:") ? "property" : "name"}="${key}" content="${escape(value)}">`),
  ].join("\n  ");
}
module.exports.metadata = metadata;

if (require.main === module) {
  const origin = new URL(process.env.DEPLOY_PRIME_URL || process.env.URL || "https://pinone.netlify.app").origin;
  const template = fs.readFileSync("dist/index.html","utf8");
  const routes = Object.fromEntries(pages.filter(p => p.hash).map(p => [p.hash,p.path]));
  const router = fs.readFileSync("scripts/routes.js","utf8");
  for (const page of pages) {
    const dir = "dist" + page.path;
    fs.mkdirSync(dir,{recursive:true});
    const html = template.replace(/<title>.*<\/title>\s*<meta name="description"[^>]+>/,
      () => metadata(page,origin) + "\n  <script>\n" + router + "\ninstallRoutes(" +
        JSON.stringify(routes) + "," + JSON.stringify(page.hash || "") + ");\n  </script>");
    if (html === template) throw Error("Missing social metadata insertion point");
    fs.writeFileSync(dir+"index.html",html);
  }
}
