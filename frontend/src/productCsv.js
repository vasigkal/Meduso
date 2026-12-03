import { productImage } from "./productImage";
import { greek } from "./translations";

function csvCell(value) {
  let text = String(value ?? "");
  // Keep product text from being interpreted as a spreadsheet formula.
  if (typeof value === "string" && (/^[\t\r\n]/.test(text) || /^\s*[=+\-@＝＋－＠]/u.test(text))) {
    text = "'" + text;
  }
  return '"' + text.replaceAll('"', '""') + '"';
}

function greekText(value, translation) {
  if (translation) return translation;
  return Object.hasOwn(greek, value) ? greek[value] : "";
}

function imageUrl(image, siteUrl) {
  if (!image) return "";
  const source = productImage(image);
  try {
    return new URL(source, siteUrl).href;
  } catch {
    return source;
  }
}

export function productCsv(products, categoryTranslations, language, siteUrl) {
  const delimiter = language === "el" ? ";" : ",";
  const rows = [
    ["ID", "Name (EN)", "Name (EL)", "Description (EN)", "Description (EL)",
      "Category", "Category (EL)", "Price (EUR)", "Stock", "Status", "Image URL"],
    ...products.map((product) => [
      product.id,
      product.name,
      greekText(product.name, product.name_el),
      product.description,
      greekText(product.description, product.description_el),
      product.category,
      greekText(product.category, Object.hasOwn(categoryTranslations, product.category)
        ? categoryTranslations[product.category]
        : ""),
      language === "el" ? String(product.price).replace(".", ",") : product.price,
      product.stock,
      product.is_active ? "Active" : "Inactive",
      imageUrl(product.image, siteUrl),
    ]),
  ];

  return "\uFEFF" + rows.map((row) => row.map(csvCell).join(delimiter)).join("\r\n") + "\r\n";
}
