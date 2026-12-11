import { PageHeader } from "@/components/dashboard/Shell";
import { ProductForm } from "@/components/dashboard/ProductForm";

export default function AdminNewArtwork() {
  return (
    <>
      <PageHeader title="Add artwork" subtitle="Save a draft, add photos, then publish." />
      <ProductForm />
    </>
  );
}
