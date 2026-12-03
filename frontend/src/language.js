import { createContext, useContext } from "react";
import { english, greek } from "./translations";
import { StoreContentContext } from "./storeContent";

export const LanguageContext = createContext({ language: "en", setLanguage: () => {} });

export function useLanguage() {
  const { language, setLanguage } = useContext(LanguageContext);
  const { categoryTranslations } = useContext(StoreContentContext);
  const dictionary = language === "el" ? greek : english;
  return {
    language,
    setLanguage,
    t: (source, greekText) => {
      if (language === "el" && greekText !== undefined) return greekText;
      return Object.hasOwn(dictionary, source) ? dictionary[source] : source;
    },
    categoryName: (name) => {
      if (language !== "el") return name;
      return Object.hasOwn(categoryTranslations, name)
        ? categoryTranslations[name]
        : translate(greek, name);
    },
    productName: (product) => language === "el" ? product.name_el || translate(greek, product.name) : product.name,
    productDescription: (product) => language === "el" ? product.description_el || translate(greek, product.description) : product.description,
  };
}

function translate(dictionary, source) {
  return Object.hasOwn(dictionary, source) ? dictionary[source] : source;
}
