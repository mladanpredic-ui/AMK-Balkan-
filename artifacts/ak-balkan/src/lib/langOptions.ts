export const langOptions = [
  { code: "sr", label: "SR", flag: "rs" },
  { code: "de", label: "DE", flag: "de" },
  { code: "en", label: "EN", flag: "gb" },
  { code: "fr", label: "FR", flag: "fr" },
  { code: "ru", label: "RU", flag: "ru" },
];

export const flagUrl = (flag: string) =>
  `https://flagcdn.com/20x15/${flag}.png`;
