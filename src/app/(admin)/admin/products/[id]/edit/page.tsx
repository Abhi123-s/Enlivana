import { PageHeader } from "@/components/dashboard/Shell";
import { ProductForm } from "@/components/dashboard/ProductForm";

export default async function AdminEditArtwork({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <>
      <PageHeader title="Edit artwork" />
      <ProductForm id={Number(id)} />
    </>
  );
}
