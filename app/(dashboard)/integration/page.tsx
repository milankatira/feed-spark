import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import Image from "next/image";

export default function IntegrationPage() {
    return (
        <div className="max-w-full mx-auto py-10 px-4 w-full">
            <h1 className="text-3xl font-bold mb-6">Integrations</h1>
            <p className="text-gray-600 mb-8">
                Connect your workspace with popular tools to enhance collaboration and productivity.
            </p>
                        
                                    <Separator className="my-10" />

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {/* Slack Integration Card */}
                <Card>
                    <CardHeader className="flex flex-row items-center space-x-4">
                        <Image
                            src="https://a.slack-edge.com/80588/marketing/img/icons/icon_slack_hash_colored.png"
                            alt="Slack Logo"
                            width={40}
                            height={40}
                        />
                        <div>
                            <CardTitle>Slack</CardTitle>
                            <CardDescription>Connect Slack to receive notifications directly in your channels.</CardDescription>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <Button variant="default" className="w-full">
                            Connect to Slack
                        </Button>
                    </CardContent>
                </Card>

                {/* Discord Integration Card */}
                <Card>
                    <CardHeader className="flex flex-row items-center space-x-4">
                        <Image
                            src="https://discord.com/assets/2c21aeda16de354ba5334551a883b481.png"
                            alt="Discord Logo"
                            width={40}
                            height={40}
                        />
                        <div>
                            <CardTitle>Discord</CardTitle>
                            <CardDescription>Integrate Discord to engage your community and get instant updates.</CardDescription>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <Button variant="default" className="w-full">
                            Connect to Discord
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
