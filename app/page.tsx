import { siteInfo } from "@/lib/portfolio-data";
import Navbar from "@/components/portfolio/Navbar";
import Hero from "@/components/portfolio/Hero";
import ToolsStrip from "@/components/portfolio/ToolsStrip";
import WorkSection from "@/components/portfolio/WorkSection";
import AboutSection from "@/components/portfolio/AboutSection";
import ExperienceSection from "@/components/portfolio/ExperienceSection";
import ContactSection from "@/components/portfolio/ContactSection";
import Footer from "@/components/portfolio/Footer";

export default function PortfolioPage() {
  return (
    <div className="min-h-screen bg-bg text-primary">
      <Navbar name={siteInfo.name} />
      <main>
        <Hero
          name={siteInfo.name}
          bio={siteInfo.bio}
          portrait={siteInfo.portrait}
          available={siteInfo.available}
        />
        <ToolsStrip />
        <WorkSection />
        <AboutSection bio={siteInfo.aboutBio} />
        <ExperienceSection />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
}
