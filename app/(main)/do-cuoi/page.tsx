import { CornerPage, cornerMetadata, type CornerPageProps } from "@/features/products/corner-page";

export const dynamic = "force-dynamic";

export const generateMetadata = () => cornerMetadata("do-cuoi");

export default function Page(props: CornerPageProps) {
  return <CornerPage id="do-cuoi" {...props} />;
}
