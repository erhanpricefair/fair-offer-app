// After the normal build, write a full HTML file for each page so search engines can read it.
import { build } from "esbuild";
import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const tmp = resolve("build/ssr.cjs");
await build({
  stdin: { contents: `import { renderToString } from "react-dom/server"; import { createElement } from "react"; import App from "./src/App"; export { PAGES, SITE } from "./src/pages"; export const render = (path) => renderToString(createElement(App, { path }));`, resolveDir: process.cwd(), loader: "js" },
  bundle: true, platform: "node", format: "cjs", jsx: "automatic", loader: { ".css": "empty" }, outfile: tmp, define: { "process.env.NODE_ENV": '"production"' },
});
const { render, PAGES, SITE } = (await import(pathToFileURL(tmp))).default;
const shell = readFileSync("build/index.html", "utf8");
for (const [path, p] of Object.entries(PAGES)) {
  const html = shell
    .replace(/<title>.*?<\/title>/, () => `<title>${p.title}</title><link rel="canonical" href="${SITE}${path}"/>`)
    .replace(/(<meta name="description" content=")[^"]*/, (_, a) => a + p.description)
    .replace('<div id="root"></div>', () => `<div id="root">${render(path)}</div>`);
  if (!html.includes("<h1")) throw new Error(`No content rendered for ${path}`);
  mkdirSync(`build${path}`, { recursive: true });
  writeFileSync(`build${path === "/" ? "" : path}/index.html`, html);
}
writeFileSync("build/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${Object.keys(PAGES).map((p) => `<url><loc>${SITE}${p}</loc></url>`).join("")}</urlset>`);
writeFileSync("build/robots.txt", `User-agent: *\nAllow: /\nDisallow: /pack/\nSitemap: ${SITE}/sitemap.xml\n`);
rmSync(tmp);
