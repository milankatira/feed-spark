/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import {
  fetchUserWorkflows,
  toggleWorkflowPublishStatus,
} from '@/actions/workflowActions';
import { SlackIcon } from '@/components/icons/SlackIcon';
import { DiscordIcon } from '@/components/icons/DiscordIcon';
import { Loader2 } from 'lucide-react';
import { GmailIcon } from '@/components/icons/GmailIcon';

export default function WorkflowPage() {
  const [workflows, setWorkflows] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const loadWorkflows = async () => {
      setLoading(true);
      const data = await fetchUserWorkflows();
      setWorkflows(data);
      setLoading(false);
    };

    loadWorkflows();
  }, []);

  const handleTogglePublish = async (workflowId: string, publish: boolean) => {
    try {
      const updatedWorkflow = await toggleWorkflowPublishStatus(
        workflowId,
        publish
      );
      setWorkflows((prevWorkflows) =>
        prevWorkflows.map((workflow) =>
          workflow.id === workflowId
            ? { ...workflow, publish: updatedWorkflow.publish }
            : workflow
        )
      );
    } catch (error) {
      console.error('Error updating workflow status:', error);
    }
  };

  const handleAddWorkflow = () => {
    router.push('/automation/create');
  };

  return (
    <div className='p-6 min-h-screen'>
      <div className='flex justify-between items-center mb-6'>
        <h1 className='text-3xl font-extrabold '>Automations</h1>
        <Button onClick={handleAddWorkflow}>+ Add Workflow</Button>
      </div>

      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
        {loading ? (
          <div className='flex justify-center items-center py-20 w-[70vw]'>
            <Loader2 className='animate-spin h-6 w-6 text-muted-foreground' />
          </div>
        ) : workflows.length > 0 ? (
          workflows.map((workflow) => (
            <Card
              key={workflow._id}
              className='flex flex-col justify-between p-6  shadow-md rounded-lg hover:shadow-lg transition'
            >
              <div>
                <CardHeader className='mb-4'>
                  <CardTitle className='text-lg font-bold '>
                    {workflow.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className='flex items-center space-x-3 mb-4'>
                    {workflow.destination === 'Slack' && (
                      <div className='p-2  rounded-full'>
                        <SlackIcon />
                      </div>
                    )}
                    {workflow.destination === 'Discord' && (
                      <div className='p-2  rounded-full'>
                        <DiscordIcon />
                      </div>
                    )}

                    {workflow.destination === 'Email' && (
                      <div className='p-2  rounded-full'>
                        <GmailIcon />
                      </div>
                    )}

                    <span className='font-medium'>{workflow.destination}</span>
                  </div>
                  <p className='text-sm leading-relaxed'>
                    <strong>Custom Message:</strong> {workflow.customMessage}
                  </p>
                </CardContent>
              </div>
              <div className='flex justify-end mt-4'>
                <Switch
                  checked={workflow.publish}
                  onCheckedChange={(checked) =>
                    handleTogglePublish(workflow.id, checked)
                  }
                />
              </div>
            </Card>
          ))
        ) : (
          <p>No workflows found.</p>
        )}
      </div>
    </div>
  );
}
