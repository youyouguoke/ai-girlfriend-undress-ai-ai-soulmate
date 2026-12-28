import type { ReactNode } from "react";

const LINK = /\[([^\]\n]{1,160})\]\((https?:\/\/[^\s)]+|\/[^\s)]*)\)/g;

export function renderCopy(text: string, keyPrefix = "c"): ReactNode[] {
  const nodes: ReactNode[] = [];
  let last = 0;
  let index = 0;
  for (const match of text.matchAll(LINK)) {
    const start = match.index ?? 0;
    if (start > last) nodes.push(text.slice(last, start));
    const href = match[2];
    const external = /^https?:\/\//.test(href);
    nodes.push(
      <a key={`${keyPrefix}-${index}`} href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {match[1]}
      </a>,
    );
    index += 1;
    last = start + match[0].length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes.length ? nodes : [text];
}
