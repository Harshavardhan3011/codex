import { PageContainer } from "../components/layout/PageContainer";
import { PublicLayout } from "../components/layout/PublicLayout";
import { Button, Title } from "../components/ui/primitives";

export default function NotFound() {
  return (
    <PublicLayout>
      <PageContainer>
        <Title title="Page not found" />
        <Button href="/">Back to home</Button>
      </PageContainer>
    </PublicLayout>
  );
}
