import { createServer } from "node:http";
import { appendFile } from "node:fs/promises";
import { generate, handle } from "./reading.mjs";

const save = report => appendFile("/home/node/reports.jsonl", JSON.stringify(report) + "\n", {mode: 0o600});

export function readingServer(store = save, explain = generate) {
  return createServer(async (req, res) => {
    try {
      if (req.url !== "/api/reading") return res.writeHead(404).end();
      if (req.method !== "POST") return res.writeHead(405).end();
      const chunks = [];
      let size = 0;
      for await (const chunk of req) {
        size += chunk.length;
        if (size > 16000) return res.writeHead(413).end();
        chunks.push(chunk);
      }
      const request = new Request("http://reading/api/reading", {
        method: "POST",
        headers: {"Content-Type": req.headers["content-type"] || ""},
        body: Buffer.concat(chunks),
      });
      const result = await handle(request, store, explain);
      res.writeHead(result.status, {"Content-Type":"application/json", "Cache-Control":"no-store"});
      res.end(await result.text());
    } catch {
      res.writeHead(500).end();
    }
  });
}

if (import.meta.main) readingServer().listen(8080, "0.0.0.0");
