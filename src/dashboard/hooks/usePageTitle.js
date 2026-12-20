import { useDocumentTitle } from "../../components/ui";

const BRAND = "NutriPulse Nepal";

// The site hook also restores the home title when the visitor leaves the page.
export const usePageTitle = (name) => {
  useDocumentTitle(
    `${name} | ${BRAND}`,
    `${name} in ${BRAND}, the Nutrition Fellowship dashboard of nutrition data for Nepal.`
  );
};
