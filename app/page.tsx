import ScrollExperience from "@/components/ScrollExperience";
import DigitalEntity from "@/components/DigitalEntity";
import FeaturedProjects from "@/components/FeaturedProjects";
import PortfolioContinuation from "@/components/PortfolioContinuation";

export default function Home() {
  return (
    <main className="next-page">
      <ScrollExperience />
      <DigitalEntity />
      <FeaturedProjects />
      <PortfolioContinuation />
    </main>
  );
}
