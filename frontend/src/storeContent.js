import { createContext } from "react";

export const storeContentApi = "/api";

export const defaultStoreContent = {
  categories: ["Mugs", "Scrunchies", "Bags", "Earrings"],
  categoryTranslations: {},
  sewing: {
    title: "Sewing workshops",
    body: "Join Vaso for a sewing workshop.\n\nWednesday at 6:00 pm\nSaturday at 11:00 am\n\nLessons start September 30.",
    buttonLabel: "I am interested!",
  },
  sewingEl: {
    title: "Εργαστήρια ραπτικής",
    body: "Έλα να ράψουμε μαζί με τη Βάσω!\n\nΤετάρτη στις 18:00\nΣάββατο στις 11:00\n\nΤα μαθήματα ξεκινούν στις 30 Σεπτεμβρίου.",
    buttonLabel: "Με ενδιαφέρει!",
  },
};

export const StoreContentContext = createContext(defaultStoreContent);
