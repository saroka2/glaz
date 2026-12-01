import type { CityId } from "@/lib/types";

export function filterByCity<T extends { city_id: CityId | "all" }>(
  items: T[],
  cityId: CityId,
) {
  return items.filter((item) => item.city_id === "all" || item.city_id === cityId);
}

export function formatPrice(price: number | null) {
  if (price === null || Number.isNaN(price)) {
    return "Цена по запросу";
  }
  return new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
    maximumFractionDigits: 0,
  }).format(price);
}
