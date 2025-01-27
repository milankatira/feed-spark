/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useEffect, useState } from 'react';
import {
  getUserFeedbacks,
  getSubmissionCount,
  getSectionsByFeedbackId,
  getLocationStats,
  getRatingStatistics,
  calculateNPS,
} from '@/actions/insight.action';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { CalendarIcon, Loader2, Star } from 'lucide-react';
import { fetchFeedbackMetrics } from '@/actions/feedback.action';
import { DateRange } from 'react-day-picker';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import FeedbackTable from '@/components/Insight/FeedbackTable';
import { Cell, Pie, PieChart } from 'recharts';
import { Tooltip } from '@/components/ui/tooltip';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';

export default function FeedbackDashboard() {
  const [activeTab, setActiveTab] = useState<string>('');
  const [feedbacks, setFeedbacks] = useState<any[]>([]);
  const [selectedFeedbackId, setSelectedFeedbackId] = useState<string | null>(
    null
  );
  const [submissionCount, setSubmissionCount] = useState<number>(0);
  const [sections, setSections] = useState<any[]>([]);
  const [locationStats, setLocationStats] = useState<any[]>([]);
  const [ratingStats, setRatingStats] = useState<any>(null);
  const [npsData, setNpsData] = useState<any>(null);

  const [dateRange, setDateRange] = useState<DateRange>({
    from: new Date(Date.now() - +7 * 24 * 60 * 60 * 1000),
    to: new Date(Date.now()),
  });

  const [metrics, setMetrics] = useState<{
    totalFeedback: number;
    totalRatings: number;
    averageRating: string;
    happyCustomers: number;
  } | null>(null);

  useEffect(() => {
    async function fetchMetrics() {
      try {
        const data = await fetchFeedbackMetrics();
        setMetrics(data);
      } catch (err) {
        console.error(err);
      }
    }

    fetchMetrics();
  }, []);

  // Helper function to group responses by submission ID
  const groupResponsesBySubmission = (responses: any[]) => {
    return responses.reduce((acc, response) => {
      if (!acc[response.submissionId]) {
        acc[response.submissionId] = {
          submissionId: response.submissionId,
          createdAt: response.createdAt,
          fields: [],
        };
      }
      acc[response.submissionId].fields.push({
        label: response?.formField?.label,
        answer: response.answer,
      });
      return acc;
    }, {});
  };

  // Fetch Feedback Forms
  useEffect(() => {
    async function fetchFeedbacks() {
      const data = await getUserFeedbacks();
      setFeedbacks(data);

      if (data.length > 0) {
        setSelectedFeedbackId(data[0].id);
      }
    }

    fetchFeedbacks();
  }, []);

  // Fetch Location Statistics
  useEffect(() => {
    async function fetchStats() {
      if (!selectedFeedbackId) return;
      const locations = await getLocationStats(selectedFeedbackId);
      setLocationStats(locations);
    }

    fetchStats();
  }, [selectedFeedbackId]);

  // Fetch Submission Count
  useEffect(() => {
    async function fetchSubmissionCount() {
      if (selectedFeedbackId) {
        const count = await getSubmissionCount(selectedFeedbackId);
        setSubmissionCount(count);
      }
    }
    fetchSubmissionCount();
  }, [selectedFeedbackId]);

  // Fetch Sections and Responses
  useEffect(() => {
    async function fetchSections() {
      if (
        !selectedFeedbackId ||
        !dateRange ||
        !dateRange.from ||
        !dateRange?.to
      )
        return;
      try {
        const data = await getSectionsByFeedbackId(selectedFeedbackId);
        setSections(data);
      } catch (error) {
        console.error('Error fetching sections and responses:', error);
      }
    }
    fetchSections();
  }, [selectedFeedbackId, dateRange]);

  // Fetch Rating Statistics
  useEffect(() => {
    async function fetchRatings() {
      if (!selectedFeedbackId) return;
      const data = await getRatingStatistics(selectedFeedbackId);
      setRatingStats(data);
    }

    fetchRatings();
  }, [selectedFeedbackId]);

  // Fetch NPS Data
  useEffect(() => {
    async function fetchNPS() {
      if (!selectedFeedbackId) return;
      const data = await calculateNPS(selectedFeedbackId);

      setNpsData(data);
    }
    fetchNPS();
  }, [selectedFeedbackId]);

  // Loading States
  if (!ratingStats || !npsData)
    return (
      <div className='flex justify-center items-center py-20 w-[70vw]'>
        <Loader2 className='animate-spin h-6 w-6 text-muted-foreground' />
      </div>
    );

  const { ratingCounts, totalRatings, averageRating } = ratingStats;
  const { npsScore,
    //  promoters, passives, detractors, totalResponses
  } = npsData;

  console.log(npsData, "npsScore")

  const chartData = [
    { name: "Positive", value: (npsData.promoters / npsData.totalResponses) * 100, color: "#4CAF50" },
    { name: "Neutral", value: (npsData.passives / npsData.totalResponses) * 100, color: "#FFC107" },
    { name: "Negative", value: (npsData.detractors / npsData.totalResponses) * 100, color: "#F44336" },
  ];

  const totalResponses = chartData.reduce((acc, cur) => acc + cur.value, 0);
  const promoters = chartData.find((item) => item.name === "Positive")?.value;
  const passives = chartData.find((item) => item.name === "Neutral")?.value;
  const detractors = chartData.find((item) => item.name === "Negative")?.value;

  return (
    <div className='space-y-6 p-6'>
      <div className='space-y-6'>
        <div className='flex flex-row items-center gap-4'>
          <h1 className='text-2xl font-bold mr-auto'>Feedback Metrics</h1>

          <div className='flex flex-row gap-4'>
            <Select
              defaultValue={selectedFeedbackId || ''}
              onValueChange={(value) => setSelectedFeedbackId(value)}
            >
              <SelectTrigger>
                <SelectValue placeholder='Select Feedback Form' />
              </SelectTrigger>
              <SelectContent>
                {feedbacks.map((feedback) => (
                  <SelectItem key={feedback.id} value={feedback.id}>
                    {feedback.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {/* <label className="block text-sm font-medium mb-2">Date Range</label> */}
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  id='date'
                  variant={'outline'}
                  className={cn(
                    'w-[300px] justify-start text-left font-normal',
                    !dateRange && 'text-muted-foreground'
                  )}
                >
                  <CalendarIcon className='mr-2' />
                  {dateRange?.from ? (
                    dateRange.to ? (
                      <>
                        {format(dateRange.from, 'LLL dd, y')} -{' '}
                        {format(dateRange.to, 'LLL dd, y')}
                      </>
                    ) : (
                      format(dateRange.from, 'LLL dd, y')
                    )
                  ) : (
                    <span>Pick a date</span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className='w-auto p-0' align='start'>
                <Calendar
                  initialFocus
                  mode='range'
                  defaultMonth={dateRange?.from}
                  selected={dateRange}
                  onSelect={(range: DateRange | undefined) => {
                    if (range) setDateRange(range);
                  }}
                  numberOfMonths={2}
                />
              </PopoverContent>
            </Popover>
          </div>
        </div>
        <div className='grid grid-cols-4 gap-4'>
          {/* Total Feedback */}
          <Card className='p-4 shadow-md rounded-lg'>
            <h2 className='text-lg font-medium'>Total Feedback</h2>
            <p className='text-3xl font-bold'>{metrics?.totalFeedback}</p>
          </Card>

          {/* Total Ratings */}
          <Card className='p-4 shadow-md rounded-lg'>
            <h2 className='text-lg font-medium'>Total Ratings</h2>
            <p className='text-3xl font-bold'>{metrics?.totalRatings}</p>
          </Card>

          {/* Happy Customers */}
          <Card className='p-4 shadow-md rounded-lg'>
            <h2 className='text-lg font-medium'>Happy Customers</h2>
            <p className='text-3xl font-bold'>{metrics?.happyCustomers}</p>
          </Card>
        </div>
      </div>

      {/* Ratings and NPS */}
      <div className='flex gap-5 flex-row w-full'>
        {/* Rating Stats */}
        <Card className='p-4 w-full'>
          <CardHeader>
            <CardTitle>Rating Statistics</CardTitle>
          </CardHeader>
          <CardContent className='space-y-6'>
            <div className='flex items-center space-x-2'>
              <span className='text-2xl font-bold'>{averageRating}</span>
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  size={24}
                  className={
                    i < Math.round(parseFloat(averageRating))
                      ? 'text-yellow-400'
                      : 'text-gray-400'
                  }
                />
              ))}
              <span className='text-sm text-gray-500'>
                ({totalRatings} ratings)
              </span>
            </div>
            <div className='space-y-2'>
              {[5, 4, 3, 2, 1].map((star) => {
                const count = ratingCounts[star] || 0;
                const percentage = totalRatings
                  ? ((count / totalRatings) * 100).toFixed(2)
                  : '0.00';

                return (
                  <div key={star} className='flex items-center space-x-2'>
                    <div className='flex items-center space-x-1 w-10'>
                      <span>{star}</span>
                      <Star className='text-yellow-400' size={16} />
                    </div>
                    <div className='w-48 bg-gray-700 rounded-full h-2.5'>
                      <div
                        className='bg-yellow-400 h-2.5 rounded-full'
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <span>
                      {count} ({percentage}%)
                    </span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card className="w-full max-w-md mx-auto">
          <CardHeader className="items-center pb-0">
            <CardTitle>Sentiment Breakdown</CardTitle>
            <CardDescription>Mar 1, 2024 - Aug 31, 2024</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center">
            <PieChart width={300} height={300}>
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={80}
                fill="#8884d8"
                label={(entry) => `${entry.name}: ${entry.value}`}
              >
                {chartData.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
            <div className="flex justify-between w-full mt-4 text-center">
              {chartData.map((item) => (
                <div key={item.name} className="flex flex-col items-center">
                  <span
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: item.color }}
                  ></span>
                  <span>{item.name}</span>
                  <span>{item.value}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* NPS */}
        <Card className='p-4 w-full'>
          <CardHeader>
            <CardTitle>Net Promoter Score (NPS)</CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div className='text-5xl font-bold text-center'>
              {npsScore}
              <span className='text-lg text-gray-500'> / 5</span>
            </div>
            <div className='space-y-2'>
              <div className='flex items-center gap-2'>
                <Star className='text-yellow-400' size={20} />
                <span>Promoters (5): {promoters}</span>
              </div>
              <div className='flex items-center gap-2'>
                <Star className='text-gray-400' size={20} />
                <span>Passives (3-4): {passives}</span>
              </div>
              <div className='flex items-center gap-2'>
                <Star className='text-red-400' size={20} />
                <span>Detractors (1-2): {detractors}</span>
              </div>
              <div className='mt-4 pt-2 border-t'>
                <span className='font-medium'>
                  Total Ratings: {totalResponses}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Locations and Submissions */}
      <div className='flex gap-5 flex-row w-full'>
        <Card className='w-full'>
          <CardHeader>
            <CardTitle>All Locations</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Country</TableHead>
                  <TableHead className='text-right'>Feedbacks</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {locationStats.length > 0 ? (
                  locationStats.map((loc) => (
                    <TableRow key={loc.country}>
                      <TableCell>{loc.country || 'Unknown'}</TableCell>
                      <TableCell className='text-right'>
                        {loc._count.country}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={2}>No data available</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {selectedFeedbackId && (
          <Card className='w-full'>
            <CardHeader>
              <CardTitle>Total Submissions</CardTitle>
            </CardHeader>
            <CardContent>
              <h1 className='text-4xl font-bold'>{submissionCount}</h1>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Sections and Responses */}
      <div>
        {sections.length > 0 ? (
          <Tabs
            defaultValue={sections[0].id}
            onValueChange={(value) => setActiveTab(value)}
          >
            <TabsList className='grid grid-cols-8'>
              {sections
                .filter((section) => section.type !== 'CONTACT_US')
                .map((section) => (
                  <TabsTrigger
                    key={section.id}
                    value={section.id}
                    className='whitespace-nowrap'
                  >
                    {section.title}
                  </TabsTrigger>
                ))}
            </TabsList>
            {sections.map((section) => (
              <FeedbackTable
                key={section.id}
                section={section}
                dateRange={{ from: dateRange?.from, to: dateRange?.to }}
                groupResponsesBySubmission={groupResponsesBySubmission}
                isActive={activeTab === section.id}
              />
            ))}
          </Tabs>
        ) : (
          <p>No sections available for this feedback.</p>
        )}
      </div>
    </div>
  );
}
