import ScrollExperience from "@/components/ScrollExperience";
import DigitalEntity from "@/components/DigitalEntity";
import FeaturedProjects from "@/components/FeaturedProjects";
import PortfolioContinuation from "@/components/PortfolioContinuation";

export default function Home({ fa }: { fa: boolean }) {
  return (
    <main className="next-page">
      <ScrollExperience fa={fa} />
      <DigitalEntity fa={fa} />
      <FeaturedProjects fa={fa} />
      <PortfolioContinuation fa={fa} />
    </main>
  );
}
