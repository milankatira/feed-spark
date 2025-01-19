import * as React from 'react';
import { Bug, Star, MessageSquare, Mail, HelpCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { FormField } from '@prisma/client';

interface FormFieldData {
  id: string;
  label: string;
  type: 'TEXT' | 'EMAIL' | 'TEXTAREA' | 'RATING' | 'IMAGE' | 'URL';
  placeholder?: string;
  required?: boolean;
  url?: string;
}

interface SectionData {
  id: string;
  title: string;
  description: string;
  enabled: boolean;
  formFields: FormFieldData[];
  type: 'GENERAL_FEEDBACK' | 'REPORT_BUG' | 'FEATURE_REQUEST' | 'CONTACT_US';
}

interface FeedbackPageProps {
  sections: SectionData[];
}

// ✅ Icon Mapper
const iconMapper: Record<string, React.ReactNode> = {
  'General Feedback': <MessageSquare className='w-5 h-5' />,
  'Report a Bug': <Bug className='w-5 h-5' />,
  'Request a Feature': <Star className='w-5 h-5' />,
  'Contact Us': <Mail className='w-5 h-5' />,
  default: <HelpCircle className='w-5 h-5' />,
};

// ✅ Color Mapper
const colorMapper: Record<string, string> = {
  'General Feedback':
    'bg-gray-100 dark:bg-gray-800 dark:text-gray-100 text-gray-600 hover:bg-gray-200',
  'Report a Bug':
    'bg-gray-100  dark:bg-gray-800 dark:text-gray-100  text-gray-600 hover:bg-gray-200',
  'Request a Feature':
    'bg-gray-100  dark:bg-gray-800 dark:text-gray-100  text-gray-600 hover:bg-gray-200',
  'Contact Us':
    'bg-gray-100  dark:bg-gray-800 dark:text-gray-100  text-gray-600 hover:bg-gray-200',
  default:
    'bg-gray-100  dark:bg-gray-800 dark:text-gray-100  text-gray-600 hover:bg-gray-200',
};

export default function FeedbackPage({ sections }: FeedbackPageProps) {
  const [open, setOpen] = React.useState(false);
  const [activeSection, setActiveSection] = React.useState<SectionData | null>(
    null
  );

  const handleSectionClick = (section: SectionData) => {
    // Check if the section is "Contact Us" with only a URL field
    if (
      section.title === 'Contact Us' &&
      section.formFields.length === 1 &&
      section.formFields[0].type === 'URL' &&
      section.formFields[0].url
    ) {
      // Open the URL in a new tab
      window.open(section.formFields[0].url, '_blank');
      return; // Prevent the modal from opening
    }

    // Open the modal for other sections
    setActiveSection(section);
    setOpen(true);
  };

  return (
    <div className='p-6'>
      <Card className='max-w-md mx-auto rounded-2xl shadow-lg p-6'>
        <h1 className='text-lg font-semibold mb-6'>Give Us Your Feedback</h1>

        <div className=''>
          {sections.map((section) => (
            <div
              key={section.id}
              onClick={() => handleSectionClick(section)}
              className={`flex items-center p-3 cursor-pointer rounded-xl transition-transform gap-4 hover:bg-gray-100 dark:hover:bg-gray-900`}
            >
              <SectionIcon title={section.title} />
              <div>
                <h3 className='font-medium'>{section.title}</h3>
                <p className='text-sm '>{section.description}</p>
              </div>
            </div>
          ))}
        </div>

        <p className='text-xs text-center  mt-4'>Powered by PLG OS</p>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className='max-w-md p-6 rounded-xl'>
          {activeSection && <DynamicForm section={activeSection} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ✅ Dynamic Icon Component
function SectionIcon({ title }: { title: string }) {
  const icon = iconMapper[title] || iconMapper.default;
  const colorClass = colorMapper[title] || colorMapper.default;

  return (
    <div
      className={`w-10 h-10 flex items-center justify-center rounded-full ${colorClass}`}
    >
      {icon}
    </div>
  );
}

function FormWrapper({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className='space-y-6'>
      <h2 className='text-xl font-semibold'>{title}</h2>
      <p className='text-gray-500'>{description}</p>
      <form className='space-y-4'>{children}</form>
    </div>
  );
}

function InputField({
  label,
  placeholder,
  type = 'text',
}: {
  label: string;
  placeholder: string;
  type?: string;
}) {
  return (
    <div className='space-y-1'>
      <Label>{label}</Label>
      <Input type={type} placeholder={placeholder} />
    </div>
  );
}

function TextareaField({
  label,
  placeholder,
}: {
  label: string;
  placeholder: string;
}) {
  return (
    <div className='space-y-1'>
      <Label>{label}</Label>
      <Textarea placeholder={placeholder} />
    </div>
  );
}

function SubmitButton() {
  return (
    <Button type='submit' className='w-full'>
      Submit
    </Button>
  );
}

// ✅ Forms for Each Section
function GeneralFeedbackForm() {
  return (
    <FormWrapper
      title='General Feedback'
      description='Please share your feedback below.'
    >
      <InputField label='Your Name' placeholder='Enter your name' />
      <InputField
        label='Your Email'
        placeholder='Enter your email'
        type='email'
      />
      <TextareaField
        label='Your Feedback'
        placeholder='Share your feedback here...'
      />
      <SubmitButton />
    </FormWrapper>
  );
}

function BugReportForm() {
  return (
    <FormWrapper
      title='Report a Bug'
      description='Help us improve by reporting bugs.'
    >
      <InputField label='Bug Title' placeholder='Enter bug title' />
      <TextareaField
        label='Bug Description'
        placeholder='Describe the bug in detail'
      />
      <SubmitButton />
    </FormWrapper>
  );
}

function FeatureRequestForm() {
  return (
    <FormWrapper
      title='Request a Feature'
      description='Suggest a new feature for us.'
    >
      <InputField label='Feature Title' placeholder='Enter feature title' />
      <TextareaField
        label='Feature Description'
        placeholder='Describe the feature idea'
      />
      <SubmitButton />
    </FormWrapper>
  );
}

function ContactUsForm() {
  return (
    <FormWrapper title='Contact Us' description="We'd love to hear from you!">
      <InputField label='Your Name' placeholder='Enter your name' />
      <InputField
        label='Your Email'
        placeholder='Enter your email'
        type='email'
      />
      <TextareaField label='Your Message' placeholder='How can we help you?' />
      <SubmitButton />
    </FormWrapper>
  );
}

// ✅ Dynamic Form Generation
function DynamicForm({ section }: { section: SectionData }) {
  return (
    <FormWrapper title={section.title} description={section.description}>
      {section.formFields.map((field) => (
        <DynamicField key={field.id} field={field} />
      ))}
      <SubmitButton />
    </FormWrapper>
  );
}

// ✅ Dynamic Field Generator
function DynamicField({ field }: { field: FormFieldData }) {
  switch (field.type) {
    case 'TEXT':
    case 'EMAIL':
      return (
        <InputField
          label={field.label}
          placeholder={field.placeholder || ''}
          type={field.type.toLowerCase()}
        />
      );
    case 'TEXTAREA':
      return (
        <TextareaField
          label={field.label}
          placeholder={field.placeholder || ''}
        />
      );
    case 'URL':
      return (
        <div className='space-y-1'>
          <Label>{field.label}</Label>
          <a href={field.url} target='_blank' rel='noopener noreferrer'>
            {field.url}
          </a>
        </div>
      );
    default:
      return null;
  }
}
