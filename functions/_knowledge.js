// Facts the chat may quote, each with its source. Not a route: it has no onRequest handler.
// The numbers come from src/data/anemia.js. Add a fact only after you read it in the source.
import { NDHS_URL, chartFacts, chartIds } from '../src/data/anemia';

export { chartIds };

export const KNOWLEDGE = `
SOURCE A: Nepal Demographic and Health Survey 2022, Key Indicators Report, Table 14 and section 3.13. ${NDHS_URL}

CHILD ANEMIA, children 6 to 59 months, NDHS 2022 (source A)
- Stages by hemoglobin (altitude adjusted): mild 10.0 to 10.9 g/dL, moderate 7.0 to 9.9 g/dL, severe below 7.0 g/dL. Any anemia is below 11.0 g/dL.
- 43.4% of children are anemic. 2,344 children were tested.
- Trend: 48% in 2006, 53% in 2016, 43% in 2022. The trend was not steady.
- By sex: male 43.9%, female 42.7%. By residence: urban 43.7%, rural 42.7%. These gaps are small.
- Anemia is not highest in the poorest group.

CHARTS the chat can draw (same numbers)
${chartFacts()}

POLICIES ON ANEMIA IN NEPAL
- The Multisectoral Nutrition Plan III (MSNP III) covers 2023 to 2030 and guides the national nutrition program. Source: https://www.unicef.org/nepal/nutrition
- MSNP actions include multiple micronutrient powder for children 6 to 23 months and iron-folic acid for women and adolescent girls. Source: a government slide deck, https://www.slideshare.net/slideshow/national-nutrition-program/128756798
- Iron-folic acid for pregnant and postpartum women has been supplied since 1998. A case study says the universal policy was not fully carried out. Source: https://www.SPRING-nutrition.org/sites/default/files/a2z_materials/reducinganemianepal.pdf
- Deworming tablets are given to children 12 to 59 months twice a year. Source: https://www.SPRING-nutrition.org/sites/default/files/a2z_materials/reducinganemianepal.pdf
- A 2026 country profile says Nepal has no national anemia protocol on multiple micronutrient supplements, and they are not on the Essential Medicines List. Source: https://hmhb.micronutrientforum.org/wp-content/uploads/2026/04/NEPAL-CP_15APR2026_FINAL.pdf
- Nobody has read the MSNP III text for this list. For exact targets, ask the National Planning Commission or the Ministry of Health and Population.
`.trim();
