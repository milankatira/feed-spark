/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useEffect, useState } from 'react';
import { getUserFeedbacks, getSubmissionCount, getSectionsByFeedbackId, getResponsesBySectionId, getLocationStats, getRatingStatistics, calculateNPS } from '@/actions/insight.action';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Star } from 'lucide-react';

export default function FeedbackDashboard() {
    const [feedbacks, setFeedbacks] = useState<any[]>([]);
    const [selectedFeedbackId, setSelectedFeedbackId] = useState<string | null>(null);
    const [submissionCount, setSubmissionCount] = useState<number>(0);
    const [sections, setSections] = useState<any[]>([]);
    const [responses, setResponses] = useState<{ [key: string]: any[] }>({});
    const [locationStats, setLocationStats] = useState<any[]>([]);
    const [ratingStats, setRatingStats] = useState<any>(null);
    const [npsData, setNpsData] = useState<any>(null);

    const userId = "6781593cfac0e50db1c027a6"
    useEffect(() => {
        async function fetchFeedbacks() {
            const data = await getUserFeedbacks(userId);
            setFeedbacks(data);

            if (data.length > 0) {
                setSelectedFeedbackId(data[0].id);
            }
        }

        fetchFeedbacks();
    }, [userId]);

    useEffect(() => {
        async function fetchStats() {
            if (!selectedFeedbackId) return;
            const locations = await getLocationStats(selectedFeedbackId);
            setLocationStats(locations);
        }

        fetchStats();
    }, [selectedFeedbackId]);

    useEffect(() => {
        async function fetchSubmissionCount() {
            if (selectedFeedbackId) {
                const count = await getSubmissionCount(selectedFeedbackId);
                setSubmissionCount(count);
            }
        }
        fetchSubmissionCount();
    }, [selectedFeedbackId]);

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

    useEffect(() => {
        async function fetchRatings() {
            if (!selectedFeedbackId) return
            const data = await getRatingStatistics(selectedFeedbackId);
            setRatingStats(data);
        }

        fetchRatings();
    }, [selectedFeedbackId]);

    useEffect(() => {
        async function fetchNPS() {
            if (!selectedFeedbackId) return
            const data = await calculateNPS(selectedFeedbackId);

            setNpsData(data);
        }
        fetchNPS();
    }, [selectedFeedbackId]);
    if (!ratingStats) return <p>Loading...</p>;

    const { ratingCounts, totalRatings, averageRating } = ratingStats;


    if (!npsData) return <p>Loading NPS...</p>;

    const { npsScore, promoters, passives, detractors, totalResponses } = npsData;



    return (
        <div className="space-y-6 p-6">
            <Card className='max-w-[400px]'>
                <CardHeader>
                    <CardTitle>Select Feedback Form</CardTitle>
                </CardHeader>
                <CardContent>
                    <Select defaultValue={selectedFeedbackId || ''} onValueChange={(value) => setSelectedFeedbackId(value)} >
                        <SelectTrigger>
                            <SelectValue placeholder="Select Feedback Form" />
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

            <div className='flex gap-5 flex-row w-full'>

                <Card className="p-4 w-full">
                    <CardHeader>
                        <CardTitle>Rating Statistics</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {/* Average Rating */}
                        <div className="flex items-center space-x-2">
                            <span className="text-2xl font-bold">{averageRating}</span>
                            {[...Array(5)].map((_, i) => (
                                <Star
                                    key={i}
                                    size={24}
                                    className={i < Math.round(parseFloat(averageRating)) ? 'text-yellow-400' : 'text-gray-400'}
                                />
                            ))}
                            <span className="text-sm text-gray-500">({totalRatings} ratings)</span>
                        </div>

                        {/* Star Rating Breakdown */}
                        <div className="space-y-2">
                            {[5, 4, 3, 2, 1].map((star) => {
                                const count = ratingCounts[star] || 0;
                                const percentage = totalRatings ? ((count / totalRatings) * 100).toFixed(2) : '0.00';

                                return (
                                    <div key={star} className="flex items-center space-x-2">
                                        <div className="flex items-center space-x-1 w-10">
                                            <span>{star}</span>
                                            <Star className="text-yellow-400" size={16} />
                                        </div>
                                        <div className="w-48 bg-gray-700 rounded-full h-2.5">
                                            <div
                                                className="bg-yellow-400 h-2.5 rounded-full"
                                                style={{ width: `${percentage}%` }}
                                            />
                                        </div>
                                        <span>{count} ({percentage}%)</span>
                                    </div>
                                );
                            })}
                        </div>
                    </CardContent>
                </Card>

                <Card className="p-4 w-full">
                    <CardHeader>
                        <CardTitle>Net Promoter Score (NPS)</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">

                        <div className="text-5xl font-bold text-center">
                            {npsScore}
                            <span className="text-lg text-gray-500"> / 100</span>
                        </div>

                        <div className="space-y-2">
                            <p>⭐ Promoters (9-10): {promoters}</p>
                            <p>😐 Passives (7-8): {passives}</p>
                            <p>👎 Detractors (0-6): {detractors}</p>
                            <p>Total Ratings: {totalResponses}</p>
                        </div>
                    </CardContent>
                </Card>

            </div>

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
                                    <TableHead className="text-right">Feedbacks</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {locationStats.length > 0 ? (
                                    locationStats.map((loc) => (
                                        <TableRow key={loc.country}>
                                            <TableCell>{loc.country || 'Unknown'}</TableCell>
                                            <TableCell className="text-right">{loc._count.country}</TableCell>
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
                            <h1 className="text-4xl font-bold">{submissionCount}</h1>
                        </CardContent>
                    </Card>
                )}
            </div>

            <div>
                {sections.length > 0 ? (
                    <Tabs defaultValue={sections[0].id}>
                        <TabsList >
                            {sections.map((section) => (
                                <TabsTrigger key={section.id} value={section.id} className="whitespace-nowrap">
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
                                                        <TableHead>Form Field</TableHead>
                                                        <TableHead>Answer</TableHead>
                                                        <TableHead>Submitted At</TableHead>
                                                    </TableRow>
                                                </TableHeader>
                                                <TableBody>
                                                    {responses[section.id].map((response) => (
                                                        <TableRow key={response.id}>
                                                            <TableCell>{response.submissionId}</TableCell>
                                                            <TableCell>{response?.formField?.label}</TableCell>
                                                            <TableCell>{response.answer}</TableCell>
                                                            <TableCell>{new Date(response.createdAt).toLocaleString()}</TableCell>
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
