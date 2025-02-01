import Wrapper from '@/components/global/wrapper';
import Analysis from '@/components/marketing/analysis';
import CTA from '@/components/marketing/cta';
import Features from '@/components/marketing/features';
import { Footer } from '@/components/marketing/footer';
import Hero from '@/components/marketing/hero';
import Integration from '@/components/marketing/integration';
import { Header } from '@/components/marketing/navbar';
import Pricing from '@/components/marketing/pricing';
import { WhyChooseUs } from '@/components/marketing/why-choose-us';
import Testimonials from '@/components/marketing/testimonials';
import HowItWorks from '@/components/marketing/how-it-works';
import UseCases from '@/components/marketing/use-cases';

const HomePage = () => {
  return (
    <>
      <Wrapper className='pt-20 relative'>
        <Header />
        <Hero />
        <WhyChooseUs />
        <Features />
        <HowItWorks />
        <Analysis />
        <UseCases />
        <Integration />
        <Testimonials />
        <Pricing />
        <CTA />
      </Wrapper>
      <Footer />
    </>
  );
};

export default HomePage;
