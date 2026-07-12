import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { fetchTable, upsertRow, deleteRow, isConnected } from "../lib/db.js";
import { foodSets as defaultFoodSets } from "../data/foodSets.js";
import { weddingPackages as defaultWeddingPackages } from "../data/weddingPackages.js";
import {
  addonCategories as defaultAddonCategories,
  furnitureOptions as defaultFurnitureOptions,
  travelZones as defaultTravelZones,
  eventTypes as defaultEventTypes,
  guestTiers as defaultGuestTiers,
  themes as defaultThemes,
  RESERVATION_FEE_RATE,
  SERVICE_CHARGE_RATE,
} from "../data/pricing.js";

const ContentContext = createContext(null);

// ---------------------------------------------------------------------------
// DB row <-> app shape mapping (Supabase columns are snake_case, the app
// uses camelCase to match the original static data files)
// ---------------------------------------------------------------------------
const toAppFoodSet = (r) => ({
  id: r.id,
  name: r.name,
  pricePerPax: Number(r.price_per_pax),
  minPax: Number(r.min_pax),
  mains: r.mains || [],
  sides: r.sides || [],
  soup: r.soup || [],
  desserts: r.desserts || [],
  drinks: r.drinks || [],
});
const toDbFoodSet = (s) => ({
  id: s.id,
  name: s.name,
  price_per_pax: Number(s.pricePerPax) || 0,
  min_pax: Number(s.minPax) || 100,
  mains: s.mains || [],
  sides: s.sides || [],
  soup: s.soup || [],
  desserts: s.desserts || [],
  drinks: s.drinks || [],
});

const toAppWeddingPkg = (r) => ({
  id: r.id,
  name: r.name,
  price: Number(r.price),
  minPax: Number(r.min_pax),
  freePax: Number(r.free_pax),
  mains: r.mains || [],
  appetizers: r.appetizers || [],
  soup: r.soup || [],
  desserts: r.desserts || [],
  welcomeDrinks: r.welcome_drinks || [],
  inclusions: r.inclusions || [],
});
const toDbWeddingPkg = (p) => ({
  id: p.id,
  name: p.name,
  price: Number(p.price) || 0,
  min_pax: Number(p.minPax) || 100,
  free_pax: Number(p.freePax) || 10,
  mains: p.mains || [],
  appetizers: p.appetizers || [],
  soup: p.soup || [],
  desserts: p.desserts || [],
  welcome_drinks: p.welcomeDrinks || [],
  inclusions: p.inclusions || [],
});

const defaultPricingItems = () => {
  const addons = defaultAddonCategories.flatMap((cat) =>
    cat.items.map((i) => ({ ...i, type: "addon", category: cat.category }))
  );
  const furniture = defaultFurnitureOptions.map((f) => ({ ...f, type: "furniture", category: "Furniture" }));
  return [...addons, ...furniture];
};

const defaultSettings = {
  rates: { serviceChargeRate: SERVICE_CHARGE_RATE, reservationFeeRate: RESERVATION_FEE_RATE },
  travel_zones: defaultTravelZones,
  event_types: defaultEventTypes,
  guest_tiers: defaultGuestTiers,
  themes: defaultThemes,
  staffing_rules: {
    baseWaiters: 6,
    guestsPerWaiter: 25,
    baseCooks: 2,
    guestsPerCook: 75,
    notes: "6 waiters is standard up to 150 guests; add 1 waiter per additional 25 guests beyond that.",
  },
};

function groupPricingItems(items) {
  const addonItems = items.filter((i) => i.type !== "furniture");
  const furniture = items.filter((i) => i.type === "furniture");
  const byCategory = {};
  addonItems.forEach((i) => {
    if (!byCategory[i.category]) byCategory[i.category] = [];
    byCategory[i.category].push(i);
  });
  const addonCategories = Object.entries(byCategory).map(([category, catItems]) => ({ category, items: catItems }));
  return { addonCategories, furnitureOptions: furniture };
}

export function ContentProvider({ children }) {
  const [foodSets, setFoodSets] = useState(defaultFoodSets);
  const [weddingPackages, setWeddingPackages] = useState(defaultWeddingPackages);
  const [pricingItems, setPricingItems] = useState(defaultPricingItems);
  const [settings, setSettings] = useState(defaultSettings);
  const [blockedDates, setBlockedDates] = useState([]); // [{id: 'YYYY-MM-DD', reason}]
  const [loading, setLoading] = useState(true);
  const [connected, setConnected] = useState(isConnected());

  const load = useCallback(async () => {
    setConnected(isConnected());
    if (!isConnected()) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const [fsRows, wpRows, piRows, settingRows, bdRows] = await Promise.all([
      fetchTable("food_sets", []),
      fetchTable("wedding_packages", []),
      fetchTable("pricing_items", []),
      fetchTable("settings", []),
      fetchTable("blocked_dates", []),
    ]);

    if (fsRows.length) setFoodSets(fsRows.map(toAppFoodSet));
    if (wpRows.length) setWeddingPackages(wpRows.map(toAppWeddingPkg));
    if (piRows.length) setPricingItems(piRows);
    if (settingRows.length) {
      const merged = { ...defaultSettings };
      settingRows.forEach((row) => {
        merged[row.id] = row.value;
      });
      setSettings(merged);
    }
    setBlockedDates(bdRows);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // ---- Food Sets -----------------------------------------------------
  const saveFoodSet = async (set) => {
    setFoodSets((prev) => {
      const exists = prev.some((s) => s.id === set.id);
      return exists ? prev.map((s) => (s.id === set.id ? set : s)) : [...prev, set];
    });
    if (connected) await upsertRow("food_sets", toDbFoodSet(set));
  };
  const deleteFoodSet = async (id) => {
    setFoodSets((prev) => prev.filter((s) => s.id !== id));
    if (connected) await deleteRow("food_sets", id);
  };

  // ---- Wedding Packages ------------------------------------------------
  const saveWeddingPackage = async (pkg) => {
    setWeddingPackages((prev) => {
      const exists = prev.some((p) => p.id === pkg.id);
      return exists ? prev.map((p) => (p.id === pkg.id ? pkg : p)) : [...prev, pkg];
    });
    if (connected) await upsertRow("wedding_packages", toDbWeddingPkg(pkg));
  };
  const deleteWeddingPackage = async (id) => {
    setWeddingPackages((prev) => prev.filter((p) => p.id !== id));
    if (connected) await deleteRow("wedding_packages", id);
  };

  // ---- Pricing items (add-ons + furniture) -----------------------------
  const savePricingItem = async (item) => {
    setPricingItems((prev) => {
      const exists = prev.some((i) => i.id === item.id);
      return exists ? prev.map((i) => (i.id === item.id ? item : i)) : [...prev, item];
    });
    if (connected) await upsertRow("pricing_items", item);
  };
  const deletePricingItem = async (id) => {
    setPricingItems((prev) => prev.filter((i) => i.id !== id));
    if (connected) await deleteRow("pricing_items", id);
  };

  // ---- Settings (rates, staffing, travel zones, themes, etc.) -----------
  const saveSetting = async (key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
    if (connected) await upsertRow("settings", { id: key, value });
  };

  // ---- Blocked dates -----------------------------------------------------
  const addBlockedDate = async (date, reason) => {
    const row = { id: date, reason: reason || "" };
    setBlockedDates((prev) => [...prev.filter((d) => d.id !== date), row]);
    if (connected) await upsertRow("blocked_dates", row);
  };
  const removeBlockedDate = async (date) => {
    setBlockedDates((prev) => prev.filter((d) => d.id !== date));
    if (connected) await deleteRow("blocked_dates", date);
  };

  const { addonCategories, furnitureOptions } = groupPricingItems(pricingItems);

  const value = {
    loading,
    connected,
    refresh: load,
    foodSets,
    weddingPackages,
    pricingItems,
    addonCategories,
    furnitureOptions,
    settings,
    blockedDates,
    saveFoodSet,
    deleteFoodSet,
    saveWeddingPackage,
    deleteWeddingPackage,
    savePricingItem,
    deletePricingItem,
    saveSetting,
    addBlockedDate,
    removeBlockedDate,
  };

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useContent() {
  const ctx = useContext(ContentContext);
  if (!ctx) throw new Error("useContent must be used within a ContentProvider");
  return ctx;
}
