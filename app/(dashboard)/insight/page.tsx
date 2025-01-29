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
  getSubmissionsByDate,
} from '@/actions/insight.action';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { CalendarIcon, Loader2, TrendingDown, TrendingUp } from 'lucide-react';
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
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  XAxis,
} from 'recharts';
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
} from '@/components/ui/chart';
import { ClipboardList, Star, Users } from 'lucide-react';
import { AlertCircle } from 'lucide-react'; // Add this import

export default function FeedbackDashboard() {
  const [activeTab, setActiveTab] = useState<string>('');
  const [feedbacks, setFeedbacks] = useState<any[]>([]);
  const [selectedFeedbackId, setSelectedFeedbackId] = useState<string | null>(
    null
  );
  const [submissionCount, setSubmissionCount] = useState<number>(0);
  const [submissionsByDate, setSubmissionsByDate] = useState();
  console.log(submissionsByDate, 'submissionsByDate');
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

    async function fetchAndSetSubmissions() {
      // Ensure that all conditions for fetching data are safely checked here
      if (!selectedFeedbackId || !dateRange?.from || !dateRange?.to) return;

      try {
        const data = await getSubmissionsByDate(
          selectedFeedbackId,
          dateRange.from,
          dateRange.to
        );
        console.log(data, 'data-----', dateRange.from, dateRange.to);
        // Type assertion to handle the JsonObject type
        if (data) {
          setSubmissionsByDate(data as any); // Using type assertion as temporary fix
        }
      } catch (error) {
        console.error('Error fetching submissions by date:', error);
      }
    }

    fetchAndSetSubmissions();
  }, [selectedFeedbackId, dateRange]);

  // Loading States
  if (!ratingStats || !npsData)
    return (
      <div className='flex justify-center items-center py-20 w-[70vw]'>
        <Loader2 className='animate-spin h-6 w-6 text-muted-foreground' />
      </div>
    );

  const { ratingCounts, totalRatings, averageRating } = ratingStats;
  const {
    npsScore,
    //  promoters, passives, detractors, totalResponses
  } = npsData;

  console.log(npsData, 'npsScore');

  const chartData = [
    {
      name: 'Positive',
      value: (npsData.promoters / npsData.totalResponses) * 100,
      color: '#4CAF50',
    },
    {
      name: 'Neutral',
      value: (npsData.passives / npsData.totalResponses) * 100,
      color: '#FFC107',
    },
    {
      name: 'Negative',
      value: (npsData.detractors / npsData.totalResponses) * 100,
      color: '#F44336',
    },
  ];

  const promoters = chartData.find((item) => item.name === 'Positive')?.value;
  const detractors = chartData.find((item) => item.name === 'Negative')?.value;

  const SubmissionChartConfig = {
    desktop: {
      label: 'Desktop',
      color: 'hsl(var(--chart-1))',
    },
  } satisfies ChartConfig;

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
            <div className='flex items-center gap-3'>
              <div className='p-2 bg-primary/10 rounded-full'>
                <ClipboardList className='h-5 w-5 text-primary' />
              </div>
              <div>
                <h2 className='text-lg font-medium'>Total Submissions</h2>
                <p className='text-3xl font-bold'>{submissionCount || 0}</p>
              </div>
            </div>
          </Card>

          {/* Total Ratings */}
          <Card className='p-4 shadow-md rounded-lg'>
            <div className='flex items-center gap-3'>
              <div className='p-2 bg-yellow-500/10 rounded-full'>
                <Star className='h-5 w-5 text-yellow-500' />
              </div>
              <div>
                <h2 className='text-lg font-medium'>Total Ratings</h2>
                <p className='text-3xl font-bold'>
                  {metrics?.totalRatings || 0}
                </p>
              </div>
            </div>
          </Card>

          {/* Happy Customers */}
          <Card className='p-4 shadow-md rounded-lg'>
            <div className='flex items-center gap-3'>
              <div className='p-2 bg-green-500/10 rounded-full'>
                <Users className='h-5 w-5 text-green-500' />
              </div>
              <div>
                <h2 className='text-lg font-medium'>Happy Customers</h2>
                <p className='text-3xl font-bold'>
                  {metrics?.happyCustomers || 0}
                </p>
              </div>
            </div>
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

        <Card className='w-full max-w-md mx-auto'>
          <CardHeader className='items-center pb-0'>
            <CardTitle>Sentiment Breakdown</CardTitle>
            <CardDescription>
              {dateRange.from && dateRange.to ? (
                <>
                  {format(dateRange.from, 'LLL dd, y')} -{' '}
                  {format(dateRange.to, 'LLL dd, y')}
                </>
              ) : (
                'No date range selected'
              )}
            </CardDescription>
          </CardHeader>
          <CardContent className='flex-1 pb-0'>
            {npsData && npsData.totalResponses > 0 ? (
              <ChartContainer
                config={{
                  Positive: { label: 'Positive', color: '#4CAF50' },
                  Neutral: { label: 'Neutral', color: '#FFC107' },
                  Negative: { label: 'Negative', color: '#F44336' },
                }}
                className='mx-auto aspect-square max-h-[250px]'
              >
                <PieChart width={300} height={300}>
                  <ChartTooltip
                    cursor={false}
                    content={({ payload }) => {
                      if (!payload?.[0]) return null;
                      return (
                        <div className='rounded-lg border bg-background p-2 shadow-sm'>
                          <div className='flex items-center gap-2'>
                            <div
                              className='h-2 w-2 rounded-full'
                              style={{ background: payload[0].payload.color }}
                            />
                            <span className='font-medium'>
                              {payload[0].name}:{' '}
                              <span className='text-sm text-muted-foreground'>
                                {typeof payload[0]?.value === 'number'
                                  ? payload[0].value.toFixed(1)
                                  : '0'}
                                %
                              </span>
                            </span>
                          </div>
                        </div>
                      );
                    }}
                  />
                  <Pie
                    data={chartData}
                    dataKey='value'
                    nameKey='name'
                    cx='50%'
                    cy='50%'
                    outerRadius={80}
                    stroke='none'
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ChartContainer>
            ) : (
              <div className='flex flex-col items-center justify-center p-8 text-center min-h-[250px]'>
                <AlertCircle className='h-10 w-10 text-muted-foreground mb-3' />
                <p className='text-muted-foreground'>
                  No sentiment data available
                </p>
              </div>
            )}
          </CardContent>
          {npsData && npsData.totalResponses > 0 && (
            <CardFooter className='flex-col gap-2 text-sm'>
              <div className='flex items-center gap-2 font-medium leading-none'>
                {promoters && promoters > 50 ? (
                  <>
                    Positive trend with {promoters.toFixed(1)}% promoters{' '}
                    <TrendingUp className='h-4 w-4 text-green-500' />
                  </>
                ) : (
                  <>
                    Needs improvement with {detractors?.toFixed(1)}% detractors{' '}
                    <TrendingDown className='h-4 w-4 text-red-500' />
                  </>
                )}
              </div>
              <div className='leading-none text-muted-foreground'>
                Based on {npsData.totalResponses} total responses
              </div>
              <div className='flex justify-between w-full mt-4 text-center'>
                {chartData.map((item) => (
                  <div
                    key={item.name}
                    className='flex flex-col items-center gap-1'
                  >
                    <span
                      className='w-3 h-3 rounded-full'
                      style={{ backgroundColor: item.color }}
                    />
                    <span className='text-xs font-medium'>{item.name}</span>
                    <span className='text-xs text-muted-foreground'>
                      {item.value.toFixed(1)}%
                    </span>
                  </div>
                ))}
              </div>
            </CardFooter>
          )}
        </Card>

        {/* NPS */}
        <Card className='p-4 w-full'>
          <CardHeader>
            <CardTitle>Net Promoter Score (NPS)</CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div className='text-5xl font-bold text-center'>
              {npsScore}
              <span className='text-lg text-gray-500'> / 100</span>
            </div>
            <div className='space-y-2'>
              <div className='flex items-center gap-2'>
                <Star className='text-yellow-400' size={20} />
                <span>Promoters (5): {npsData.promoters}</span>
              </div>
              <div className='flex items-center gap-2'>
                <Star className='text-gray-400' size={20} />
                <span>Passives (3-4): {npsData.passives}</span>
              </div>
              <div className='flex items-center gap-2'>
                <Star className='text-red-400' size={20} />
                <span>Detractors (1-2): {npsData.detractors}</span>
              </div>
              <div className='mt-4 pt-2 border-t'>
                <span className='font-medium'>
                  Total Ratings: {npsData.totalResponses}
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

        {/* remove this card and add a graph for submition by date  */}

        <Card className='w-2/3 h-full'>
          <CardHeader>
            <CardTitle>Submission Trends</CardTitle>
            <CardDescription>
              {dateRange.from && dateRange.to ? (
                <>
                  {format(dateRange.from, 'LLL dd, y')} -{' '}
                  {format(dateRange.to, 'LLL dd, y')}
                </>
              ) : (
                'No date range selected'
              )}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {submissionsByDate &&
            Array.isArray(submissionsByDate) &&
            (submissionsByDate as any[]).length > 0 ? (
              <ChartContainer config={SubmissionChartConfig}>
                <AreaChart
                  accessibilityLayer
                  data={submissionsByDate}
                  margin={{
                    left: 12,
                    right: 12,
                  }}
                >
                  <CartesianGrid vertical={false} />
                  <XAxis
                    dataKey='_id'
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                    tickFormatter={(value) => format(new Date(value), 'dd MMM')}
                  />
                  <ChartTooltip
                    cursor={false}
                    content={({ active, payload }) => {
                      if (!active || !payload) return null;
                      return (
                        <div className='rounded-lg border bg-background p-2 shadow-sm'>
                          <div className='grid gap-2'>
                            <div className='flex items-center gap-2'>
                              <div className='h-2 w-2 rounded-full bg-primary' />
                              <span className='font-medium'>
                                {payload &&
                                  payload[0]?.payload?._id &&
                                  format(
                                    new Date(payload[0].payload._id),
                                    'MMM dd, yyyy'
                                  )}
                              </span>
                            </div>
                            <div className='flex gap-4'>
                              <span className='text-muted-foreground'>
                                Submissions:
                              </span>
                              <span className='font-bold'>
                                {payload[0].payload.count}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    }}
                  />
                  <defs>
                    <linearGradient
                      id='fillSubmissions'
                      x1='0'
                      y1='0'
                      x2='0'
                      y2='1'
                    >
                      <stop
                        offset='5%'
                        stopColor='var(--color-desktop)'
                        stopOpacity={0.8}
                      />
                      <stop
                        offset='95%'
                        stopColor='var(--color-desktop)'
                        stopOpacity={0.1}
                      />
                    </linearGradient>
                  </defs>
                  <Area
                    dataKey='count'
                    type='natural'
                    fill='url(#fillSubmissions)'
                    fillOpacity={0.4}
                    stroke='var(--color-desktop)'
                  />
                </AreaChart>
              </ChartContainer>
            ) : (
              <div className='flex flex-col items-center justify-center p-8 text-center min-h-[300px]'>
                <AlertCircle className='h-10 w-10 text-muted-foreground mb-3' />
                <p className='text-muted-foreground'>
                  No submission data available for the selected date range
                </p>
              </div>
            )}
          </CardContent>
          <CardFooter>
            <div className='flex w-full items-start gap-2 text-sm'>
              <div className='grid gap-2'>
                <div className='flex items-center gap-2 font-medium leading-none'>
                  Total Submissions: {submissionCount}
                </div>
                <div className='flex items-center gap-2 leading-none text-muted-foreground'>
                  For selected date range
                </div>
              </div>
            </div>
          </CardFooter>
        </Card>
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
