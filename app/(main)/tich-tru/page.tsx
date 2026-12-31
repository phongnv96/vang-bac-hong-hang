import { CornerPage, cornerMetadata, type CornerPageProps } from "@/features/products/corner-page";

export const dynamic = "force-dynamic";

export const generateMetadata = () => cornerMetadata("tich-tru");

export default function Page(props: CornerPageProps) {
  return <CornerPage id="tich-tru" {...props} />;
}
