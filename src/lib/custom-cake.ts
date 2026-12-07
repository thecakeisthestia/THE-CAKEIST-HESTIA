export interface CustomCakeTierOption {
  id: string;
  label: string;
  weight: string;
  tiers: number;
  price: number;
}

export interface CustomCakeOption {
  id: string;
  name: string;
  price: number;
  color?: string;
}

export const CUSTOM_TIERS: CustomCakeTierOption[] = [
  { id: "1t-half", label: "Classic Single (0.5 kg)", weight: "0.5 kg", tiers: 1, price: 650 },
  { id: "1t-one", label: "Signature Single (1 kg)", weight: "1 kg", tiers: 1, price: 1200 },
  { id: "2t-two", label: "Celebration 2-Tier (2 kg)", weight: "2 kg", tiers: 2, price: 2350 },
  { id: "3t-grand", label: "Royal 3-Tier (3.5 kg)", weight: "3.5 kg", tiers: 3, price: 4100 },
];

export const CUSTOM_SPONGES: CustomCakeOption[] = [
  { id: "vanilla", name: "Vanilla Bean", price: 0, color: "#FDE6BA" },
  { id: "chocolate", name: "Belgian Chocolate", price: 120, color: "#5C352A" },
  { id: "red-velvet", name: "Red Velvet", price: 150, color: "#9F1239" },
  { id: "strawberry", name: "Strawberry Rose", price: 100, color: "#FB7185" },
  { id: "butterscotch", name: "Butterscotch Praline", price: 140, color: "#D97706" },
];

export const CUSTOM_FROSTINGS: CustomCakeOption[] = [
  { id: "pastel-pink", name: "Pastel Pink", price: 0, color: "#F7C8D8" },
  { id: "ivory-cream", name: "Ivory Cream", price: 0, color: "#FFF7EB" },
  { id: "rose-blush", name: "Rose Blush", price: 40, color: "#F9A8D4" },
  { id: "choco-truffle", name: "Chocolate Truffle", price: 80, color: "#5C352A" },
  { id: "lavender", name: "Lavender Mist", price: 50, color: "#E9D5FF" },
  { id: "pistachio", name: "Pistachio Mint", price: 60, color: "#D1FAE5" },
];

export const CUSTOM_DRIPS: CustomCakeOption[] = [
  { id: "none", name: "No Drip", price: 0, color: "transparent" },
  { id: "dark-choco", name: "Dark Chocolate Drip", price: 90, color: "#432319" },
  { id: "white-choco", name: "White Chocolate Drip", price: 90, color: "#FFFDF8" },
  { id: "rose-gold", name: "Rose Gold Glaze", price: 130, color: "#D9A08C" },
];

export const CUSTOM_TOPPINGS: CustomCakeOption[] = [
  { id: "strawberries", name: "Fresh Strawberries", price: 100 },
  { id: "cherries", name: "Glossy Cherries", price: 80 },
  { id: "gold-pearls", name: "Gold Sugar Pearls", price: 90 },
  { id: "macarons", name: "Macaron Crown", price: 160 },
  { id: "choco-curls", name: "Choco Shavings", price: 70 },
  { id: "edible-flowers", name: "Edible Flowers", price: 120 },
];

export const CUSTOM_OCCASIONS = [
  "Birthday",
  "Anniversary",
  "Engagement",
  "Baby Shower",
  "Graduation",
  "Surprise Celebration",
];

export const EGGLESS_SURCHARGE = 60;

export interface CustomCakeConfig {
  tierId: string;
  spongeId: string;
  frostingId: string;
  dripId: string;
  toppingIds: string[];
  isEggless: boolean;
  occasion: string;
  cakeMessage: string;
  designNotes: string;
}

export function computeCustomCakePrice(config: CustomCakeConfig): {
  unitPrice: number;
  tier: CustomCakeTierOption;
  sponge: CustomCakeOption;
  frosting: CustomCakeOption;
  drip: CustomCakeOption;
  toppings: CustomCakeOption[];
} {
  const tier =
    CUSTOM_TIERS.find((t) => t.id === config.tierId) || CUSTOM_TIERS[0];
  const sponge =
    CUSTOM_SPONGES.find((s) => s.id === config.spongeId) || CUSTOM_SPONGES[0];
  const frosting =
    CUSTOM_FROSTINGS.find((f) => f.id === config.frostingId) ||
    CUSTOM_FROSTINGS[0];
  const drip =
    CUSTOM_DRIPS.find((d) => d.id === config.dripId) || CUSTOM_DRIPS[0];
  const toppings = CUSTOM_TOPPINGS.filter((tp) =>
    (config.toppingIds || []).includes(tp.id)
  );

  const toppingsSum = toppings.reduce((sum, tp) => sum + tp.price, 0);
  const egglessPrice = config.isEggless ? EGGLESS_SURCHARGE : 0;

  const unitPrice =
    tier.price +
    sponge.price +
    frosting.price +
    drip.price +
    toppingsSum +
    egglessPrice;

  return {
    unitPrice,
    tier,
    sponge,
    frosting,
    drip,
    toppings,
  };
}
