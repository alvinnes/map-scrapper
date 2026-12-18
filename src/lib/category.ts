const CATEGORY_RULES: Array<[string, string[]]> = [
  ["Coffee", ["coffee", "cafe", "café", "kedai kopi", "kopi"]],
  ["Food", ["food", "restaurant", "restoran", "warung", "bakery", "bakery", "kuliner", "makanan"]],
  ["Furniture", ["furniture", "mebel", "interior", "furnitur"]],
  ["Fashion", ["fashion", "clothing", "pakaian", "boutique", "butik"]],
  ["Beauty", ["beauty", "salon", "barbershop", "barber", "spa", "kecantikan"]],
  ["Health", ["health", "clinic", "klinik", "hospital", "rumah sakit", "pharmacy", "apotek"]],
  ["Automotive", ["automotive", "bengkel", "motor", "mobil", "car", "dealer"]],
  ["Electronics", ["electronics", "elektronik", "computer", "komputer", "gadget", "phone"]],
  ["Hotel & Travel", ["hotel", "travel", "tour", "wisata", "penginapan"]],
  ["Education", ["education", "school", "sekolah", "course", "kursus", "university"]],
  ["Services", ["service", "jasa", "agency", "laundry", "printing", "percetakan"]],
];

export const normalizeCategory = (category: string | null | undefined) => {
  const value = category?.trim();
  if (!value) return "Other";

  const lowerValue = value.toLowerCase();
  const match = CATEGORY_RULES.find(([, keywords]) =>
    keywords.some((keyword) => lowerValue.includes(keyword)),
  );

  return match?.[0] ?? "Other";
};
