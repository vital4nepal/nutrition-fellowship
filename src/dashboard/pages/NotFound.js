import { Link } from "react-router-dom";
import { Button } from "../components/ui/button";
import PageWrapper from "../components/layout/PageWrapper";
import { useDocumentTitle } from "../../components/ui";
import { dashboardPath } from "../lib/paths";

const NotFound = () => {
  // No description here: a description also sets a canonical link, and a missing page needs none.
  useDocumentTitle("Page not found | NutriPulse Nepal");

  return (
    <PageWrapper title="Page not found">
      <p className="mb-6 text-muted">This page does not exist or has moved.</p>
      <Button asChild size="lg">
        <Link to={dashboardPath()}>Back to the dashboard</Link>
      </Button>
    </PageWrapper>
  );
};

export default NotFound;
