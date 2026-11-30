import { Link } from "react-router-dom";
import { Button } from "../components/ui/button";
import PageWrapper from "../components/layout/PageWrapper";
import { usePageTitle } from "../hooks/usePageTitle";
import { dashboardPath } from "../lib/paths";

const NotFound = () => {
  usePageTitle("Page not found");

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
