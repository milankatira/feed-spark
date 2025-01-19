'use client';

import { useEffect, useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import Image from "next/image";
import { findConnectionByUserId } from '@/actions/connection.action';

export default function ConnectionsPage() {
    const userId = "6781593cfac0e50db1c027a6";

    const [connections, setConnections] = useState({
        googleDrive: true,
        discord: false,
        notion: false,
        slack: false,
    });

    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        async function fetchConnections() {
            setLoading(true);
            const data = await findConnectionByUserId(userId);

            if (Array.isArray(data)) {
                data.forEach((connection) => {
                    if (connection.type === "GoogleDrive") setConnections(prev => ({ ...prev, googleDrive: true }));
                    if (connection.type === "Discord") setConnections(prev => ({ ...prev, discord: true }));
                    if (connection.type === "Notion") setConnections(prev => ({ ...prev, notion: true }));
                    if (connection.type === "Slack") setConnections(prev => ({ ...prev, slack: true }));
                });
            }
            setLoading(false);
        }

        fetchConnections();
    }, [userId]);

    const integrations = [
        {
            name: "Discord",
            description: "Connect your Discord to send notifications and messages.",
            isConnected: connections.discord,
            icon: "https://discord.com/assets/2c21aeda16de354ba5334551a883b481.png",
        },
        {
            name: "Slack",
            description: "Use Slack to send notifications to team members.",
            isConnected: connections.slack,
            icon: "https://a.slack-edge.com/80588/marketing/img/icons/icon_slack_hash_colored.png",
        },
    ];

    return (
        <div className="max-w-lg mx-5 py-10 px-4">
            <h1 className="text-3xl font-bold mb-4">Connections</h1>
            <p className="mb-4 opacity-70">
                Connect all your apps directly from here. You may need to reconnect these apps regularly to refresh verification.
            </p>

            <Separator className="my-6" />

            <div className="flex flex-col space-y-4">
                {integrations.map((integration, index) => (
                    <Card key={index} className="flex items-center justify-between px-4 py-4 shadow-md">
                        <div className="flex items-center space-x-4">
                            <Image
                                src={integration.icon}
                                alt={`${integration.name} Logo`}
                                width={40}
                                height={40}
                                className="rounded-md"
                            />
                            <div>
                                <CardTitle className="text-lg font-medium">{integration.name}</CardTitle>
                                <CardDescription className="text-sm">{integration.description}</CardDescription>
                            </div>
                        </div>
                        <Button
                            variant={integration.isConnected ? 'ghost' : "default"}
                            className="px-4 py-2 text-sm"
                        >
                            {loading
                                ? 'Loading...'
                                : integration.isConnected
                                    ? 'Connected'
                                    : 'Connect'}
                        </Button>
                    </Card>
                ))}
            </div>
        </div>
    );
}
