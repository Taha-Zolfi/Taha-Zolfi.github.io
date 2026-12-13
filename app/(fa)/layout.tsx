export { viewport } from "../SiteLayout";
import SiteLayout, { metadataFor } from "../SiteLayout";

export const metadata = metadataFor(true);

export default function Layout({ children }: { children: React.ReactNode }) {
  return <SiteLayout fa>{children}</SiteLayout>;
}
