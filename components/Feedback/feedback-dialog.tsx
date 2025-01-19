/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { startTransition, useState } from 'react';
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { createFeedback } from '@/actions/feedback.action';
import { useToast } from '@/hooks/use-toast';

interface FeedbackDialogProps {
  children: React.ReactNode;
  onSuccess?: (data: any) => void;
}

export default function FeedbackDialog({
  children,
  onSuccess,
}: FeedbackDialogProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [charCount, setCharCount] = useState(0);
  const maxChars = 300;

  const { toast } = useToast();

  const handleDescriptionChange = (
    e: React.ChangeEvent<HTMLTextAreaElement>
  ) => {
    if (e.target.value.length <= maxChars) {
      setDescription(e.target.value);
      setCharCount(e.target.value.length);
    }
  };

  const handleSubmit = () => {
    if (!title || !description) {
      toast({
        title: 'Missing Information',
        description: 'Please fill out both the Title and Description fields.',
        variant: 'destructive',
      });
      return;
    }

    startTransition(async () => {
      try {
        const userId = '6781593cfac0e50db1c027a6';
        const data = await createFeedback(userId, title, description);

        toast({
          title: 'Feedback Created 🎉',
          description: 'Your feedback has been successfully created!',
        });

        await onSuccess?.(data);
        setTitle('');
        setDescription('');
      } catch {
        toast({
          title: 'Error',
          description: 'Something went wrong. Please try again later.',
          variant: 'destructive',
        });
      }
    });
  };

  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>

      <DialogContent className='p-6 rounded-lg shadow-lg w-[400px]'>
        <DialogHeader>
          <DialogTitle>Details</DialogTitle>
          <DialogDescription>
            Add basic details about your feedback.
          </DialogDescription>
        </DialogHeader>

        {/* Title Input */}
        <div className='space-y-2'>
          <label htmlFor='title' className='text-sm font-medium'>
            Title <span className='text-red-500'>*</span>
          </label>
          <Input
            id='title'
            placeholder='Enter Title'
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        {/* Description Input */}
        <div className='space-y-2'>
          <label htmlFor='description' className='text-sm font-medium'>
            Description <span className='text-red-500'>*</span>
          </label>
          <Textarea
            id='description'
            placeholder='Describe your feedback...'
            value={description}
            onChange={handleDescriptionChange}
            rows={4}
          />
          <p className='text-xs text-right'>
            {charCount}/{maxChars} characters
          </p>
        </div>

        {/* Submit Button */}
        <DialogFooter>
          <DialogClose asChild>
            <Button onClick={handleSubmit}>{`Let's get creative!`}</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
