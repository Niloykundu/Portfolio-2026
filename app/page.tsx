import {
  getAboutSettings,
  getContactSettings,
  getExperienceSettings,
  getFooterSettings,
  getHeroSettings,
  getPortfolioSections,
} from "@/lib/portfolio-queries";
import Navbar from "@/components/portfolio/Navbar";
import Hero from "@/components/portfolio/Hero";
import ToolsStrip from "@/components/portfolio/ToolsStrip";
import WorkSection from "@/components/portfolio/WorkSection";
import AboutSection from "@/components/portfolio/AboutSection";
import ExperienceSection from "@/components/portfolio/ExperienceSection";
import ContactSection from "@/components/portfolio/ContactSection";
import Footer from "@/components/portfolio/Footer";
import WelcomePickerModal from "@/components/portfolio/WelcomePickerModal";

export const dynamic = "force-dynamic";

export default async function PortfolioPage() {
  const [hero, about, exp, contact, footer, { graphic, video, blender }] =
    await Promise.all([
      getHeroSettings(),
      getAboutSettings(),
      getExperienceSettings(),
      getContactSettings(),
      getFooterSettings(),
      getPortfolioSections(),
    ]);

  return (
    <div className="min-h-screen bg-bg text-primary">
      <WelcomePickerModal />
      <Navbar name={hero.editorName} />
      <main>
        <Hero
          name={hero.editorName}
          headline={hero.headline}
          bio={hero.subheadline}
          portrait={hero.heroImageUrl}
          available={hero.availabilityStatus}
          availabilityText={hero.availabilityText}
          primaryCtaText={hero.ctaPrimaryText}
          secondaryCtaText={hero.ctaSecondaryText}
        />
        <ToolsStrip />
        <WorkSection
          graphicItems={graphic}
          videoItems={video}
          blenderItems={blender}
        />
        <AboutSection
          heading={about.heading}
          bio={about.bio}
          tools={about.tools}
        />
        <ExperienceSection items={exp.items} stats={exp.stats} />
        <ContactSection
          headline={contact.headline}
          subtitle={contact.subtitle}
          email={contact.email}
        />
      </main>
      <Footer
        name={hero.editorName}
        tagline={footer.tagline}
        links={footer.links}
      />
    </div>
  );
}
