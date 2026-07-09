import ScrollZoomHero from "@/components/ScrollZoomHero";
import SiteHeader from "@/components/SiteHeader";
import PlanConfigurator from "@/components/PlanConfigurator";
import SampleMenu from "@/components/SampleMenu";
import DishConstructor from "@/components/DishConstructor";
import HowItWorks from "@/components/HowItWorks";
import WaitlistForm from "@/components/WaitlistForm";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <ScrollZoomHero />
        <PlanConfigurator />
        <SampleMenu />
        <DishConstructor />
        <HowItWorks />
        <WaitlistForm />
      </main>
      <Footer />
    </>
  );
}
