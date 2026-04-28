"use strict";
(() => {
  // src/filter.ts
  var KEYWORDS = [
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
    "b\xFAsqueda"
  ];
  var filterPosts = (text) => {
    const lowerText = text.toLowerCase();
    return KEYWORDS.some((keyword) => lowerText.includes(keyword.toLowerCase()));
  };
  var extractKeywords = (text) => {
    const lowerText = text.toLowerCase();
    return KEYWORDS.filter((keyword) => lowerText.includes(keyword.toLowerCase()));
  };
})();
