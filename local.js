import { createServer } from "node:http";
import { readFile } from "node:fs/promises";

const assets = new Map([
  ["/", "text/html"],
  ["/style.css", "text/css"],
  ["/client.js", "text/javascript"],
  ["/sample.svg", "image/svg+xml"],
  ["/leap.png", "image/png"],
]);
export class Problem extends Error {}

export function server(action) {
  return createServer(async (req, res) => {
    const host = "127.0.0.1:" + req.socket.localPort;
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'self'; img-src 'self' https: blob:; media-src 'self' https:; frame-ancestors 'none'; form-action 'none'; base-uri 'none'",
    );
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
    res.setHeader("Content-Type", "application/json");
    try {
      if (req.headers.host !== host) throw new Problem("Use http://" + host);
      if (req.method === "GET" && assets.has(req.url)) {
        const data = await readFile(
          new URL(
            req.url === "/" ? "index.html" : "." + req.url,
            import.meta.url,
          ),
        );
        res.writeHead(200, {
          "Content-Type": assets.get(req.url) + "; charset=utf-8",
        });
        return res.end(data);
      }
      if (
        req.method !== "POST" ||
        req.headers.origin !== "http://" + host ||
        req.headers["content-type"] !== "application/json"
      ) {
        res.writeHead(403);
        return res.end("{}");
      }
      let size = 0;
      const chunks = [];
      for await (const chunk of req) {
        size += chunk.length;
        if (size > 5_400_000) throw new Problem("File or message too large.");
        chunks.push(chunk);
      }
      const data = JSON.parse(Buffer.concat(chunks).toString());
      res.end(JSON.stringify(await action(req.url, data)));
    } catch (error) {
      const known = error instanceof Problem;
      res.writeHead(known ? 400 : 502);
      res.end(
        JSON.stringify({
          rejected: known && error.rejected === true,
          beforeSubmission: known && error.beforeSubmission === true,
          error: known
            ? error.message
            : "No response. Check your connection and try again.",
        }),
      );
    }
  });
}

export function check(response) {
  if (!response.ok)
    throw new Problem(
      {
        400: "Check the model inputs and try again.",
        401: "Check the API key on the server.",
        402: "Check your Leap credit and plan.",
        403: "Check the permissions on your Leap key.",
        429: "Too many requests. Wait a minute and try again.",
      }[response.status] ?? "Leap could not complete the request. Try again.",
    );
}
