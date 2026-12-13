export { viewport } from "../SiteLayout";
import SiteLayout, { metadataFor } from "../SiteLayout";

export const metadata = metadataFor(false);

export default function Layout({ children }: { children: React.ReactNode }) {
  return <SiteLayout fa={false}>{children}</SiteLayout>;
}
