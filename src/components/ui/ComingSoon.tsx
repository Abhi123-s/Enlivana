import { Card, EmptyState } from "./Kit";

/** For screens whose backend has not been built yet. */
export function ComingSoon({ title, phase }: { title: string; phase: number }) {
  return (
    <Card>
      <EmptyState icon="box" title={`${title}: coming soon`} message={`This arrives with phase ${phase} of Enlivana.`} />
    </Card>
  );
}
