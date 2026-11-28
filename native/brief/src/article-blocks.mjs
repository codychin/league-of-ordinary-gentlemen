import { parseDocument } from "htmlparser2";
export function safeLink(value) {
  try {
    const u = new URL(value);
    return ["https:", "http:"].includes(u.protocol) &&
      !u.username &&
      !u.password
      ? u.href
      : null;
  } catch {
    return null;
  }
}
export function richNodes(html) {
  const convert = (n) => {
    if (n.type === "text") return { text: n.data };
    if (
      n.type !== "tag" ||
      !["a", "em", "strong", "small", "span", "br", "b", "i"].includes(n.name)
    )
      throw Error("Unsupported reader HTML");
    if (
      Object.keys(n.attribs || {}).some(
        (k) => !["href", "target", "rel", "class"].includes(k),
      )
    )
      throw Error("Unsupported reader HTML attribute");
    if (n.name === "br") return { text: "\n" };
    const node = { kind: n.name, children: (n.children || []).map(convert) };
    if (n.name === "a") {
      node.url = safeLink(n.attribs.href);
      if (!node.url) throw Error("Unsupported reader link");
    }
    return node;
  };
  return parseDocument(html, { decodeEntities: true }).children.map(convert);
}
export function blocks(body) {
  return body.flatMap((item, index) => {
    const id = `block-${index}`;
    if (typeof item === "string") return { id, type: "paragraph", text: item };
    if (item.type === "signatures")
      return item.signatures.map((signature, signatureIndex) => ({
        id: `${id}-signature-${signatureIndex}`,
        type: "image",
        src: signature.src,
        alt: signature.name,
        caption: "",
        credit: null,
        aspectRatio: signature.width && signature.height ? signature.width / signature.height : 3,
        objectPosition: "left center",
      }));
    if (item.type === "rich") {
      if (/^<span class="maudeBlitzLead">[^<>]+<\/span>$/.test(item.html))
        return {
          id,
          type: "statistic",
          text: item.html.replace(/<[^>]*>/g, ""),
        };
      return { id, type: "rich", nodes: richNodes(item.html) };
    }
    // Native readers already support rich links; keep web-only players tappable
    // without adding a new block to the installed app's snapshot contract.
    if (item.type === "social-video") {
      const url = safeLink(item.url);
      const parsed = url && new URL(url);
      const tikTok = item.provider === "tiktok" &&
        /^[0-9]+$/.test(item.id) && parsed?.hostname === "www.tiktok.com" &&
        /^\/@[\w.]+\/video\/[0-9]+\/?$/.test(parsed.pathname) &&
        parsed.pathname.split("/").filter(Boolean).at(-1) === item.id;
      const instagram = item.provider === "instagram" &&
        /^[A-Za-z0-9_-]+$/.test(item.id) && parsed?.hostname === "www.instagram.com" &&
        parsed.pathname === "/reel/" + item.id + "/";
      if (parsed?.protocol !== "https:" || !(tikTok || instagram))
        throw Error("Unsupported social video link");
      return {
        id,
        type: "rich",
        nodes: [{
          kind: "a",
          url,
          children: [{ text: item.title || (tikTok ? "Watch on TikTok" : "Watch on Instagram") }],
        }],
      };
    }
    if (item.type === "youtube" && /^[\w-]{11}$/.test(item.id))
      return {
        id,
        type: "external",
        title: item.title || "YouTube clip",
        url: `https://www.youtube.com/watch?v=${item.id}`,
        offline: false,
      };
    if (item.type === "xclip" && /^\d+$/.test(item.id))
      return {
        id,
        type: "xclip",
        tweetId: item.id,
        url: item.url || `https://x.com/i/status/${item.id}`,
      };
    if (item.type === "subheading")
      return { id, type: "rich", nodes: [{ kind: "em", children: [{ text: item.text }] }] };
    if (item.type === "heading")
      return { id, type: "heading", text: item.text };
    if (item.type === "break") return { id, type: "break" };
    if (item.type === "image")
      return {
        id,
        type: "image",
        src: item.src,
        alt: item.alt || "",
        caption: item.caption || "",
        credit: item.credit || null,
        aspectRatio: typeof item.aspectRatio === "string" && /^\d+(?:\.\d+)?\s*\/\s*\d+(?:\.\d+)?$/.test(item.aspectRatio) ? item.aspectRatio.split("/").map(Number).reduce((a,b)=>a/b) : item.aspectRatio || null,
        objectPosition: item.objectPosition || null,
      };
    throw Error(`Unsupported reader block ${index}: ${item.type}`);
  });
}
