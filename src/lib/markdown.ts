function escapeHtml(input: string) {
  return input
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function inlineMarkdown(text: string) {
  const safe = escapeHtml(text);
  return safe
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/(^|\s)_(.+?)_(?=\s|$)/g, "$1<em>$2</em>")
    .replace(/`([^`]+)`/g, "<code class=\"rounded bg-surface-container px-1 py-0.5\">$1</code>")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, "<a href=\"$2\" target=\"_blank\" rel=\"noopener noreferrer\" class=\"text-secondary underline\">$1</a>");
}

function normalizeInline(text: string) {
  return text.replace(/\u00a0/g, " ");
}

function nodeToMarkdown(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) {
    return normalizeInline(node.textContent || "");
  }

  if (node.nodeType !== Node.ELEMENT_NODE) {
    return "";
  }

  const el = node as HTMLElement;
  const tag = el.tagName.toLowerCase();
  const children = Array.from(el.childNodes).map(nodeToMarkdown).join("");

  if (tag === "strong" || tag === "b") return `**${children}**`;
  if (tag === "em" || tag === "i") return `*${children}*`;
  if (tag === "code") return `\`${children}\``;
  if (tag === "pre") return `\`\`\`\n${children.trim()}\n\`\`\`\n\n`;
  if (tag === "a") {
    const href = el.getAttribute("href") || "";
    return href ? `[${children}](${href})` : children;
  }
  if (tag === "br") return "\n";
  if (tag === "h1") return `# ${children.trim()}\n\n`;
  if (tag === "h2") return `## ${children.trim()}\n\n`;
  if (tag === "h3") return `### ${children.trim()}\n\n`;
  if (tag === "blockquote") {
    const lines = children
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => `> ${line}`)
      .join("\n");
    return `${lines}\n\n`;
  }
  if (tag === "li") return `- ${children.trim()}\n`;
  if (tag === "ul" || tag === "ol") return `${children}\n`;
  if (tag === "p" || tag === "div") {
    const trimmed = children.trim();
    return trimmed ? `${trimmed}\n\n` : "\n";
  }

  return children;
}

export function markdownToHtml(markdown: string) {
  const lines = (markdown || "").split("\n");
  const html: string[] = [];
  let inList = false;

  const closeList = () => {
    if (inList) {
      html.push("</ul>");
      inList = false;
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();

    if (!line) {
      closeList();
      html.push("<p class=\"h-3\"></p>");
      continue;
    }

    if (line.startsWith("- ")) {
      if (!inList) {
        html.push("<ul class=\"list-disc pl-6 space-y-1\">");
        inList = true;
      }
      html.push(`<li>${inlineMarkdown(line.slice(2))}</li>`);
      continue;
    }

    closeList();
    if (line.startsWith("### ")) {
      html.push(`<h3 class="text-lg font-bold text-primary">${inlineMarkdown(line.slice(4))}</h3>`);
    } else if (line.startsWith("## ")) {
      html.push(`<h2 class="text-xl font-bold text-primary">${inlineMarkdown(line.slice(3))}</h2>`);
    } else if (line.startsWith("# ")) {
      html.push(`<h1 class="text-2xl font-bold text-primary">${inlineMarkdown(line.slice(2))}</h1>`);
    } else if (line.startsWith("> ")) {
      html.push(
        `<blockquote class="border-l-4 border-secondary/40 pl-4 italic text-on-surface">${inlineMarkdown(line.slice(2))}</blockquote>`
      );
    } else {
      html.push(`<p>${inlineMarkdown(line)}</p>`);
    }
  }

  closeList();
  return html.join("");
}

export function markdownToEditorHtml(markdown: string) {
  return markdownToHtml(markdown || "");
}

export function editorHtmlToMarkdown(html: string) {
  if (typeof window === "undefined" || !html) return "";

  const parser = new DOMParser();
  const doc = parser.parseFromString(`<div>${html}</div>`, "text/html");
  const root = doc.body.firstElementChild;
  if (!root) return "";

  const markdown = Array.from(root.childNodes).map(nodeToMarkdown).join("");
  return markdown.replace(/\n{3,}/g, "\n\n").trim();
}
