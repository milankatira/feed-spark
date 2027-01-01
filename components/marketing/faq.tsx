import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Accent, SectionHeading } from './heading';
import { Reveal } from './reveal';

const QUESTIONS = [
  {
    question: 'Is it really free?',
    answer:
      'Yes, while FeedSpark is in beta. You don’t need a credit card to sign up. We plan to add paid plans later.',
  },
  {
    question: 'Which sites does the widget work on?',
    answer:
      'Any site where you can add HTML and a script tag. Copy the snippet from your form’s Code tab and paste it before the closing body tag.',
  },
  {
    question: 'Do my visitors need an account?',
    answer: 'No. They open the widget, fill in the form and send it.',
  },
  {
    question: 'Can I change the questions?',
    answer:
      'Yes. Edit, add or remove fields in any section, and turn off sections you don’t need. Publish when you’re ready.',
  },
  {
    question: 'Can I get my data out?',
    answer:
      'Yes. Pick a date range on the Insight page and export the responses to CSV.',
  },
];

export function Faq() {
  return (
    <section id='faq'>
      <div className='mx-auto grid max-w-6xl gap-10 px-4 py-24 sm:px-6 lg:grid-cols-5 lg:gap-16 lg:py-32'>
        <div className='lg:col-span-2'>
          <SectionHeading
            title={
              <>
                Questions, <Accent>answered</Accent>
              </>
            }
          />
        </div>
        <Reveal className='lg:col-span-3'>
          <Accordion type='single' collapsible className='space-y-3'>
            {QUESTIONS.map(({ question, answer }) => (
              <AccordionItem
                key={question}
                value={question}
                className='rounded-2xl border bg-card px-5 shadow-[inset_0_1px_0_hsl(0_0%_100%/0.06)] transition-colors duration-200 hover:border-foreground/25 sm:px-6'
              >
                <AccordionTrigger className='rounded-md py-5 text-left text-lg font-medium hover:no-underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring'>
                  {question}
                </AccordionTrigger>
                <AccordionContent
                  keepInPage
                  className='max-w-prose pb-5 text-base text-muted-foreground'
                >
                  {answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Reveal>
      </div>
    </section>
  );
}
