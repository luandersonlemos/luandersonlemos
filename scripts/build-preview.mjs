import { readFile, writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { marked } from "marked";

const rootUrl = new URL("../", import.meta.url);
const readmeUrl = new URL("README.md", rootUrl);
const cssUrl = new URL(
  "node_modules/github-markdown-css/github-markdown.css",
  rootUrl,
);
const distDir = new URL("dist/", rootUrl);
const outUrl = new URL("index.html", distDir);

function renderPage(bodyHtml, css) {
  return `<!doctype html>
<html lang="pt-br">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>README preview · luandersonlemos</title>
    <style>
${css}
      body {
        box-sizing: border-box;
        min-width: 200px;
        max-width: 980px;
        margin: 0 auto;
        padding: 45px;
        background-color: #ffffff;
      }
      @media (max-width: 767px) {
        body { padding: 15px; }
      }
    </style>
  </head>
  <body class="markdown-body">
${bodyHtml}
  </body>
</html>
`;
}

export async function build() {
  const [markdown, css] = await Promise.all([
    readFile(readmeUrl, "utf8"),
    readFile(cssUrl, "utf8"),
  ]);
  const bodyHtml = marked.parse(markdown, { gfm: true, breaks: false });
  await mkdir(distDir, { recursive: true });
  await writeFile(outUrl, renderPage(bodyHtml, css), "utf8");
  return fileURLToPath(outUrl);
}

const isDirectRun =
  process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];

if (isDirectRun) {
  build()
    .then((out) => console.log(`Built preview: ${out}`))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
