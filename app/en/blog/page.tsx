import { Journal, journalMetadata } from "@/components/blog/Journal";

export const metadata = journalMetadata(false);

export default function Page() {
  return <Journal fa={false} />;
}
