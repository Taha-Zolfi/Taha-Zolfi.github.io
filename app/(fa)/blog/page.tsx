import { Journal, journalMetadata } from "@/components/blog/Journal";

export const metadata = journalMetadata(true);

export default function Page() {
  return <Journal fa={true} />;
}
