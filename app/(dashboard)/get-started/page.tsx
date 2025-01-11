"use client";

import { ChevronDown, TrendingUp } from "lucide-react";
// Importing ShadCN UI components individually
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";


import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import FeedbackDialog from "@/components/Feedback/feedback-dialog";


// Dummy Feedback Data
const feedbacks = [
    { id: 1, title: "Add Dark Mode", description: "Implement a dark mode theme.", status: "Pending" },
    { id: 2, title: "Fix Loading Bug", description: "App hangs on load.", status: "Under Review" },
    { id: 3, title: "Export Data", description: "Allow exporting data to CSV.", status: "Completed" },
];

export default function FeedbackFlowPage() {
    return (
        <div className="p-8 bg-gray-100 min-h-screen space-y-8 w-full">
            {/* Feedback Creation Card */}
            <Card className="bg-gradient-to-r from-indigo-700 to-purple-600 text-white shadow-lg">
                <CardHeader>
                    <CardTitle>Collect Feedback Easily</CardTitle>
                    <CardDescription>
                        Create feedback forms in minutes to understand user needs and drive improvements.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <FeedbackDialog>
                        <Button className="px-6 py-3  rounded-lg ">
                            + New Feedback
                        </Button>
                    </FeedbackDialog>
                </CardContent>
            </Card>

            {/* Feedback Campaign Creation */}
            <Card>
                <CardHeader>
                    <CardTitle>Create Your First Feedback Campaign</CardTitle>
                </CardHeader>
                <CardContent className="space-y-8">
                    {/* Step 1: Select Code */}
                    <div>
                        <h3 className="font-semibold text-lg">STEP 1 - Select Code</h3>
                        <Select>
                            <SelectTrigger className="w-full mt-2">
                                <SelectValue placeholder="Select Code Format" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="react">React</SelectItem>
                                <SelectItem value="vue">Vue</SelectItem>
                                <SelectItem value="angular">Angular</SelectItem>
                            </SelectContent>
                        </Select>

                        <Input
                            type="text"
                            placeholder="Allowed Origins (e.g., https://example.com)"
                            className="mt-3"
                            defaultValue="https://www.feedback.plgos.com/, http://localhost:3002/"
                        />
                    </div>

                    {/* Step 2: Copy & Paste the Code */}
                    <div>
                        <h3 className="font-semibold text-lg">STEP 2 - Copy & Paste the Code</h3>
                        <Button variant="outline" className="w-full flex justify-between">
                            Show Code Snippet <ChevronDown />
                        </Button>
                    </div>

                    {/* Step 3: Verify & Complete */}
                    <div>
                        <h3 className="font-semibold text-lg">STEP 3 - Verify & Complete</h3>
                        <Button className="w-full bg-green-600 hover:bg-green-700 text-white">
                            Verify Integration
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Feedback List */}
            <Card>
                <CardHeader>
                    <CardTitle>📝 Recent Feedback</CardTitle>
                    <CardDescription>Manage all user feedback submissions.</CardDescription>
                </CardHeader>
                <CardContent>
                    <table className="w-full border-collapse">
                        <thead>
                            <tr>
                                <th className="text-left p-2 border-b">Title</th>
                                <th className="text-left p-2 border-b">Description</th>
                                <th className="text-left p-2 border-b">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {feedbacks.map((feedback) => (
                                <tr key={feedback.id}>
                                    <td className="p-2 border-b">{feedback.title}</td>
                                    <td className="p-2 border-b">{feedback.description}</td>
                                    <td className="p-2 border-b">
                                        <Badge
                                            variant={
                                                feedback.status === "Completed"
                                                    ? 'outline'
                                                    : feedback.status === "Pending"
                                                        ? 'secondary'
                                                        : 'default'
                                            }
                                        >
                                            {feedback.status}
                                        </Badge>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </CardContent>
            </Card>

            {/* Insights Card */}
            <Card>
                <CardHeader>
                    <CardTitle>📊 Feedback Insights</CardTitle>
                    <CardDescription>Track progress over the last 6 months.</CardDescription>
                </CardHeader>
                <CardFooter>
                    <div className="flex items-center gap-2 text-green-600">
                        <TrendingUp size={20} />
                        <span>Feedback increased by 12% this month!</span>
                    </div>
                </CardFooter>
            </Card>
        </div>
    );
}
