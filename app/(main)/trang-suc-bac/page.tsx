import { CornerPage, cornerMetadata, type CornerPageProps } from "@/features/products/corner-page";

export const dynamic = "force-dynamic";

export const generateMetadata = () => cornerMetadata("trang-suc-bac");

export default function Page(props: CornerPageProps) {
  return <CornerPage id="trang-suc-bac" {...props} />;
}
