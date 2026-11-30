import type rehypeSanitize from "rehype-sanitize";

type Root = Parameters<ReturnType<typeof rehypeSanitize>>[0];

type Node = Root["children"][number];
type Element = Extract<Node, { type: "element" }>;

function textOf(node: Node): string {
  if (node.type === "text") return node.value;
  if (node.type !== "element") return "";
  if (node.tagName === "img") return String(node.properties.alt ?? "");
  return node.children.map(textOf).join("");
}

export function rehypeMarkdownOutline(label: string) {
  return (tree: Root) => {
    const used = new Set<string>();
    const items: Element[] = [];
    for (const node of tree.children) {
      if (node.type !== "element" || !["h2", "h3"].includes(node.tagName))
        continue;
      const title = textOf(node).replace(/\s+/g, " ").trim();
      if (!title) continue;
      const slug = title
        .normalize("NFKC")
        .toLowerCase()
        .replace(/[^\p{L}\p{N}]+/gu, "-")
        .replace(/^-|-$/g, "");
      const base = "article-section-" + (slug || "heading");
      let id = base;
      for (let number = 2; used.has(id); number++) id = base + "-" + number;
      used.add(id);
      node.properties.id = id;
      items.push({
        type: "element",
        tagName: "li",
        properties: {
          className:
            node.tagName === "h3" ? ["article-outline-subsection"] : [],
        },
        children: [
          {
            type: "element",
            tagName: "a",
            properties: { href: "#" + encodeURIComponent(id) },
            children: [{ type: "text", value: title }],
          },
        ],
      });
    }
    if (items.length < 2) return;

    tree.children.unshift({
      type: "element",
      tagName: "nav",
      properties: { className: ["article-outline"], ariaLabel: label },
      children: [
        {
          type: "element",
          tagName: "p",
          properties: {},
          children: [{ type: "text", value: label }],
        },
        { type: "element", tagName: "ul", properties: {}, children: items },
      ],
    });
  };
}
