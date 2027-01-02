import { ARTICLE_BASE, ARTICLE_SITE_URL, PRODUCT_SITE_URL } from '../publication-profile.mjs'
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { chapters, mergedArticles, historicalEditions, meetingPractice } from '../book.mjs'
import { SITE_URL, canonicalUrl } from '../seo-routes.mjs'
import { recommendedReading } from '../recommended-reading.mjs'
import { recentPublishedReleases } from '../open-etf-topic.mjs'
import { createContentLoader, resolveConfig } from 'vitepress'
import { articleStructuredData, breadcrumbStructuredData, landingStructuredData, seoDescription } from '../seo-content.mjs'

const output = resolve('.vitepress/dist')
const sitemap = readFileSync(resolve(output, 'sitemap.xml'), 'utf8')
const listed = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]))

// Hidden default-theme language links are also discoverable by crawlers.
for (const route of ['about', 'public/downloads/agent-handbooks/README',
  'public/downloads/agent-handbooks/CONTENTS',
  ...['zh', 'en'].map(lang => 'public/downloads/ai-coding-quality-panorama/practice-guide.' + lang)]) {
  const html = readFileSync(resolve(output, route + '.html'), 'utf8')
  assert.ok(!html.includes('href="' + ARTICLE_BASE + 'en/' + route + '"'), 'Nonexistent translation: ' + route)
}

// Backlink tests intentionally leave controlled markdown fixtures in test-output.
// They must be excluded from published HTML, discovery metadata, and page/search assets.
const fixtureRoute = new RegExp(ARTICLE_BASE + '(?:en/|public/)?test-output(?:/|#|$)')
assert.ok([...listed].every(url=>!fixtureRoute.test(url)), 'Local test fixture entered the public sitemap')
for (const pre of ['', 'en/', 'public/']) {
  assert.ok(!existsSync(resolve(output,pre+'test-output')), 'No built fixture HTML: '+pre+'test-output')
}
assert.ok(readdirSync(resolve(output,'assets')).every(name=>! /^(?:(?:en|public)_)?test-output_/.test(name)), 'No generated fixture page assets')
const searchChunks = readdirSync(resolve(output,'assets/chunks')).filter(name=>name.startsWith('@localSearchIndex'))
assert.equal(searchChunks.length,2,'Expected both language-specific local search indexes')
for (const name of searchChunks) {
  const text=readFileSync(resolve(output,'assets/chunks',name),'utf8').replace(/\\\//g,'/')
  assert.ok(!fixtureRoute.test(text),'Local test fixture entered the search index: '+name)
}
console.log('Local test fixture exclusion verified across sitemap, HTML/page assets and both search indexes')
const legacy = [...Object.keys(mergedArticles), ...Object.keys(historicalEditions)]
let preserved = 0
const structuredNodes = html => {
  const flatten = data => Array.isArray(data) ? data.flatMap(flatten)
    : data && typeof data === 'object' ? [data, ...(data['@graph'] ? flatten(data['@graph']) : [])] : []
  return [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
    .flatMap(match => flatten(JSON.parse(match[1])))
}
const isType = (data, type) => [data['@type']].flat().includes(type)
const pageSchemas = html => structuredNodes(html).filter(data =>
  ['Article', 'NewsArticle', 'BlogPosting', 'WebPage', 'WebSite', 'CollectionPage'].some(type => isType(data, type)))

// A cached landing page must not present its editorial snapshot as today's release.
const [snapshot] = recentPublishedReleases
for (const route of ['fundlix', 'en/fundlix']) {
  const html = readFileSync(resolve(output, route + '.html'), 'utf8')
  const section = html.match(/<aside\b[^>]*\bid="latest-release"[^>]*>([\s\S]*?)<\/aside>/)?.[1] ?? ''
  assert.match(section, /<a\b[^>]*href="https:\/\/github\.com\/hpoenixf\/fundlix\/releases\/latest"/,
    'Readers and crawlers must see the official current-release link without JavaScript: ' + route)
  if (snapshot) {
    assert.ok(section.includes('href="https://github.com/hpoenixf/fundlix/releases/tag/' + snapshot.tag + '"'), route)
    assert.ok(section.includes('datetime="' + snapshot.publishedAt + '"') && section.includes('>' + snapshot.publishedAt.slice(0, 10) + '</time>'), route)
  }
}

// Bookshelf pages remain indexed. Every book link must resolve from its actual clean
// page URL to an existing PDF, not to the /public/ source tree.
const handbookDir = 'downloads/agent-handbooks/'
const shelfBooks = readdirSync(resolve(output, handbookDir)).filter(name => name.endsWith('.pdf')).sort()
const allLinkedBooks = new Set()
for (const page of ['README', 'CONTENTS']) {
  const route = 'public/' + handbookDir + page
  assert.ok(listed.has(SITE_URL + route), 'Keep the bookshelf entry in the sitemap: ' + route)
  const html = readFileSync(resolve(output, route + '.html'), 'utf8')
  const links = [...html.matchAll(/<a\b[^>]*\bhref="([^"]+\.pdf)"[^>]*>/g)].map(match => new URL(match[1], SITE_URL + route))
  assert.ok(links.length > 0, 'Missing handbook links: ' + route)
  for (const link of links) {
    const name = link.pathname.split('/').pop()
    assert.equal(link.href, new URL(handbookDir + name, SITE_URL).href, 'Wrong PDF route from ' + page)
    assert.ok(shelfBooks.includes(name), 'Linked PDF is not in the built shelf: ' + name)
    allLinkedBooks.add(name)
  }
}
assert.deepEqual([...allLinkedBooks].sort(), shelfBooks, 'Every published handbook must be reachable from the shelf')

for (const route of ['CONTRIBUTING', 'public/downloads/ai-coding-quality-panorama/practice-guide.en', 'public/downloads/ai-coding-quality-panorama/practice-guide.zh', 'README', 'MAINTENANCE', 'en/README', 'en/MAINTENANCE', 'HOME-READING-ROUTES', 'OPEN-MODULE-MAP-MAINTENANCE']) {
  if (!existsSync(route + '.md')) continue
  assert.ok(!listed.has(SITE_URL + route) && !listed.has(SITE_URL + route + '.html'),
    'Contributor documentation must not enter reader sitemap: ' + route)
  const html = readFileSync(resolve(output, route + '.html'), 'utf8')
  assert.match(html, /<meta\b[^>]*name="robots"[^>]*content="noindex,\s*follow"/,
    'Contributor documentation must remain accessible but noindex: ' + route)
  if (route.endsWith('practice-guide.en')) assert.match(html, /<html lang="en"/)
  assert.equal(structuredNodes(html).length, 0, 'No reader schema on contributor documentation: ' + route)
}

for (const language of ['', 'en/']) {
  const route = language + 'architecture'
  const html = readFileSync(resolve(output, route + '.html'), 'utf8')
  const target = canonicalUrl(route + '.md')
  assert.equal((html.match(/<link\b[^>]*rel="canonical"[^>]*>/g) ?? []).length, 1)
  assert.ok(html.includes('href="' + target + '"'))
  assert.match(html, /<meta\b[^>]*name="robots"[^>]*content="noindex,\s*follow"/)
  assert.ok(html.includes('content="0;url=' + target + '"'))
  assert.ok(!listed.has(SITE_URL + route) && !listed.has(SITE_URL + route + '.html'))
  assert.equal(structuredNodes(html).length, 0)
  assert.ok(!/<link\b[^>]*hreflang=/.test(html))
}

for (const slug of legacy) {
  for (const language of ['', 'en/']) {
    const route = language + 'articles/' + slug
    const source = route + '.md'
    if (!existsSync(source)) continue
    const publicUrl = SITE_URL + route
    assert.ok(!listed.has(publicUrl) && !listed.has(publicUrl + '.html'),
      'Legacy URL in sitemap: ' + route)

    const htmlPath = resolve(output, route + '.html')
    assert.ok(existsSync(htmlPath), 'Legacy link must remain accessible: ' + route)
    const html = readFileSync(htmlPath, 'utf8')
    const canonicals = html.match(/<link\b[^>]*\brel="canonical"[^>]*>/g) ?? []
    assert.equal(canonicals.length, 1, 'Expected one canonical link: ' + route)
    assert.ok(canonicals[0].includes('href="' + canonicalUrl(source) + '"'),
      'Wrong canonical destination: ' + route)

    const robots = html.match(/<meta\b[^>]*\bname="robots"[^>]*>/g) ?? []
    assert.equal(robots.length, 1, 'Expected one robots meta tag: ' + route)
    assert.match(robots[0], /content="noindex,\s*follow"/, 'Legacy page should be noindex: ' + route)
    if (route.endsWith('practice-guide.en')) assert.match(html, /<html lang="en"/)
  assert.equal(structuredNodes(html).length, 0, 'No reader schema on historical/compatibility pages: ' + route)
    preserved++
  }
}

for (const chapter of chapters) {
  for (const [slug] of chapter.items) {
    const url = SITE_URL + 'articles/' + slug
    assert.ok(listed.has(url), 'Current Chinese essay missing from sitemap: ' + url)
  }
}
console.log('SEO build verified:', preserved, 'legacy URLs accessible but noindex, current essays listed')


const socialPages = [
  'index.html',
  'en/index.html',
  'glossary.html',
  'en/glossary.html',
  ...chapters.flatMap(chapter => chapter.items.map(([slug]) => 'articles/' + slug + '.html'))
]
const descriptions = new Map()
for (const htmlName of socialPages) {
  const rendered = readFileSync(resolve(output, htmlName), 'utf8')
  const descriptionsFound = rendered.match(/<meta\b[^>]*\bname="description"[^>]*>/g) ?? []
  assert.equal(descriptionsFound.length, 1, 'Exactly one SEO description required: ' + htmlName)
  const descriptionValue = /content="([^"]*)"/.exec(descriptionsFound[0])?.[1]
  assert.ok(descriptionValue && descriptionValue.length > 20, 'Meaningful description required: ' + htmlName)
  const metaUrl = rendered.match(/<meta\b[^>]*\bproperty="og:url"[^>]*>/g) ?? []
  const metaTitle = rendered.match(/<meta\b[^>]*\bproperty="og:title"[^>]*>/g) ?? []
  const twitter = rendered.match(/<meta\b[^>]*\bname="twitter:card"[^>]*>/g) ?? []
  assert.equal(metaUrl.length, 1, 'One OG canonical URL required: ' + htmlName)
  assert.equal(metaTitle.length, 1, 'One OG title required: ' + htmlName)
  assert.equal(twitter.length, 1, 'Twitter summary card missing: ' + htmlName)
  assert.ok(metaUrl[0].includes(ARTICLE_SITE_URL), 'Wrong social canonical: ' + htmlName)
  const previous = descriptions.get(descriptionValue)
  // All current articles need distinct substantive descriptions; duplicates
  // mean the site-level fallback leaked back into the search index.
  assert.ok(!previous, 'Duplicate SEO description: ' + previous + ' and ' + htmlName)
  descriptions.set(descriptionValue, htmlName)
}
for (const filename of ['feed.xml', 'en/feed.xml']) {
  const rss = readFileSync(resolve(output, filename), 'utf8')
  assert.ok(rss.includes('<rss version="2.0">') && rss.includes('<item>'), 'Empty feed: ' + filename)
  assert.ok(rss.includes(ARTICLE_SITE_URL), 'Wrong RSS host: ' + filename)
}
for (const home of ['index.html', 'en/index.html']) {
  const html = readFileSync(resolve(output, home), 'utf8')
  // The former repository name can occur in serialized sidebar data.
  // Require a real link to the current repository in both rendered homepages.
  assert.match(html, /<a\b[^>]*\shref="https:\/\/github\.com\/hpoenixf\/fundlix"[^>]*>/,
    'Runnable source entry must be visible in SSR homepage: ' + home)
  const productUrl = PRODUCT_SITE_URL + (home.startsWith('en/') ? '' : 'zh-CN/')
  const productLinks = [...html.matchAll(/<a\b([^>]+)>([\s\S]*?)<\/a>/g)]
    .filter(([, attributes, label]) =>
      /VPNav(?:Bar|Screen)MenuLink/.test(attributes) && label.replace(/<[^>]*>/g, '').trim() === 'Fundlix')
  assert.ok(productLinks.length > 0, 'Fundlix product link missing from navigation: ' + home)
  for (const [, attributes] of productLinks) {
    assert.ok(attributes.includes('href="' + productUrl + '"'), 'Wrong Fundlix product locale: ' + home)
  }
}
for (const page of [
  'index.html', 'en/index.html',
  'articles/honest-agent-evaluation.html', 'en/articles/honest-agent-evaluation.html'
]) {
  const html = readFileSync(resolve(output, page), 'utf8')
  const links = (html.match(/<link\b[^>]*>/g) ?? []).filter(link =>
    link.includes('rel="alternate"') && link.includes('type="application/rss+xml"'))
  assert.equal(links.length, 1, 'Expected one RSS autodiscovery link: ' + page)
  assert.ok(links[0].includes('href="' + SITE_URL + (page.startsWith('en/') ? 'en/feed.xml' : 'feed.xml') + '"'),
    'Wrong RSS autodiscovery locale: ' + page)
}
console.log('Social / discovery build verified:', descriptions.size, 'unique descriptions, RSS and source links')

const mermaidManifest = JSON.parse(readFileSync(resolve(output, 'generated/mermaid/manifest.json'), 'utf8'))
assert.ok(mermaidManifest.diagramCount > 0 && mermaidManifest.occurrences >= mermaidManifest.diagramCount)
for (const id of Object.keys(mermaidManifest.diagrams)) {
  const filepath = resolve(output, 'generated/mermaid/' + id + '.svg')
  assert.ok(existsSync(filepath), 'Missing build-time Mermaid asset: ' + id)
  const svg = readFileSync(filepath, 'utf8')
  assert.match(svg, /<svg[\s>]/, 'Invalid Mermaid SVG: ' + id)
  assert.ok(!/<script[\s>]/i.test(svg), 'Unsafe executable SVG: ' + id)
}
for (const htmlName of socialPages) {
  const html = readFileSync(resolve(output, htmlName), 'utf8')
  assert.ok(!html.includes('diagram-static-fallback'),
    'Diagram source fallback leaked into built HTML: ' + htmlName)
  const diagramIds = [...html.matchAll(/generated\/mermaid\/([a-f0-9]{24})\.svg/g)]
    .map(m => m[1])
  for (const id of diagramIds) {
    assert.ok(mermaidManifest.diagrams[id], 'SSR references an unknown SVG: ' + htmlName + ':' + id)
  }
}
console.log('Static Mermaid verified:', mermaidManifest.diagramCount,
  'SVG assets for', mermaidManifest.occurrences, 'fences')

// Verify actual rendered heads in the normal postdocs:build pipeline.
const { englishArticleSlugs } = await import('../book.en.mjs')
const { languageAlternates } = await import('../seo-routes.mjs')
let articleSchemas = 0
let authoredSchemas = 0
let illustratedSchemas = 0
// Reuse VitePress's content loader and YAML parser, without rendering body code.
globalThis.VITEPRESS_CONFIG = await resolveConfig(process.cwd())
const landingPaths = ['index', 'catalog', 'recommended', 'principles', 'fundlix', 'panorama']
  .flatMap(page => [page + '.md', 'en/' + page + '.md'])
const landingPages = await createContentLoader(landingPaths).load()
assert.equal(landingPages.length, landingPaths.length)
for (const source of landingPaths) {
  const html = readFileSync(resolve(output, source.replace(/\.md$/, '.html')), 'utf8')
  const english = source.startsWith('en/'), home = /^(?:en\/)?index.md$/.test(source)
  const pageUrl = home ? (english ? '/en/' : '/') : '/' + source.replace(/\.md$/, '')
  const page = landingPages.find(item => item.url === pageUrl)
  assert.ok(page, 'Landing source missing: ' + source)
  const title = page.frontmatter.title
  const description = seoDescription({ title, frontmatter: page.frontmatter, english })
  const data = pageSchemas(html)
  assert.equal(data.length, 1, 'Exactly one landing schema, including graphs/arrays: ' + source)
  assert.deepEqual(data[0], landingStructuredData({ relativePath: source, title, description, canonical: canonicalUrl(source) }))
  assert.equal(data[0]['@type'], home ? 'WebSite' : 'CollectionPage')
  assert.equal(data[0].url, home ? SITE_URL : canonicalUrl(source))
}
for (const route of ['roadmap', 'en/roadmap', 'modules', 'en/modules', 'thinking', 'en/thinking', 'engineering', 'en/engineering', 'application', 'en/application']) {
  const html = readFileSync(resolve(output, route + '.html'), 'utf8')
  assert.equal(structuredNodes(html).length, 0, 'Landing schema must not leak to other routes: ' + route)
}
console.log('Landing semantics verified: 2 bilingual website homes, 8 collection pages; no duplicate or leaked schemas')
const editorialPages = await createContentLoader(['articles/*.md', 'en/articles/*.md']).load()
const editorialFrontmatter = new Map(editorialPages.map(page => [
  page.url.replace(/^\//, '').replace(/\.html$/, ''), page.frontmatter
]))
for (const chapter of chapters) {
  for (const [slug] of chapter.items) {
    for (const locale of ['', 'en/']) {
      if (locale && !englishArticleSlugs.includes(slug)) continue
      const source = locale + 'articles/' + slug + '.md'
      const html = readFileSync(resolve(output, source.replace(/\.md$/, '.html')), 'utf8')
      const allSchemas = pageSchemas(html)
      const schemas = allSchemas.filter(data => isType(data, 'Article'))
      assert.equal(schemas.length, 1, 'Exactly one Article schema: ' + source)
      assert.equal(allSchemas.length, 1, 'No landing or duplicate schema on an article: ' + source)
      assert.equal(schemas[0].url, canonicalUrl(source))
      assert.equal(schemas[0].mainEntityOfPage['@id'], canonicalUrl(source))
      assert.equal(schemas[0].inLanguage, locale ? 'en' : 'zh-CN')
      assert.ok(schemas[0].headline && schemas[0].description)
      const frontmatter = editorialFrontmatter.get(source.replace(/\.md$/, ''))
      assert.ok(frontmatter, 'Content loader missed canonical source: ' + source)
      const expectedMetadata = articleStructuredData({ metadata: frontmatter.articleMetadata })
      for (const key of ['author', 'datePublished', 'dateModified', 'image']) {
        assert.equal(Object.hasOwn(schemas[0], key), Object.hasOwn(expectedMetadata, key),
          'Missing or invented Article ' + key + ': ' + source)
        if (Object.hasOwn(expectedMetadata, key)) {
          assert.deepEqual(schemas[0][key], expectedMetadata[key],
            'Rendered Article ' + key + ' differs from editorial frontmatter: ' + source)
        }
      }
      const breadcrumbs = structuredNodes(html).filter(data => isType(data, 'BreadcrumbList'))
      assert.equal(breadcrumbs.length, 1, 'Exactly one breadcrumb schema: ' + source)
      assert.deepEqual(breadcrumbs[0], breadcrumbStructuredData({ relativePath: source, title: schemas[0].headline }))
      const visibleBreadcrumbs = /<nav\b[^>]*class="article-breadcrumbs"[^>]*>([\s\S]*?)<\/nav>/.exec(html)?.[1]
      assert.ok(visibleBreadcrumbs, 'Visible breadcrumb navigation missing: ' + source)
      for (const item of breadcrumbs[0].itemListElement.slice(0, -1)) {
        assert.ok(visibleBreadcrumbs.includes('href="' + item.item + '"'), 'Visible/schema breadcrumb mismatch: ' + source)
        assert.ok(listed.has(item.item), 'Breadcrumb destination must be a real indexed page: ' + source)
      }
      const visibleByline = /<div\b[^>]*class="article-byline"[^>]*>([\s\S]*?)<\/div>/.exec(html)?.[1] || ''
      assert.equal(Boolean(visibleByline), Boolean(expectedMetadata.author || expectedMetadata.datePublished || expectedMetadata.dateModified),
        'Byline must reflect verified source metadata only: ' + source)
      if (expectedMetadata.author) {
        assert.ok(visibleByline.includes('href="' + expectedMetadata.author.url + '"'))
        assert.ok(visibleByline.includes('rel="author"'))
        assert.ok(visibleByline.includes(locale ? 'Author: ' : '作者：'))
      }
      for (const [field, className] of [['datePublished', 'published'], ['dateModified', 'modified']]) {
        assert.equal(visibleByline.includes('article-byline__' + className), Boolean(expectedMetadata[field]),
          'Visible date presence must match JSON-LD: ' + source + ':' + field)
        if (expectedMetadata[field]) assert.ok(visibleByline.includes('datetime="' + expectedMetadata[field] + '">' + expectedMetadata[field] + '</time>'))
      }
      if (expectedMetadata.author) authoredSchemas++
      if (expectedMetadata.image) illustratedSchemas++
      for (const [, attrs] of languageAlternates(source, existsSync)) {
        const alternates = html.match(/<link\b[^>]*rel="alternate"[^>]*>/g) ?? []
        assert.equal(alternates.filter(tag => tag.includes('hreflang="' + attrs.hreflang + '"') && tag.includes('href="' + attrs.href + '"')).length, 1, 'Reciprocal alternate: ' + source)
      }
      articleSchemas++
    }
  }
}
console.log('Article discovery verified:', articleSchemas, 'canonical schemas and accepted translations')
console.log('Article provenance verified:', authoredSchemas, 'explicit authors,', illustratedSchemas,
  'explicit article images; dates and absent fields match source frontmatter')


// Panorama tag pages and article badges must be real, crawlable built pages.
const panoramaIds = [
  'agent-engineering-overview',
  'agent-architecture-uncertainty-and-complexity',
  'agent-uncertainty',
  'what-engineers-add-to-capable-models',
  'agent-theory-overview',
  'agent-information-theory',
  'agent-decision-theory',
  'agent-control-theory',
  'agent-software-design',
  'agent-architecture-principles',
  'runtime-model-protocol-boundary-agent-article-v2',
  'agent-tool-choice-and-control',
  'agent-memory-and-control-order',
  'agent-context-governance-principles',
  '019-agent-answer-publication',
  'agent-model-runtime-mcp-skill-boundaries',
  'agent-veto-authority-and-run-termination',
  'agent-independent-evolution-panorama',
  'code-cheaper-systems-harder-to-evolve',
  'agent-six-by-six-engineering-panorama',
  'agent-capability-overview',
  'agent-evaluation-and-evolution',
  '032-ai-development-from-bug-loop-to-task-convergence',
  'local-improvement-is-not-system-progress',
  'agent-tool-lifecycle-and-model-input',
  '011-model-understands-code-authorizes',
  'agent-runtime-constraint-governance-v2',
  'agent-checkpoint-ownership-and-recovery',
  'agent-asynchronous-research-time-bound-delivery',
  '017-prompt-to-answer-six-layer-panorama-v3',
  'financial-agent-system-panorama',
  'agent-knowledge-retrieval-end-to-end'
]
for (const prefix of ['', 'en/']) {
  const route = prefix + 'panorama'
  const url = SITE_URL + route
  assert.ok(listed.has(url), 'Panorama tag page must appear in sitemap: ' + url)
  const htmlPath = resolve(output, route + '.html')
  assert.ok(existsSync(htmlPath), 'Panorama page missing from build: ' + htmlPath)
  const html = readFileSync(htmlPath, 'utf8')
  assert.match(html, /panorama-series-card/, 'Panorama landing cards missing from SSR: ' + route)
  assert.match(html, /Panorama Series|全景系列/, 'Panorama heading missing: ' + route)
  const canonical = html.match(/<link\b[^>]*\brel="canonical"[^>]*>/g) || []
  assert.equal(canonical.length, 1, 'Panorama page requires one canonical: ' + route)
  assert.ok(canonical[0].includes('href="' + url + '"'), 'Panorama canonical mismatch: ' + route)
  assert.ok(html.includes('hreflang="en"') && html.includes('hreflang="zh-CN"'),
    'Panorama localization alternates missing: ' + route)
  assert.ok(html.includes('CollectionPage'), 'Panorama page must declare collection semantics: ' + route)
  const labPage = readFileSync(resolve(output, prefix + 'articles/agent-memory-and-control-order.html'), 'utf8')
  for (const file of ['labs/control-memory/run.py', 'labs/control-memory/results.json']) {
    assert.ok(labPage.includes('href="' + ARTICLE_BASE + file + '"'), 'Lab download missing: ' + prefix + file)
    assert.deepEqual(readFileSync(resolve(output, file)), readFileSync(resolve('public', file)), file)
  }
  for (const slug of panoramaIds) {
    assert.ok(html.includes('articles/' + slug), 'Panorama card missing canonical essay: ' + route + ':' + slug)
    const article = readFileSync(resolve(output, prefix + 'articles/' + slug + '.html'), 'utf8')
    assert.ok(article.includes('article-topic-tags') && article.includes('panorama'),
      'Tagged article should link back to its topic: ' + prefix + slug)
  }
}
console.log('Panorama tag: bilingual pages, canonical/hreflang/SSR cards and article badges verified.')

// Check every indexed URL, not just a hand-picked bilingual sample. Both hreflang
// delivery mechanisms must exactly match the accepted, existing source editions.
const attributes = tag => Object.fromEntries([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map(([, key, value]) => [key, value]))
let bilingualPages = 0, unpairedPages = 0
for (const [, entry] of sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
  const url = /<loc>([^<]+)<\/loc>/.exec(entry)?.[1]
  let route = url.slice(SITE_URL.length)
  if (!route || route === 'en/') route += 'index'
  const source = route + '.md'
  const html = readFileSync(resolve(output, route + '.html'), 'utf8')
  const expected = Object.fromEntries(languageAlternates(source, existsSync).map(([, attrs]) => [attrs.hreflang, attrs.href]))
  const actual = Object.fromEntries([...html.matchAll(/<link\b[^>]*hreflang=[^>]*>/g)].map(([tag]) => attributes(tag)).map(attrs => [attrs.hreflang, attrs.href]))
  const sitemapLinks = Object.fromEntries([...entry.matchAll(/<xhtml:link\b[^>]*>/g)].map(([tag]) => attributes(tag)).map(attrs => [attrs.hreflang, attrs.href]))
  assert.deepEqual(actual, expected, 'Page alternates must match accepted translations: ' + source)
  assert.deepEqual(sitemapLinks, expected, 'Sitemap and HTML hreflang must agree: ' + source)
  for (const destination of Object.values(expected)) assert.ok(listed.has(destination), 'Alternate destination must exist in the canonical sitemap: ' + source)
  if (Object.keys(expected).length) bilingualPages++
  else unpairedPages++
}
console.log('All-page language consistency verified:', bilingualPages, 'paired pages;', unpairedPages, 'genuinely unpaired pages without invented translations')

for (const prefix of ['', 'en/']) {
  const route = prefix + 'getting-started'
  const html = readFileSync(resolve(output, route + '.html'), 'utf8')
  const slugs = [...html.matchAll(/data-exercise="([^"]+)"/g)].map(match => match[1])
  assert.deepEqual(slugs, ['agent-in-15-minutes', 'prompt-context-rag-memory', 'agent-ten-modules', 'tools-function-calling-mcp-skill', 'conversation-context-memory-checkpoints', 'agent-task-session-run-worker-schedule', 'open-etf-agent-v010-system-design', 'open-etf-agent-research-project-workshop'], 'Exercise order: ' + route)
  for (const slug of slugs) assert.ok(html.includes('href="' + ARTICLE_BASE + prefix + 'articles/' + slug + '"'), 'Missing localized lesson: ' + slug)
  const other = prefix ? 'getting-started' : 'en/getting-started'
  assert.ok(html.includes('href="' + ARTICLE_BASE + other + '"'), 'Missing language switch: ' + route)
  for (const cmd of ['--case T1', '--case retrieve-reread', '--case skill-mcp', '--case compact-and-reread', 'src/specialist-cli.mjs run', 'src/research-cli.mjs run inspect']) assert.ok(html.includes(cmd), 'Missing runnable command: ' + route)
}

// Each map section has one case, with a complete localized path even without JavaScript.
for (const prefix of ['', 'en/']) {
  const read = route => readFileSync(resolve(output, prefix + route + '.html'), 'utf8')
  const routes = meetingPractice.map(([slug]) => 'articles/' + slug)
  const href = route => ARTICLE_BASE + prefix + route
  for (const route of ['panorama', 'articles/agent-engineering-overview']) {
    const atlas = read(route).match(/<nav class="engineering-atlas"[^>]*>([\s\S]*?)<\/nav>/)?.[1]
    assert.ok(atlas, prefix + route)
    const groups = [...atlas.matchAll(/<details\b[\s\S]*?<\/details>/g)]
    assert.equal(groups.length, routes.length)
    groups.forEach(([group], i) => {
      const links = [...group.matchAll(/<li class="atlas-practice"[^>]*>\s*<a href="([^"]+)"/g)]
      assert.deepEqual(links.map(m => m[1]), [href(routes[i])], prefix + route)
    })
  }
  for (const [i, route] of ['principles', ...routes].entries()) {
    const html = read(route)
    if (i > 0) assert.ok(!html.match(/<main\b[\s\S]*?<\/main>/)?.[0].includes('**'), 'Unparsed emphasis: ' + route)
    const nav = html.match(/<nav id="practice"[^>]*>([\s\S]*?)<\/nav>/)?.[1]
    assert.ok(nav, prefix + route)
    assert.equal(nav.match(/<a class="meeting-next" href="([^"]+)"/)?.[1], href(routes[i] ?? 'principles'))
    assert.equal(nav.match(/<a class="sheet" href="([^"]+)"/)?.[1], ARTICLE_BASE + 'visuals/' + prefix + 'agent-meeting-brief/review.html')
    const links = [...nav.matchAll(/<li\b[^>]*><a href="([^"]+)"/g)].map(m => m[1])
    assert.deepEqual(links, routes.filter(r => r !== route).map(href), prefix + route)
  }
}

// Curated routes remain bilingual, indexable and SSR-readable without JavaScript.
for (const prefix of ['', 'en/']) {
  const route = prefix + 'recommended';
  assert.ok(listed.has(SITE_URL + route), 'Recommended page missing from sitemap: ' + route);
  const html = readFileSync(resolve(output, route + '.html'), 'utf8');
  assert.ok(html.includes('hreflang="zh-CN"') && html.includes('hreflang="en"'), route);
  const links = [...html.matchAll(/<a\b[^>]*class="recommended-card"[^>]*href="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(links, recommendedReading(prefix ? 'en' : 'zh').flatMap(g => g.articles).map(a => ARTICLE_BASE.slice(0,-1) + a.href));
}

for (const pre of ['', 'en/']) {
 const old=pre+'open-etf-agent', current=pre+'fundlix'
 const before=readFileSync(resolve(output,old+'.html'),'utf8'), after=readFileSync(resolve(output,current+'.html'),'utf8')
 assert.ok(!listed.has(SITE_URL+old) && listed.has(SITE_URL+current))
 assert.match(before,/<meta\b[^>]*name="robots"[^>]*content="noindex,\s*follow"/)
 assert.ok(before.includes('rel="canonical" href="'+SITE_URL+current+'"'))
 assert.ok(!/<link\b[^>]*hreflang=/.test(before))
 assert.equal(structuredNodes(before).length,0)
 assert.ok(after.includes('rel="canonical" href="'+SITE_URL+current+'"'))
 assert.ok(after.includes('hreflang="en"')&&after.includes('hreflang="zh-CN"'))
 for(const id of ['module-map','reading','versions','quickstart','coverage-reading','latest-release']){
  assert.equal(before.split('id="'+id+'"').length-1,1)
  assert.ok(after.includes('id="'+id+'"'))
 }
}
