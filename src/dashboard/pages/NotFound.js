import { t } from '../../i18n/index.js';
import { Link } from "react-router-dom";
import { Button } from "../components/ui/button";
import PageWrapper from "../components/layout/PageWrapper";
import { useDocumentTitle } from "../../components/ui";
import { dashboardPath } from "../lib/paths";

const NotFound = () => {
  // No description: a missing page must not claim a canonical address.
  useDocumentTitle(`${t('pageNotFound')} | NutriPulse Nepal`);

  return (
    <PageWrapper title={t('pageNotFound')}>
      <p className="mb-6 text-muted">{t('thisPageDoesNotExistOrHas')}</p>
      <Button asChild size="lg">
        <Link to={dashboardPath()}>{t('backToTheDashboard')}</Link>
      </Button>
    </PageWrapper>
  );
};

export default NotFound;
