'use client';
import React, { useEffect, useState } from 'react';
import { syncUserInDb } from '@/actions/auth.action';
import { useAuth } from '@clerk/nextjs';
import Header from '@/components/Dashboard/Header';
import StatsCards from '@/components/Dashboard/StatsCards';
import UserChart from '@/components/Dashboard/UserChart';
import FeedbackTable from '@/components/Dashboard/FeedbackTable';
import FeedbackList from '@/components/Dashboard/FeedbackList';

const Page = () => {
  const { userId } = useAuth();
  const [user, setUser] = useState<
    { name: string | null; id: string; externalId: string } | undefined
  >(undefined);
  useEffect(() => {
    const fetchBoards = async () => {
      try {
        console.log('userData', userId);

        const userData = userId && (await syncUserInDb({ id: userId }));
        if (!userData) return;
        setUser(userData);
        if (!userId) return;
      } catch (error) {
        console.error('Error fetching boards:', error);
      }
    };
    fetchBoards();
  }, [userId]);

  return (
    <div className='p-8 space-y-8 min-h-screen'>
      <Header />
      <StatsCards />
      <div className='grid grid-cols-1 xl:grid-cols-2 gap-8'>
        <UserChart />
        <FeedbackTable />
        {userId && user && <FeedbackList userId={user.id} />}
      </div>
    </div>
  );
};

export default Page;
