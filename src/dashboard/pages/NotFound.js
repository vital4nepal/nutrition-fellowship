import { t } from '../../i18n/index.js';
import { Link } from "react-router-dom";
import { Button } from "../components/ui/button";
import PageWrapper from "../components/layout/PageWrapper";
import { usePageTitle } from "../hooks/usePageTitle";
import { dashboardPath } from "../lib/paths";

const NotFound = () => {
  usePageTitle(t('pageNotFound'));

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
