import assert from "node:assert/strict"
import { readFile, readdir, stat } from "node:fs/promises"
import { resolve, join } from "node:path"

const root = resolve("out")
const base = "/askanooptejthotapalli"
const files = await readdir(root, { recursive: true })
const pages = files.filter((file) => file.endsWith(".html"))
for (const page of ["index.html", "about/index.html", "ask/index.html", "career/index.html", "library/index.html", "interview/index.html", "open-source/index.html"]) {
  assert(pages.includes(page), `Missing section page: ${page}`)
}
assert(!files.some((file) => file.startsWith("api/")), "No server API should ship to Pages")
await stat(join(root, ".nojekyll"))
let checked = 0
for (const page of pages) {
  const html = await readFile(join(root, page), "utf8")
  assert(!/X-Agent-Key|signing-key|api-key\.txt|\/api\/ask/.test(html), `Private backend information in ${page}`)
  for (const [, value] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (!value.startsWith("/")) continue
    const path = new URL(value.replaceAll("&amp;", "&"), "https://anooptejt.github.io").pathname
    assert(path.startsWith(`${base}/`), `Unprefixed link or asset in ${page}: ${value}`)
    let file = join(root, decodeURIComponent(path.slice(base.length)))
    const info = await stat(file).catch(() => null)
    assert(info, `Missing link or asset in ${page}: ${value}`)
    if (info.isDirectory()) file = join(file, "index.html")
    await stat(file)
    checked++
  }
}
console.log(`Verified ${pages.length} HTML pages and ${checked} local link/asset references under ${base}/.`)

// The original Library essay must be discoverable, complete, and not misattributed to Medium.
const essaySlug = "working-from-home-but-am-i-really-present"
const essayPath = `${base}/library/${essaySlug}/`
const essay = await readFile(join(root, "library", essaySlug, "index.html"), "utf8")
const home = await readFile(join(root, "index.html"), "utf8")
const library = await readFile(join(root, "library/index.html"), "utf8")
assert(home.includes(`href="${essayPath}"`), "Homepage feature is missing")
assert(library.includes(`href="${essayPath}"`), "Library listing is missing")
assert(essay.includes("Our son is eleven, and our daughter is eight."), "Family context is missing")
assert(essay.includes("panic attacks"), "Approved personal account is missing")
assert(!essay.includes("Originally published on"), "Original essay must not claim Medium publication")
assert(essay.includes('name="twitter:card" content="summary_large_image"'), "Sharing metadata is missing")
assert(essay.includes("AI-generated illustration."), "Hero disclosure is missing")
for (const slug of ["what-did-the-screen-replace", "the-phone-is-not-just-taking-our-time-it-is-taking-our-presence"]) {
  assert(essay.includes(`href="${base}/library/${slug}/"`), `Missing related article: ${slug}`)
}
const imported = await readFile(join(root, "library/what-did-the-screen-replace/index.html"), "utf8")
assert(imported.includes("Originally published on"), "Existing Medium attribution must be preserved")
console.log("Verified original essay, homepage feature, Library listing, hero disclosure, sharing metadata, and related reading.")
