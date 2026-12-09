export type GalleryFormation = "helix" | "barrel" | "ring" | "sphere";

export const GALLERY_FORMATIONS: GalleryFormation[] = ["ring", "barrel","helix",  "sphere"];

export interface PizzaCardItem {
  id: string;
  image: string;
  accentColor: string;
  name: {
    pl: string;
    en: string;
  };
  ingredients: {
    pl: string;
    en: string;
  };
}

export const PIZZA_GALLERY_ITEMS: PizzaCardItem[] = [
  {
    id: "margherita",
    image: "/assets/showroom/pizzas/margherita.jpg",
    accentColor: "#ff9e8a",
    name: { pl: "Margherita Napoletana", en: "Margherita Napoletana" },
    ingredients: {
      pl: "Pomidory San Marzano · Mozzarella di Bufala · Świeża bazylia",
      en: "San Marzano tomatoes · Buffalo mozzarella · Fresh basil",
    },
  },
  {
    id: "pepperoni",
    image: "/assets/showroom/pizzas/pepperoni.jpg",
    accentColor: "#ffe066",
    name: { pl: "Pepperoni Diavola", en: "Pepperoni Diavola" },
    ingredients: {
      pl: "Chrupiące pepperoni · Płatki chili · Ostry miód",
      en: "Crispy cupped pepperoni · Chili flakes · Hot honey",
    },
  },
  {
    id: "quattro-formaggi",
    image: "/assets/showroom/pizzas/quattro-formaggi.jpg",
    accentColor: "#c8b6ff",
    name: { pl: "Quattro Formaggi", en: "Quattro Formaggi" },
    ingredients: {
      pl: "Gorgonzola · Mozzarella · Parmigiano · Orzechy włoskie",
      en: "Gorgonzola · Mozzarella · Parmigiano · Toasted walnuts",
    },
  },
  {
    id: "prosciutto-rucola",
    image: "/assets/showroom/pizzas/prosciutto-rucola.jpg",
    accentColor: "#8ce99a",
    name: { pl: "Prosciutto & Rucola", en: "Prosciutto & Arugula" },
    ingredients: {
      pl: "Szynka parmeńska · Dzika rukola · Płatki parmezanu",
      en: "Parma prosciutto · Wild arugula · Parmesan curls",
    },
  },
  {
    id: "truffle-mushroom",
    image: "/assets/showroom/pizzas/truffle-mushroom.jpg",
    accentColor: "#ffd8be",
    name: { pl: "Tartufo & Funghi", en: "Truffle & Wild Mushrooms" },
    ingredients: {
      pl: "Krem truflowy · Pieczone borowiki · Rozmaryn",
      en: "Truffle cream · Roasted porcini · Fresh rosemary",
    },
  },
  {
    id: "capricciosa",
    image: "/assets/showroom/pizzas/capricciosa.jpg",
    accentColor: "#a5d8ff",
    name: { pl: "Capricciosa Classica", en: "Capricciosa Classica" },
    ingredients: {
      pl: "Karczochy · Oliwki Kalamata · Pieczarki · Prosciutto Cotto",
      en: "Artichoke hearts · Kalamata olives · Mushrooms · Cotto ham",
    },
  },
  {
    id: "bbq-chicken",
    image: "/assets/showroom/pizzas/bbq-chicken.jpg",
    accentColor: "#ffb87a",
    name: { pl: "Smoky BBQ Chicken", en: "Smoky BBQ Chicken" },
    ingredients: {
      pl: "Kurczak BBQ · Wędzona gouda · Czerwona cebula · Kolendra",
      en: "BBQ chicken · Smoked gouda · Red onion · Cilantro",
    },
  },
  {
    id: "hawaiian",
    image: "/assets/showroom/pizzas/hawaiian.jpg",
    accentColor: "#72efdd",
    name: { pl: "Tropicale Jalapeño", en: "Tropical Jalapeño" },
    ingredients: {
      pl: "Karmelizowany ananas · Szynka · Zielone jalapeño",
      en: "Caramelized pineapple · Smoked ham · Fresh jalapeño",
    },
  },
  {
    id: "burrata-pesto",
    image: "/assets/showroom/pizzas/burrata-pesto.jpg",
    accentColor: "#ffb3d9",
    name: { pl: "Burrata & Pesto", en: "Burrata & Basil Pesto" },
    ingredients: {
      pl: "Kremowa burrata · Pesto bazyliowe · Prażone pistacje",
      en: "Creamy burrata · Basil pesto · Crushed pistachios",
    },
  },
  {
    id: "seafood",
    image: "/assets/showroom/pizzas/seafood.jpg",
    accentColor: "#90e0ef",
    name: { pl: "Frutti di Mare", en: "Frutti di Mare" },
    ingredients: {
      pl: "Krewetki · Małże · Kalmary · Czosnek i cytryna",
      en: "Prawns · Mussels · Calamari · Garlic & lemon zest",
    },
  },
  {
    id: "carbonara",
    image: "/assets/showroom/pizzas/carbonara.jpg",
    accentColor: "#fff3b0",
    name: { pl: "Pizza Carbonara", en: "Pizza Carbonara" },
    ingredients: {
      pl: "Chrupiące guanciale · Pecorino Romano · Świeży czarny pieprz",
      en: "Crispy guanciale · Pecorino Romano · Cracked black pepper",
    },
  },
  {
    id: "veggie-mediterranean",
    image: "/assets/showroom/pizzas/veggie-mediterranean.jpg",
    accentColor: "#caffbf",
    name: { pl: "Mediterranea Veggie", en: "Mediterranean Veggie" },
    ingredients: {
      pl: "Grillowana cukinia · Pieczona papryka · Ser feta · Oregano",
      en: "Grilled zucchini · Roasted peppers · Feta · Oregano",
    },
  },
];

export const GALLERY_CARD_COUNT = 12;
