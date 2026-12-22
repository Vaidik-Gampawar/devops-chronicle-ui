import { unified } from "unified";
import remarkParse from "remark-parse";
import type { PhrasingContent } from "mdast";
const parser = unified().use(remarkParse);
function inlineText(node: PhrasingContent): string {
  if ("value" in node) return node.value;
  if ("children" in node) return node.children.map(inlineText).join("");
  if ("alt" in node) return node.alt || "";
  return "";
}
export function articleOutline(content: string) {
  return parser.parse(content).children.flatMap((node) => {
    if (node.type !== "heading" || node.depth < 2 || node.depth > 3) return [];
    return [
      {
        id: `section-${node.position?.start.line}`,
        title: node.children.map(inlineText).join(""),
        depth: node.depth,
      },
    ];
  });
}
