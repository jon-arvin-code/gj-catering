// Editable pricing reference for the Event Builder. Treat these as starting
// defaults the business owner can tune later (Admin tab writes to the
// `addons` Supabase table once connected; these are the local fallback).

export const eventTypes = [
  "Wedding",
  "Birthday",
  "Debut",
  "Christening",
  "Corporate Event",
  "Anniversary",
  "Fiesta",
  "Family Reunion",
  "Funeral / Memorial",
  "Other",
];

export const guestTiers = [50, 75, 100, 150, 200, 250, 300, 400, 500];

export const addonCategories = [
  {
    category: "Stations & Sweets",
    items: [
      { id: "addon-lechon", name: "Lechon (whole roast pig)", price: 8500, unit: "each" },
      { id: "addon-choco-fountain", name: "Chocolate Fountain Station", price: 3500, unit: "flat" },
      { id: "addon-fruit-station", name: "Fruit Station", price: 2500, unit: "flat" },
      { id: "addon-halohalo", name: "Halo-Halo Station", price: 4000, unit: "flat" },
      { id: "addon-ice-cream", name: "Ice Cream Cart", price: 4500, unit: "flat" },
      { id: "addon-candy-buffet", name: "Candy Buffet", price: 3000, unit: "flat" },
      { id: "addon-grazing-table", name: "Grazing Table", price: 6000, unit: "flat" },
      { id: "addon-coffee-station", name: "Coffee Station", price: 3000, unit: "flat" },
      { id: "addon-mobile-bar", name: "Mobile Bar (non-alcoholic mixers)", price: 6500, unit: "flat" },
      { id: "addon-live-cooking", name: "Live Cooking Station", price: 5000, unit: "flat" },
    ],
  },
  {
    category: "Cake",
    items: [
      { id: "addon-wedding-cake", name: "Wedding Cake", price: 4500, unit: "each" },
      { id: "addon-birthday-cake", name: "Birthday / Debut Cake", price: 1800, unit: "each" },
    ],
  },
  {
    category: "Program & Media",
    items: [
      { id: "addon-host", name: "Event Host / Emcee", price: 3500, unit: "each" },
      { id: "addon-photographer", name: "Photographer", price: 5000, unit: "each" },
      { id: "addon-videographer", name: "Videographer", price: 6000, unit: "each" },
      { id: "addon-photo-booth", name: "Photo Booth", price: 5500, unit: "each" },
      { id: "addon-led-wall", name: "LED Wall", price: 12000, unit: "each" },
      { id: "addon-sound-system", name: "Sound System", price: 4500, unit: "each" },
      { id: "addon-generator", name: "Generator (standby power)", price: 3000, unit: "each" },
    ],
  },
  {
    category: "Styling",
    items: [
      { id: "addon-event-stylist", name: "Event Stylist", price: 8000, unit: "each" },
      { id: "addon-florist", name: "Floral Arrangements", price: 6000, unit: "each" },
      { id: "addon-balloon-styling", name: "Balloon Styling", price: 3500, unit: "each" },
      { id: "addon-lights", name: "Ambient / Fairy Lights", price: 2500, unit: "each" },
      { id: "addon-stage", name: "Stage with Backdrop", price: 7000, unit: "each" },
      { id: "addon-backdrop", name: "Backdrop Only", price: 3000, unit: "each" },
    ],
  },
  {
    category: "Service",
    items: [
      { id: "addon-extra-waiters", name: "Extra Waiter", price: 700, unit: "per waiter" },
    ],
  },
];

export const furnitureOptions = [
  { id: "furn-round-table", name: "Round Table (seats 10)", price: 250, unit: "per table" },
  { id: "furn-long-table", name: "Long Table", price: 200, unit: "per table" },
  { id: "furn-cocktail-table", name: "Cocktail Table", price: 200, unit: "per table" },
  { id: "furn-monobloc", name: "Monobloc Chair", price: 20, unit: "per chair" },
  { id: "furn-tiffany", name: "Tiffany Chair (VIP)", price: 60, unit: "per chair" },
  { id: "furn-vip-table", name: "VIP Presidential Table", price: 600, unit: "per table" },
  { id: "furn-chair-covers", name: "Chair Covers", price: 25, unit: "per chair" },
  { id: "furn-table-cloth", name: "Table Cloth", price: 150, unit: "per table" },
  { id: "furn-centerpiece", name: "Centerpiece", price: 350, unit: "per table" },
];

export const themes = [
  "Classic",
  "Luxury Gold",
  "Modern Minimalist",
  "Rustic",
  "Garden",
  "Bohemian",
  "Filipiniana",
  "Custom Theme (tell us)",
];

export const venueTypes = ["Indoor", "Outdoor", "Hotel", "Resort", "Home", "Church", "Function Hall", "Other"];

// Rough travel-fee zones from Banna, Ilocos Norte — tune with the owner.
export const travelZones = [
  { id: "zone-banna", label: "Banna (home base)", fee: 0, kmHint: "0 km" },
  { id: "zone-nearby", label: "Nearby towns (Batac, San Nicolas, Marcos, Dingras)", fee: 1000, kmHint: "~10–20 km" },
  { id: "zone-laoag", label: "Laoag City", fee: 1800, kmHint: "~25 km" },
  { id: "zone-far", label: "Other Ilocos Norte municipality", fee: 2500, kmHint: "25–45 km" },
  { id: "zone-outside", label: "Outside Ilocos Norte", fee: 4500, kmHint: "45+ km — subject to confirmation" },
];

export const RESERVATION_FEE_RATE = 0.3; // 30% down payment to confirm a booking
export const SERVICE_CHARGE_RATE = 0.05; // 5% service charge on food + add-ons

export function calcQuote({
  pricePerPax,
  guestCount,
  addons = [],
  furniture = [],
  travelFee = 0,
  serviceChargeRate = SERVICE_CHARGE_RATE,
  reservationFeeRate = RESERVATION_FEE_RATE,
}) {
  const foodCost = (pricePerPax || 0) * (guestCount || 0);
  const addonsCost = addons.reduce((sum, a) => sum + a.price * (a.qty || 1), 0);
  const furnitureCost = furniture.reduce((sum, f) => sum + f.price * (f.qty || 1), 0);
  const serviceCharge = Math.round((foodCost + addonsCost) * serviceChargeRate);
  const subtotal = foodCost + addonsCost + furnitureCost + serviceCharge + travelFee;
  const reservationFee = Math.round(subtotal * reservationFeeRate);
  const balance = subtotal - reservationFee;
  return { foodCost, addonsCost, furnitureCost, serviceCharge, travelFee, subtotal, reservationFee, balance };
}

// Staffing estimate — used by the Builder summary and Admin staffing panel.
export function calcStaffing(guestCount, rules) {
  const r = rules || { baseWaiters: 6, guestsPerWaiter: 25, baseCooks: 2, guestsPerCook: 75 };
  const extraGuests = Math.max(0, (guestCount || 0) - 150);
  const extraWaiters = Math.ceil(extraGuests / (r.guestsPerWaiter || 25));
  const cooks = Math.max(r.baseCooks || 2, Math.ceil((guestCount || 0) / (r.guestsPerCook || 75)));
  return {
    waiters: (r.baseWaiters || 6) + extraWaiters,
    cooks,
  };
}
