/** Popular RU given names for booking name autocomplete (datalist). */
export const RUSSIAN_GIVEN_NAMES = [
  "Александр",
  "Александра",
  "Алексей",
  "Алина",
  "Алиса",
  "Анастасия",
  "Анна",
  "Антон",
  "Артём",
  "Валерия",
  "Василий",
  "Виктория",
  "Владимир",
  "Владислав",
  "Галина",
  "Георгий",
  "Даниил",
  "Дарья",
  "Денис",
  "Дмитрий",
  "Евгений",
  "Евгения",
  "Егор",
  "Екатерина",
  "Елена",
  "Елизавета",
  "Иван",
  "Игорь",
  "Илья",
  "Ирина",
  "Кирилл",
  "Ксения",
  "Лариса",
  "Людмила",
  "Максим",
  "Маргарита",
  "Марина",
  "Мария",
  "Михаил",
  "Надежда",
  "Наталья",
  "Никита",
  "Николай",
  "Оксана",
  "Олег",
  "Ольга",
  "Павел",
  "Полина",
  "Роман",
  "Светлана",
  "Сергей",
  "София",
  "Татьяна",
  "Тимофей",
  "Ульяна",
  "Фёдор",
  "Юлия",
  "Юрий",
  "Яна",
] as const;

/** Capitalize first letter of each whitespace-separated word (RU-friendly). */
export function capitalizeName(value: string): string {
  return value
    .split(/(\s+)/)
    .map((part) => {
      if (/^\s+$/.test(part) || part.length === 0) return part;
      return part.charAt(0).toLocaleUpperCase("ru-RU") + part.slice(1);
    })
    .join("");
}

export function suggestRussianNames(query: string, limit = 8): string[] {
  const q = query.trim().toLocaleLowerCase("ru-RU");
  if (q.length < 1) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const name of RUSSIAN_GIVEN_NAMES) {
    if (seen.has(name)) continue;
    if (name.toLocaleLowerCase("ru-RU").startsWith(q)) {
      seen.add(name);
      out.push(name);
      if (out.length >= limit) break;
    }
  }
  return out;
}
