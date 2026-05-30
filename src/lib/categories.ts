export const CATEGORY_LABELS: Record<string, string> = {
  tula: "Tula",
  maikling_kuwento: "Maikling Kuwento",
  sanaysay: "Sanaysay",
  nobela: "Nobela",
  dula: "Dula",
  talumpati: "Talumpati",
  iba_pa: "Iba pa",
};
export const CATEGORIES = Object.keys(CATEGORY_LABELS) as Array<keyof typeof CATEGORY_LABELS>;
