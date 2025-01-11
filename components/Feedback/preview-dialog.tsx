'use client';

import * as React from 'react';
import { Bug, Star, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';

interface Section {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
}

const sections: Section[] = [
  {
    id: 'general-feedback',
    title: 'General Feedback',
    description: 'Give general feedback on this page',
    icon: (
      <div className="w-8 h-8 rounded-lg  flex items-center justify-center">
        <MessageSquare className="w-4 h-4" />
      </div>
    ),
  },
  {
    id: 'bug-report',
    title: 'Report a Bug',
    description: "Let us know what's broken",
    icon: (
      <div className="w-8 h-8 rounded-lg  flex items-center justify-center">
        <Bug className="w-4 h-4" />
      </div>
    ),
  },
  {
    id: 'feature-request',
    title: 'Request a Feature',
    description: 'Tell us how we can improve',
    icon: (
      <div className="w-8 h-8 rounded-lg  flex items-center justify-center">
        <Star className="w-4 h-4" />
      </div>
    ),
  },
];

export default function FeedbackPage() {
  const [open, setOpen] = React.useState(false);
  const [activeSection, setActiveSection] = React.useState<string | null>(null);

  const handleSectionClick = (sectionId: string) => {
    setActiveSection(sectionId);
    setOpen(true);
  };

  const renderSectionForm = () => {
    switch (activeSection) {
      case 'general-feedback':
        return <GeneralFeedbackForm />;
      case 'bug-report':
        return <BugReportForm />;
      case 'feature-request':
        return <FeatureRequestForm />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen  p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-semibold mb-6">Give Us Your Feedback</h1>

        {/* Sections Displayed Outside Modal */}
        <div className=" grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 flex flex-col">
          {sections.map((section) => (
            <Card
              key={section.id}
              className="p-4 flex items-start gap-4 cursor-pointer hover:shadow-lg transition"
              onClick={() => handleSectionClick(section.id)}
            >
              {section.icon}
              <div>
                <h3 className="font-medium">{section.title}</h3>
                <p className="text-sm text-gray-500">{section.description}</p>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Modal for Forms */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg p-6  rounded-xl">
          {renderSectionForm()}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function GeneralFeedbackForm() {
  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">General Feedback</h2>
      <p className="text-gray-500">Please share your feedback below.</p>

      <form className="space-y-4">
        <InputField label="Your Name" placeholder="Enter your name" />
        <InputField label="Your Email" placeholder="Enter your email" type="email" />
        <TextareaField label="Your Feedback" placeholder="Share your feedback here..." />
        <SubmitButton />
      </form>
    </div>
  );
}

function BugReportForm() {
  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">Report a Bug</h2>
      <p className="text-gray-500">Help us improve by reporting bugs.</p>

      <form className="space-y-4">
        <InputField label="Bug Title" placeholder="Enter bug title" />
        <TextareaField label="Bug Description" placeholder="Describe the bug in detail" />
        <SubmitButton />
      </form>
    </div>
  );
}

function FeatureRequestForm() {
  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">Request a Feature</h2>
      <p className="text-gray-500">Suggest a new feature for us.</p>

      <form className="space-y-4">
        <InputField label="Feature Title" placeholder="Enter feature title" />
        <TextareaField label="Feature Description" placeholder="Describe the feature idea" />
        <SubmitButton />
      </form>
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
    <div className="space-y-1">
      <Label>{label}</Label>
      <Input type={type} placeholder={placeholder} />
    </div>
  );
}

function TextareaField({ label, placeholder }: { label: string; placeholder: string }) {
  return (
    <div className="space-y-1">
      <Label>{label}</Label>
      <Textarea placeholder={placeholder} />
    </div>
  );
}

function SubmitButton() {
  return (
    <Button type="submit" className="w-full bg-[#7C3AED] hover:bg-[#6D28D9]">
      Submit
    </Button>
  );
}
