'use client';

import { useId, useState } from 'react';
import { Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { createFeedback } from '@/actions/feedback.action';
import { useToast } from '@/hooks/use-toast';

const MAX_DESCRIPTION = 300;

interface FeedbackDialogProps {
  children: React.ReactNode;
  onSuccess?: (data: { id: string }) => void;
}

export default function FeedbackDialog({
  children,
  onSuccess,
}: FeedbackDialogProps) {
  const id = useId();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [showErrors, setShowErrors] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const titleError = showErrors && !title.trim();
  const descriptionError = showErrors && !description.trim();

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isLoading) return;

    if (!title.trim() || !description.trim()) {
      setShowErrors(true);
      document
        .getElementById(!title.trim() ? `${id}-title` : `${id}-description`)
        ?.focus();
      return;
    }

    setIsLoading(true);
    try {
      const data = await createFeedback(title.trim(), description.trim());
      toast({
        title: 'Form created',
        description: 'Next, choose the sections and questions to show.',
      });
      onSuccess?.(data);
      setTitle('');
      setDescription('');
      setShowErrors(false);
      setOpen(false);
    } catch (error) {
      console.error('Error creating feedback:', error);
      toast({
        title: 'Could not create the form',
        description: 'Your text is still here. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !isLoading && setOpen(next)}>
      <DialogTrigger asChild>{children}</DialogTrigger>

      <DialogContent className='sm:max-w-md'>
        <DialogHeader>
          <DialogTitle>Create a feedback form</DialogTitle>
          <DialogDescription>
            Give it a name you will recognize. You can add questions next.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} noValidate className='space-y-5'>
          <div className='space-y-2'>
            <Label htmlFor={`${id}-title`}>Title</Label>
            <Input
              id={`${id}-title`}
              placeholder='Beta feedback'
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              aria-required='true'
              aria-invalid={titleError}
              aria-describedby={titleError ? `${id}-title-error` : undefined}
            />
            {titleError && (
              <p
                id={`${id}-title-error`}
                className='text-sm text-destructive dark:text-red-400'
              >
                Enter a title.
              </p>
            )}
          </div>

          <div className='space-y-2'>
            <Label htmlFor={`${id}-description`}>Description</Label>
            <Textarea
              id={`${id}-description`}
              placeholder='What do you want to learn from this form?'
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={MAX_DESCRIPTION}
              rows={4}
              aria-required='true'
              aria-invalid={descriptionError}
              aria-describedby={
                descriptionError
                  ? `${id}-description-error ${id}-count`
                  : `${id}-count`
              }
            />
            <div className='flex items-start justify-between gap-4'>
              <p
                id={`${id}-description-error`}
                className='text-sm text-destructive dark:text-red-400'
              >
                {descriptionError && 'Enter a description.'}
              </p>
              <p
                id={`${id}-count`}
                className='shrink-0 text-xs tabular-nums text-muted-foreground'
              >
                {description.length}/{MAX_DESCRIPTION} characters
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button type='submit' disabled={isLoading}>
              {isLoading && (
                <Loader2 className='animate-spin' aria-hidden='true' />
              )}
              {isLoading ? 'Creating form…' : 'Create form'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
