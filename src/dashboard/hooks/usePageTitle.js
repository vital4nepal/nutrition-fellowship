import { useDocumentTitle } from "../../components/ui";
import { t } from "../../i18n/index.js";

const BRAND = "NutriPulse Nepal";

// The site hook also restores the home title when the visitor leaves the page.
// A description gives each dashboard page its own snippet and canonical link instead of the home ones.
export const usePageTitle = (name) => {
  useDocumentTitle(`${name} | ${BRAND}`, t("dashboardPageDescription").replace("{page}", name));
};
