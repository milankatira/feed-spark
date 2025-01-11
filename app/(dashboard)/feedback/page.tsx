"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, Loader2, Dot, MoreVertical, Pencil, Trash2, Eye } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { deleteFeedback, getFeedbackByUser } from "@/actions/feedback.action";
import FeedbackDialog from "@/components/Feedback/feedback-dialog";
import { useRouter } from "next/navigation";

interface Feedback {
    id: string;
    title: string;
    description: string;
    status: 'PENDING' |
    'UNDER_REVIEW' |
    'COMPLETED' |
    'REJECTED';
}

export default function FeedbackPage() {
    const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
    const [searchTerm, setSearchTerm] = useState<string>("");
    const [loading, setLoading] = useState<boolean>(true);

    const fetchFeedbacks = async () => {
        try {
            const userId = "6781593cfac0e50db1c027a6";
            const data = await getFeedbackByUser(userId);
            if (!data) return;
            setFeedbacks(data);
        } catch (error) {
            console.error("Error fetching feedbacks:", error);
        } finally {
            setLoading(false);
        }
    };
    useEffect(() => {

        fetchFeedbacks();
    }, []);

    const router = useRouter();

    const filteredFeedbacks = feedbacks.filter((feedback) =>
        feedback.title.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleEdit = (id: string) => {
        console.log("Edit feedback:", id);
        router.push(`feedback/${id}`)
    };

    const handleDelete = async (id: string) => {
        console.log("Delete feedback:", id);
        await deleteFeedback(id)
        await fetchFeedbacks()
    };

    const handleView = (id: string) => {
        console.log("View feedback:", id);
        router.push(`feedback/${id}?code=true`)
    };

    return (
        <div className="min-h-screen bg-background py-8 px-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-2xl font-semibold text-white">Feedback Flow</h1>
                    <p className="text-muted-foreground">Manage your feedback campaigns effortlessly.</p>
                </div>

                <FeedbackDialog
                    onSuccess={fetchFeedbacks}
                >
                    <Button className="px-6 py-3  rounded-lg ">
                        + New Feedback
                    </Button>
                </FeedbackDialog>
            </div>

            {/* Search Bar */}
            <div className="flex items-center mb-6">
                <Input
                    placeholder="Search feedbacks..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="max-w-md"
                />
                <Button variant="outline" size="icon" className="ml-2">
                    <Search className="h-5 w-5" />
                </Button>
            </div>

            {/* Feedback List */}
            {loading ? (
                <div className="flex justify-center items-center py-20">
                    <Loader2 className="animate-spin h-6 w-6 text-muted-foreground" />
                </div>
            ) : filteredFeedbacks.length === 0 ? (
                <div className="text-center text-muted-foreground py-20">
                    No feedbacks found.
                </div>
            ) : (
                <div className="space-y-4">
                    {filteredFeedbacks.map((feedback) => (
                        <Card
                            key={feedback.id}
                            className="flex justify-between items-center px-4 py-3 bg-[#1a1a1a] hover:bg-[#2a2a2a] transition rounded-lg cursor-pointer"
                        >
                            <div className="flex items-center gap-4">
                                <div className="h-8 w-8 flex items-center justify-center bg-purple-500 text-white rounded-full uppercase">
                                    {feedback.title.charAt(0)}
                                </div>
                                <div>
                                    <h2 className="font-medium text-white">{feedback.title}</h2>
                                    <p className="text-xs text-muted-foreground">{feedback.description}</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                {feedback.status === "COMPLETED" ? (
                                    <Badge variant='secondary' className="flex items-center gap-1">
                                        <Dot className="h-4 w-4 text-green-500" />
                                        Live
                                    </Badge>
                                ) : (
                                    <Badge variant="secondary" className="flex items-center gap-1">
                                        <Dot className="h-4 w-4 text-gray-400" />
                                        Draft
                                    </Badge>
                                )}

                                {/* 3-Dot Menu */}
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" size="icon" className="hover:bg-muted/50">
                                            <MoreVertical className="h-5 w-5 text-muted-foreground" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end" className="bg-[#1a1a1a]">
                                        <DropdownMenuItem onClick={() => handleEdit(feedback.id)} className="cursor-pointer hover:bg-[#2a2a2a]">
                                            <Pencil className="h-4 w-4 mr-2" />
                                            Edit
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => handleDelete(feedback.id)} className="cursor-pointer hover:bg-[#2a2a2a] text-red-500">
                                            <Trash2 className="h-4 w-4 mr-2" />
                                            Delete
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => handleView(feedback.id)} className="cursor-pointer hover:bg-[#2a2a2a]">
                                            <Eye className="h-4 w-4 mr-2" />
                                            View
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
