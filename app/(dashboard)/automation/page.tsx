/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation"; // To handle redirection
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button"; // Import Button
import { fetchUserWorkflows, toggleWorkflowPublishStatus } from "@/actions/workflowActions";
import { SlackIcon } from "@/components/icons/SlackIcon";
import { DiscordIcon } from "@/components/icons/DiscordIcon";

export default function WorkflowPage() {
    const [workflows, setWorkflows] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const router = useRouter(); // Initialize useRouter for navigation

    // Load workflows on mount
    useEffect(() => {
        const loadWorkflows = async () => {
            setLoading(true);
            const userId = "6781593cfac0e50db1c027a6"; // Replace with actual user ID
            const data = await fetchUserWorkflows(userId);
            setWorkflows(data);
            setLoading(false);
        };

        loadWorkflows();
    }, []);

    // Handle enabling/disabling a workflow
    const handleTogglePublish = async (workflowId: string, publish: boolean) => {
        try {
            const updatedWorkflow = await toggleWorkflowPublishStatus(workflowId, publish);
            setWorkflows((prevWorkflows) =>
                prevWorkflows.map((workflow) =>
                    workflow.id === workflowId ? { ...workflow, publish: updatedWorkflow.publish } : workflow
                )
            );
        } catch (error) {
            console.error("Error updating workflow status:", error);
        }
    };


    const handleAddWorkflow = () => {
        router.push("/automation/create");
    }

    return (
        <div className="p-6 space-y-4">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold">Automations</h1>
                <Button onClick={handleAddWorkflow}>+ Add Workflow</Button>
            </div>

            <div className="grid grid-cols-1 gap-4">
                {loading ? (
                    <p>Loading workflows...</p>
                ) : workflows.length > 0 ? (
                    workflows.map((workflow) => (
                        <Card
                            key={workflow._id}
                            className="flex items-center justify-between p-4 transition rounded-lg shadow-md"
                        >
                            <div>
                                <CardHeader>
                                    <CardTitle className="text-lg font-semibold">{workflow.title}</CardTitle>
                                </CardHeader>
                                <CardContent className="text-sm text-gray-600">
                                    <div className="flex items-center space-x-2">
                                        {/* Show destination icon */}
                                        {workflow.destination === "Slack" && <SlackIcon />}
                                        {workflow.destination === "Discord" && <DiscordIcon />}
                                        <span>{workflow.destination}</span>
                                    </div>
                                    <p>Custom Message: {workflow.customMessage}</p>
                                </CardContent>
                            </div>
                            <Switch
                                checked={workflow.publish}
                                onCheckedChange={(checked) => handleTogglePublish(workflow.id, checked)}
                            />
                        </Card>
                    ))
                ) : (
                    <p>No workflows found.</p>
                )}
            </div>
        </div>
    );
}
