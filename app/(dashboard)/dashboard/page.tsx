'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';

import {
  fetchAuthorizedOrigins,
  addAuthorizedOrigin,
  deleteAuthorizedOrigin,
} from '@/actions/dashboard.action';
import FeedbackDialog from '@/components/Feedback/feedback-dialog';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@clerk/nextjs';
import { syncUserInDb } from '@/actions/auth.action';
export default function GetStartedPage() {
  const { toast } = useToast();
  const auth = useAuth();
  console.log(auth.userId, 'auth');
  const [origins, setOrigins] = useState<
    {
      id: string;
      userId: string;
      createdAt: Date;
      updatedAt: Date;
      origin: string;
    }[]
  >([]);
  const [newOrigin, setNewOrigin] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  // Fetch origins on load
  useEffect(() => {
    const loadOrigins = async () => {
      try {
        const data = await fetchAuthorizedOrigins();
        setOrigins(data);
      } catch (err) {
        console.error('Error fetching origins:', err);
      }
    };
    syncUserInDb();
    loadOrigins();
  }, []);

  // Add a new origin
  const handleAddOrigin = async () => {
    try {
      setError('');
      const newEntry = await addAuthorizedOrigin(newOrigin);
      setOrigins([...origins, newEntry]);
      setNewOrigin('');

      // Success Toast
      toast({
        title: 'Origin Added 🎉',
        description: `The origin "${newOrigin}" has been successfully added.`,
      });
    } catch (err) {
      setNewOrigin('');
      if (err instanceof Error) {
        setError(err.message || 'Failed to add origin.');
        toast({
          title: 'Error Adding Origin',
          description:
            err.message || 'Something went wrong while adding the origin.',
          variant: 'destructive',
        });
      } else {
        setError('Failed to add origin.');
        toast({
          title: 'Error Adding Origin',
          description: 'Something went wrong while adding the origin.',
          variant: 'destructive',
        });
      }
    }
  };

  // Delete an origin
  const handleDeleteOrigin = async (originId: string) => {
    try {
      await deleteAuthorizedOrigin(originId);
      setOrigins(origins.filter((origin) => origin.id !== originId));
    } catch (err) {
      console.error('Error deleting origin:', err);
    }
  };

  return (
    <div className='p-6 min-h-screen bg-background space-y-8'>
      {/* Hero Section */}
      <div className='rounded-lg p-8 space-y-4'>
        <h1 className='text-3xl font-bold'>Collect Feedback Easily</h1>
        <p className='text-lg'>
          Create feedback forms in minutes to understand user needs and drive
          improvements.
        </p>
        <FeedbackDialog
          onSuccess={(data) => router.push(`/feedback/${data.id}`)}
        >
          <Button size='lg'>Create Feedback +</Button>
        </FeedbackDialog>
      </div>
      <Separator />

      {/* Origin List Section */}
      <div className='space-y-8'>
        <h2 className='text-2xl font-semibold'>Manage JavaScript Origins</h2>

        <Card>
          <CardHeader>
            <CardTitle>Authorized JavaScript Origins</CardTitle>
          </CardHeader>
          <CardContent>
            {/* Origin List */}
            <div className='space-y-4'>
              {origins.map((origin, index) => (
                <div
                  key={origin.id}
                  className='flex items-center justify-between'
                >
                  <span>
                    {index + 1}. {origin.origin}
                  </span>
                  <Button
                    variant='destructive'
                    size='sm'
                    onClick={() => handleDeleteOrigin(origin.id)}
                  >
                    Delete
                  </Button>
                </div>
              ))}
            </div>

            {/* Add New Origin */}
            <div className='mt-4 space-y-2'>
              <Input
                placeholder='Add new origin (e.g., https://example.com)'
                value={newOrigin}
                onChange={(e) => setNewOrigin(e.target.value)}
              />
              {error && <p className='text-red-500 text-sm'>{error}</p>}
              <Button variant='secondary' onClick={handleAddOrigin}>
                + Add URI
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
