import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { localeFromPath } from "../siteRoutes";

function appendHeadTag(tag, attributes, text) {
  const element = document.createElement(tag);
  element.setAttribute("data-page-seo", "");
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
  if (text) element.textContent = text;
  document.head.append(element);
}

export default function PageMetadata() {
  const { pathname, search } = useLocation();

  useEffect(() => {
    if (!localeFromPath(pathname) && !pathname.startsWith("/admin")) return;
    const controller = new AbortController();
    const filters = new URLSearchParams(search);
    const query = new URLSearchParams({ path: pathname });
    if (filters.has("category") || filters.has("search")) query.set("filtered", "1");

    fetch(`/api/page-seo?${query}`, { signal: controller.signal })
      .then((response) => response.ok ? response.json() : null)
      .then((metadata) => {
        if (!metadata || controller.signal.aborted) return;
        document.title = metadata.title;
        document.head.querySelectorAll("[data-page-seo]").forEach((tag) => tag.remove());
        appendHeadTag("meta", { name: "robots", content: metadata.robots });
        if (metadata.description) appendHeadTag("meta", { name: "description", content: metadata.description });
        if (metadata.canonical) appendHeadTag("link", { rel: "canonical", href: metadata.canonical });
        for (const [language, href] of Object.entries(metadata.alternates ?? {})) {
          appendHeadTag("link", { rel: "alternate", hreflang: language, href });
        }
        if (metadata.schema) appendHeadTag("script", { type: "application/ld+json" }, JSON.stringify(metadata.schema));
      })
      .catch(() => {
        // The server-rendered head remains available when the request fails.
      });

    return () => controller.abort();
  }, [pathname, search]);

  return null;
}
