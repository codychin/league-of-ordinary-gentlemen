// Inspect rendered document text, excluding inert Next.js flight data and templates.
export function documentText(html) {
  return html.replace(/<!--[^]*?-->/g, '')
    .replace(/<(script|style|template)\b[^>]*>[^]*?<\/\1\s*>/gi, '')
    .replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
}
export function validatePublicPage(status, html, {article = false, expectedTitle} = {}) {
  if (status !== 200) throw Error('HTTP ' + status);
  const text = documentText(html);
  if (/Story not found\.|Sorry, not found|404: This page|This deployment is protected|Authentication Required/i.test(text)) throw Error('Missing-page or protected content');
  if (!text.includes('The Brief')) throw Error('Expected publication marker missing');
  if (article && !/<h1\b[^>]*>[^]*?<\/h1\s*>/i.test(html)) throw Error('Article headline missing');
  if (expectedTitle && !text.includes(expectedTitle)) throw Error('Expected article title missing');
}

export function validateFantasyCoverage(html) {
  const rendered = html.replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|template)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '');
  if (!/<h2\b[^>]*\sid\s*=\s*["']coverage-title["'][^>]*>\s*[^<\s]/i.test(rendered))
    throw Error('Fantasy coverage heading missing');
  const clips = new Map();
  for (const match of rendered.matchAll(/<video\b[^>]*>/gi)) {
    const attributes = new Map([...match[0].slice(6,-1).matchAll(/([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)]
      .map(([,key,double,single,bare]) => [key.toLowerCase(), double ?? single ?? bare ?? '']));
    const label = /^(Matchup preview|Matchup recap):\s*\S/.exec(attributes.get('aria-label') ?? '')?.[1];
    const src = attributes.get('src') ?? '';
    if (label && attributes.has('playsinline') && /^\/reels\/[a-z0-9-]+\.mp4$/i.test(src)) clips.set(label, src);
  }
  if (clips.size !== 2 || new Set(clips.values()).size !== 2) throw Error('Fantasy preview and recap clips missing or duplicated');
}
