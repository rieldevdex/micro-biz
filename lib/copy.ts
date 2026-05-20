/**
 * UI copy helpers for blending Vietnamese seed data into English prose.
 *
 * Rules:
 *  - Product / inventory item NAMES stay Vietnamese (Trà chanh sả, Cup nhựa)
 *    when they appear as identifiers in tables, cards, or order lines.
 *  - When they appear inside a flowing English sentence (insights, reports,
 *    warnings), use these English descriptors instead so the sentence reads
 *    naturally to a non-Vietnamese reader (e.g. a scholarship reviewer).
 *  - For user-added items (no preset id match), we fall back to the raw
 *    name — the user typed it, so it is theirs to control.
 */

const PRODUCT_NAMES_EN: Record<string, { singular: string; plural: string }> = {
  p_kombucha: {
    singular: "the peach kombucha",
    plural: "peach kombucha drinks",
  },
  p_lemontea: {
    singular: "the lemongrass lemon tea",
    plural: "lemongrass lemon teas",
  },
  p_keychain: {
    singular: "the handmade keychain",
    plural: "handmade keychains",
  },
  p_bracelet: {
    singular: "the handmade bracelet",
    plural: "handmade bracelets",
  },
};

const INVENTORY_NAMES_EN: Record<string, string> = {
  inv_cup: "plastic cups",
  inv_label: "drink labels",
  inv_sugar: "sugar",
  inv_tea: "dried tea leaves",
  inv_string: "bracelet cord",
};

/**
 * Returns an English noun phrase for a known seed product, or the raw name
 * for any user-added product. `plural` controls the article/inflection.
 */
export function describeProduct(
  productId: string,
  fallbackName: string,
  plural = false
): string {
  const entry = PRODUCT_NAMES_EN[productId];
  if (!entry) return fallbackName;
  return plural ? entry.plural : entry.singular;
}

/**
 * Returns an English noun phrase for a known seed inventory item, or the
 * raw name for any user-added item.
 */
export function describeInventory(
  itemId: string,
  fallbackName: string
): string {
  return INVENTORY_NAMES_EN[itemId] ?? fallbackName;
}

/**
 * Friendly pluralization for inventory unit labels in English prose.
 * "1 gram" / "250 g" / "5 cups" / "12 packs". Avoids the awkward "gram(s)".
 */
export function formatUnitQuantity(quantity: number, unit: string): string {
  const u = unit.trim().toLowerCase();
  // Short forms — keep as-is, no pluralization
  if (u === "g" || u === "kg" || u === "ml" || u === "l") {
    return `${quantity} ${u}`;
  }
  if (u === "gram" || u === "grams") {
    return `${quantity} g`;
  }
  // Plural rule for English count nouns
  if (quantity === 1) return `${quantity} ${u}`;
  // Simple pluralizer: cup -> cups, pack -> packs, box -> boxes
  if (u.endsWith("s") || u.endsWith("x") || u.endsWith("sh") || u.endsWith("ch")) {
    return `${quantity} ${u}es`;
  }
  return `${quantity} ${u}s`;
}
