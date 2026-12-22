import { AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/empty-state';

interface LoadErrorProps {
  title: string;
  onRetry: () => void;
}

export function LoadError({ title, onRetry }: LoadErrorProps) {
  return (
    <div role='alert'>
      <EmptyState
        icon={AlertCircle}
        title={title}
        description='Check your connection, then try again.'
      >
        <Button variant='outline' onClick={onRetry}>
          Try again
        </Button>
      </EmptyState>
    </div>
  );
}
