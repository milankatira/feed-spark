/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useEffect, useState } from 'react';
import {
  getUserFeedbacks,
  getSubmissionCount,
  getSectionsByFeedbackId,
  getResponsesBySectionId,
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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Loader2, Star } from 'lucide-react';
import { fetchFeedbackMetrics } from '@/actions/feedback.action';

export default function FeedbackDashboard() {
  const [feedbacks, setFeedbacks] = useState<any[]>([]);
  const [selectedFeedbackId, setSelectedFeedbackId] = useState<string | null>(
    null
  );
  const [submissionCount, setSubmissionCount] = useState<number>(0);
  const [sections, setSections] = useState<any[]>([]);
  const [responses, setResponses] = useState<{ [key: string]: any[] }>({});
  const [locationStats, setLocationStats] = useState<any[]>([]);
  const [ratingStats, setRatingStats] = useState<any>(null);
  const [npsData, setNpsData] = useState<any>(null);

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
      if (!selectedFeedbackId) return;
      const data = await getSectionsByFeedbackId(selectedFeedbackId);
      setSections(data);

      for (const section of data) {
        const sectionResponses = await getResponsesBySectionId(section.id);

        setResponses((prev) => ({
          ...prev,
          [section.id]: sectionResponses,
        }));
      }
    }
    fetchSections();
  }, [selectedFeedbackId]);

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
  const { npsScore, promoters, passives, detractors, totalResponses } = npsData;

  return (
    <div className='space-y-6 p-6'>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Feedback Metrics</h1>
        <div className="grid grid-cols-4 gap-4">
          {/* Total Feedback */}
          <Card className="p-4 shadow-md rounded-lg">
            <h2 className="text-lg font-medium">Total Feedback</h2>
            <p className="text-3xl font-bold">{metrics?.totalFeedback}</p>
          </Card>

          {/* Total Ratings */}
          <Card className="p-4 shadow-md rounded-lg">
            <h2 className="text-lg font-medium">Total Ratings</h2>
            <p className="text-3xl font-bold">{metrics?.totalRatings}</p>
          </Card>

          {/* Happy Customers */}
          <Card className="p-4 shadow-md rounded-lg">
            <h2 className="text-lg font-medium">Happy Customers</h2>
            <p className="text-3xl font-bold">{metrics?.happyCustomers}</p>
          </Card>
        </div>
      </div>

      {/* Feedback Selection */}
      <Card className='max-w-[400px]'>
        <CardHeader>
          <CardTitle>Select Feedback Form</CardTitle>
        </CardHeader>
        <CardContent>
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
        </CardContent>
      </Card>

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
          <Tabs defaultValue={sections[0].id}>
            <TabsList className='grid w-full grid-cols-3'>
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
              <TabsContent key={section.id} value={section.id}>
                <Card>
                  <CardHeader>
                    <CardTitle>{section.title}</CardTitle>
                    <p>{section.description}</p>
                  </CardHeader>
                  <CardContent>
                    {responses[section.id]?.length > 0 ? (
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Submission ID</TableHead>
                            <TableHead>Responses</TableHead>
                            <TableHead>Submitted At</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {Object.values(
                            groupResponsesBySubmission(responses[section.id])
                          ).map((submission: any) => (
                            <TableRow key={submission.submissionId}>
                              <TableCell>{submission.submissionId}</TableCell>
                              <TableCell>
                                <div className='space-y-2'>
                                  {submission.fields.map(
                                    (field: any, index: number) => (
                                      <div key={index} className='flex gap-2'>
                                        <span className='font-medium'>
                                          {field.label}:
                                        </span>
                                        <span>{field.answer}</span>
                                      </div>
                                    )
                                  )}
                                </div>
                              </TableCell>
                              <TableCell>
                                {new Date(
                                  submission.createdAt
                                ).toLocaleString()}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    ) : (
                      <p>No responses for this section yet.</p>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            ))}
          </Tabs>
        ) : (
          <p>No sections available for this feedback.</p>
        )}
      </div>
    </div>
  );
}
