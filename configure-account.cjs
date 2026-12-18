// Only publishable keys belong in the static site.
const fs = require("node:fs");
const { SUPABASE_URL: url, SUPABASE_PUBLISHABLE_KEY: key } = process.env;
if (!url && !key) process.exit(0);
if (!/^sb_publishable_[\w-]+$/.test(key) ||
    !/^https:\/\/[\w.-]+(:\d+)?$|^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(url))
  throw Error("Set SUPABASE_URL and a browser-safe sb_publishable_ key");
fs.copyFileSync("node_modules/@supabase/supabase-js/LICENSE", "dist/supabase-LICENSE.txt");
const html = fs.readFileSync("dist/index.html", "utf8");
fs.copyFileSync("node_modules/@supabase/supabase-js/dist/umd/supabase.js", "dist/supabase.js");
fs.writeFileSync("dist/index.html", html.replace("<!-- account client -->",
  `<script src="supabase.js" id="account-client" data-url="${url}" data-key="${key}"></script>`));
