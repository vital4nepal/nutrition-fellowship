// The email address of the provincial health office for each region in regionsData.js.
// Each address comes from the contact details on the office's own website (the site is in the comment).
// Keep the keys equal to the region names. tests/authorities.mjs fails when a region has no address.
export const authorityEmails = {
  "Province 1": "info.moh@koshi.gov.np", // Ministry of Health, Koshi: moh.koshi.gov.np
  "Province 2": "info.mohp@madhesh.gov.np", // Ministry of Health and Population, Madhesh: mohp.madhesh.gov.np
  Bagmati: "moh@bagamati.gov.np", // Ministry of Health and Population, Bagmati: moh.bagamati.gov.np
  Gandaki: "mohp.gandaki@gmail.com", // Ministry of Health and Population, Gandaki: moh.gandaki.gov.np
  Lumbini: "mohp.lumbini@gmail.com", // Ministry of Health and Population, Lumbini: mohp.lumbini.gov.np
  Karnali: "mosdsurkhet@gmail.com", // Ministry of Social Development (health), Karnali: mosd.karnali.gov.np
  Sudurpashchim: "hd@sudurpashchim.gov.np", // Health Directorate, Sudurpashchim: hd.sudurpashchim.gov.np
};
