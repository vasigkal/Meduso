import { storeContentApi } from "./storeContent";

export function productImage(image) {
  if (image?.startsWith("/api/product-images/")) {
    return storeContentApi + image.slice("/api".length);
  }
  return image || "/product-placeholder.svg";
}
