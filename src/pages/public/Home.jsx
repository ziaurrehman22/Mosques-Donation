import Hero from '../../components/home/Hero';
import Statistics from '../../components/home/Statistics';
import FeaturedRequirements from '../../components/home/FeaturedRequirements';
import FeaturedMosques from '../../components/home/FeaturedMosques';
import HowItWorksSection from '../../components/home/HowItWorksSection';
import WhyChooseUs from '../../components/home/WhyChooseUs';
import CallToAction from '../../components/home/CallToAction';
import { useMosques } from '../../hooks/useMosques';
import { useDonations } from '../../hooks/useDonations';

export default function Home() {
  const { mosques, requirements } = useMosques();
  const { totalDonatedAll } = useDonations();
  return (
    <>
      <Hero stats={{ verifiedMosques: mosques.filter((m) => m.verified).length }} />
      <Statistics
        mosqueCount={mosques.length}
        activeReqCount={requirements.filter((r) => r.status === 'Active').length}
        totalDonations={totalDonatedAll}
        completedCount={requirements.filter((r) => r.status === 'Completed').length}
      />
      <FeaturedRequirements requirements={requirements} mosques={mosques} />
      <FeaturedMosques mosques={mosques} requirements={requirements} />
      <HowItWorksSection />
      <WhyChooseUs />
      <CallToAction />
    </>
  );
}
