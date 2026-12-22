import { DashboardShot } from './dashboard-shot';
import { Accent, SectionHeading } from './heading';

const Responses = () => {
  return (
    <section>
      <div className='mx-auto max-w-6xl px-4 py-24 sm:px-6 lg:py-32'>
        <SectionHeading
          title={
            <>
              Read every response <Accent>in one place</Accent>
            </>
          }
        >
          Filter responses by date and export them to CSV.
        </SectionHeading>
        <DashboardShot />
        <p className='mt-4 text-sm text-muted-foreground'>
          The FeedSpark dashboard, with example data.
        </p>
      </div>
    </section>
  );
};

export default Responses;
