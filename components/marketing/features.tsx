import { Accent, SectionHeading } from './heading';
import { WidgetPlayground } from './widget-playground';

const Features = () => {
  return (
    <section id='features'>
      <div className='mx-auto max-w-6xl px-4 py-24 sm:px-6 lg:py-32'>
        <SectionHeading
          title={
            <>
              One widget for <Accent>every kind of feedback</Accent>
            </>
          }
        >
          These are the forms your visitors get. Try one, then change the color
          and corners to match your brand.
        </SectionHeading>
        <WidgetPlayground />
      </div>
    </section>
  );
};

export default Features;
