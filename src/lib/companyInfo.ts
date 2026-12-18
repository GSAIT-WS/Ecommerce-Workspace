/** Registered company details shown in every contact area of the site. */
export const COMPANY_NAME = "Giri Sree Agro Industries Private Limited";

export const COMPANY_ADDRESS_LINES = [
  "Door No.20-838, Kanakadurga Street, Revenue Ward-8",
  "Near Sivalayam, Vijayawada (Rural), NTR District",
  "Andhra Pradesh - 520007",
] as const;

/** Single-line form, e.g. for sentences and aria labels. */
export const COMPANY_ADDRESS_ONE_LINE = COMPANY_ADDRESS_LINES.join(", ");
