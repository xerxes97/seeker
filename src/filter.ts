export const KEYWORDS: string[] = [
  "hiring",
  "job",
  "vacancy",
  "we are looking",
  "opening",
  "job opportunity",
  "join our team",
  "we're hiring",
  "career opportunity",
  "remote work",
  "full-time",
  "part-time",
  "empleo",
  "vacante",
  "buscamos",
  "contratando",
  "búsqueda",
];

export const filterPosts = (text: string): boolean => {
  const lowerText = text.toLowerCase();
  return KEYWORDS.some(keyword => lowerText.includes(keyword.toLowerCase()));
};

export const extractKeywords = (text: string): string[] => {
  const lowerText = text.toLowerCase();
  return KEYWORDS.filter(keyword => lowerText.includes(keyword.toLowerCase()));
};