import { ApplicationDetails } from "../application/ApplicationReview";
import { EmptyState } from "../ui/States";
import { Button } from "../ui/primitives";
import type { DashboardContext } from "./types";

export function ApplicantDetails({
  draft,
  domain,
  submitted,
  title,
}: DashboardContext & { title: string }) {
  return (
    <div className="panel">
      <h2>{title}</h2>
      {draft ? (
        <ApplicationDetails domain={domain?.name} values={draft.values} />
      ) : (
        <EmptyState>No local application found.</EmptyState>
      )}
      {!submitted && (
        <Button href={domain ? "/apply/" + domain.code : "/domains"}>
          Start or edit application
        </Button>
      )}
    </div>
  );
}
export function MyApplication(props: DashboardContext) {
  return <ApplicantDetails {...props} title="Application details" />;
}
