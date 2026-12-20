import { createServer } from "node:http";
import { generate, handle } from "./reading.mjs";

export async function save(report, authorization, send = fetch) {
  const headers = {"Content-Type":"application/json"};
  if (authorization) headers.Authorization = authorization;
  const response = await send("http://rest:3000/rpc/report_unclear", {
    method:"POST", headers, body:JSON.stringify(report), signal:AbortSignal.timeout(10000),
  });
  if (!response.ok) throw Error("Report rejected");
}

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
      const result = await handle(request, report => store(report, req.headers.authorization), explain);
      res.writeHead(result.status, {"Content-Type":"application/json", "Cache-Control":"no-store"});
      res.end(await result.text());
    } catch {
      res.writeHead(500).end();
    }
  });
}

if (import.meta.main) readingServer().listen(8080, "0.0.0.0");
