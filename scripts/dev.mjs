import { createServer } from "node:http";
import { readFile, watch } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { build } from "./build-preview.mjs";

const rootUrl = new URL("../", import.meta.url);
const readmeUrl = new URL("README.md", rootUrl);
const indexUrl = new URL("dist/index.html", rootUrl);

const HOST = process.env.HOST ?? "0.0.0.0";
const PORT = Number(process.env.PORT ?? 3000);

async function rebuild(reason) {
  try {
    await build();
    console.log(`[dev] rebuilt preview (${reason})`);
  } catch (err) {
    console.error(`[dev] build failed (${reason}):`, err.message);
  }
}

await rebuild("startup");

const server = createServer(async (req, res) => {
  try {
    const html = await readFile(indexUrl);
    res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    res.end(html);
  } catch (err) {
    res.writeHead(500, { "content-type": "text/plain" });
    res.end(`Preview not built yet: ${err.message}`);
  }
});

server.listen(PORT, HOST, () => {
  console.log(`[dev] serving README preview at http://${HOST}:${PORT}`);
});

(async () => {
  try {
    const watcher = watch(fileURLToPath(readmeUrl));
    for await (const _ of watcher) {
      await rebuild("README.md changed");
    }
  } catch (err) {
    console.error("[dev] watcher stopped:", err.message);
  }
})();
