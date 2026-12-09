import { useEffect } from "react";

const DEFAULT_TITLE = "读政｜读懂政策，洞察变化";
const DEFAULT_DESCRIPTION =
  "读政——读懂政策，洞察变化。面向国企及公共组织管理人员的政策学习、深度研究与工作辅助平台。";

function setMeta(attribute: "name" | "property", key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(
    `meta[${attribute}="${key}"]`,
  );
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute("content", content);
}

export default function PageTitle({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  useEffect(() => {
    const fullTitle = `${title}｜读政`;
    const summary = description ?? DEFAULT_DESCRIPTION;
    document.title = fullTitle;
    setMeta("property", "og:title", fullTitle);
    setMeta("property", "og:description", summary);
    setMeta("property", "og:url", window.location.href);
    setMeta("name", "description", summary);
    setMeta("name", "twitter:title", fullTitle);
    setMeta("name", "twitter:description", summary);
    return () => {
      document.title = DEFAULT_TITLE;
    };
  }, [title, description]);
  return null;
}
