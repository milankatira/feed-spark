'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CircleAlert,
  Plus,
  Trash2,
  Workflow as WorkflowIcon,
} from 'lucide-react';
import {
  deleteWorkflow,
  fetchUserWorkflows,
  toggleWorkflowPublishStatus,
} from '@/actions/workflowActions';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { EmptyState } from '@/components/empty-state';
import { DiscordIcon } from '@/components/icons/DiscordIcon';
import { GmailIcon } from '@/components/icons/GmailIcon';
import { SlackIcon } from '@/components/icons/SlackIcon';
import { PageHeader, PageShell } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

type Workflow = Awaited<ReturnType<typeof fetchUserWorkflows>>[number];

const DESTINATION_ICONS: Record<string, React.ComponentType> = {
  Slack: SlackIcon,
  Discord: DiscordIcon,
  Email: GmailIcon,
};

function WorkflowMessage({ message }: { message: string }) {
  const [expanded, setExpanded] = useState(false);
  const isLong = message.length > 120 || message.split('\n').length > 3;

  if (!message.trim()) {
    return <p className='text-sm text-muted-foreground'>No message text.</p>;
  }

  return (
    <div>
      <p
        className={cn(
          'whitespace-pre-line wrap-break-word text-sm text-muted-foreground',
          isLong && !expanded && 'line-clamp-3'
        )}
      >
        {message}
      </p>
      {isLong && (
        <Button
          variant='link'
          size='sm'
          className='h-8 px-0'
          aria-expanded={expanded}
          onClick={() => setExpanded((prev) => !prev)}
        >
          {expanded ? 'Show less' : 'Show full message'}
        </Button>
      )}
    </div>
  );
}

function WorkflowSkeletons() {
  return (
    <div
      role='status'
      aria-label='Loading automations'
      className='grid gap-4 md:grid-cols-2 xl:grid-cols-3'
    >
      {[0, 1, 2].map((item) => (
        <Card key={item} className='space-y-5 p-5'>
          <Skeleton className='h-5 w-2/3' />
          <Skeleton className='h-6 w-24' />
          <div className='space-y-2'>
            <Skeleton className='h-4 w-full' />
            <Skeleton className='h-4 w-4/5' />
          </div>
          <Skeleton className='h-9 w-full' />
        </Card>
      ))}
    </div>
  );
}

export default function WorkflowPage() {
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [togglingIds, setTogglingIds] = useState<string[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<Workflow | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const loadWorkflows = useCallback(async () => {
    setLoading(true);
    setLoadFailed(false);
    try {
      setWorkflows(await fetchUserWorkflows());
    } catch (error) {
      console.error('Error loading workflows:', error);
      setLoadFailed(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWorkflows();
  }, [loadWorkflows]);

  const setPublish = (workflowId: string, publish: boolean) =>
    setWorkflows((prev) =>
      prev.map((workflow) =>
        workflow.id === workflowId ? { ...workflow, publish } : workflow
      )
    );

  const handleTogglePublish = async (workflow: Workflow, publish: boolean) => {
    setTogglingIds((prev) => [...prev, workflow.id]);
    setPublish(workflow.id, publish);
    try {
      await toggleWorkflowPublishStatus(workflow.id, publish);
    } catch (error) {
      console.error('Error updating workflow status:', error);
      setPublish(workflow.id, !publish);
      toast({
        title: `Couldn't turn ${publish ? 'on' : 'off'} "${workflow.title}"`,
        description: 'Check your connection and try again.',
        variant: 'destructive',
      });
    } finally {
      setTogglingIds((prev) => prev.filter((id) => id !== workflow.id));
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteWorkflow(deleteTarget.id);
      setWorkflows((prev) =>
        prev.filter((workflow) => workflow.id !== deleteTarget.id)
      );
      toast({ title: 'Automation deleted' });
    } catch (error) {
      console.error('Error deleting workflow:', error);
      toast({
        title: "Couldn't delete the automation",
        description: 'Check your connection and try again.',
        variant: 'destructive',
      });
    }
  };

  const createButton = (
    <Button asChild>
      <Link href='/automation/create'>
        <Plus aria-hidden='true' />
        New automation
      </Link>
    </Button>
  );

  return (
    <PageShell>
      <PageHeader
        title='Automations'
        description='Send new feedback to Slack, Discord or email as it arrives.'
      >
        {createButton}
      </PageHeader>

      {loading ? (
        <WorkflowSkeletons />
      ) : loadFailed ? (
        <EmptyState
          icon={CircleAlert}
          title="Couldn't load your automations"
          description='Check your connection and try again.'
        >
          <Button variant='outline' onClick={loadWorkflows}>
            Try again
          </Button>
        </EmptyState>
      ) : workflows.length === 0 ? (
        <EmptyState
          icon={WorkflowIcon}
          title='No automations yet'
          description='Pick a form section, choose the answers you want, and FeedSpark sends them to Slack, Discord or email.'
        >
          {createButton}
        </EmptyState>
      ) : (
        <ul className='grid gap-4 md:grid-cols-2 xl:grid-cols-3'>
          {workflows.map((workflow) => {
            const DestinationIcon = DESTINATION_ICONS[workflow.destination];
            return (
              <li key={workflow.id} className='min-w-0'>
                <Card className='flex h-full flex-col gap-4 p-5'>
                  <h2 className='wrap-break-word font-semibold'>
                    {workflow.title || 'Untitled automation'}
                  </h2>
                  <div className='flex items-center gap-2 text-sm font-medium'>
                    {DestinationIcon && <DestinationIcon />}
                    {workflow.destination}
                  </div>
                  <WorkflowMessage message={workflow.customMessage} />
                  <div className='mt-auto flex items-center justify-between gap-3 border-t pt-4'>
                    <div className='flex items-center gap-3'>
                      <Switch
                        checked={workflow.publish}
                        disabled={togglingIds.includes(workflow.id)}
                        onCheckedChange={(checked) =>
                          handleTogglePublish(workflow, checked)
                        }
                        aria-label={`Run "${workflow.title || 'Untitled automation'}"`}
                      />
                      <span className='text-sm text-muted-foreground'>
                        {workflow.publish ? 'On' : 'Off'}
                      </span>
                    </div>
                    <Button
                      variant='ghost'
                      size='icon'
                      className='text-muted-foreground hover:text-destructive'
                      aria-label={`Delete "${workflow.title || 'Untitled automation'}"`}
                      onClick={() => {
                        setDeleteTarget(workflow);
                        setDeleteOpen(true);
                      }}
                    >
                      <Trash2 aria-hidden='true' />
                    </Button>
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title='Delete this automation?'
        description={`"${deleteTarget?.title || 'Untitled automation'}" will stop sending messages. This can't be undone.`}
        confirmLabel='Delete automation'
        onConfirm={handleDelete}
      />
    </PageShell>
  );
}
