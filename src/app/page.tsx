import { CinematicHero } from "../components/ui/cinematic-landing-hero";

export default function HomePage() {
  return (
    <div className="overflow-x-hidden w-full min-h-screen">
      <CinematicHero
        brandName="J Nova"
        tagline1="Design & build"
        tagline2="products that ship."
        cardHeading="Web, mobile, and games."
        cardDescription={
          <>
            <span className="text-white font-semibold">J Nova Systems</span> partners with
            founders on product design and engineering across web apps, mobile apps, and
            game experiences — from first concept to production delivery.
          </>
        }
        metricValue={50}
        metricLabel="Projects"
        ctaHeading="Start your build."
        ctaDescription="Tell us about the product you want to ship. We’ll map design, engineering, and delivery into one engagement."
      />
    </div>
  );
}
