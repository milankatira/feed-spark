import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function NodePanel() {
    return (
        <div className="p-4">
            <Card>
                <CardHeader>
                    <CardTitle>Discord Settings</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-gray-400">Connected to: <strong>fuzzie-production</strong></p>
                    <input
                        type="text"
                        placeholder="Message"
                        className="w-full p-2 mt-2 rounded bg-gray-700 text-white"
                    />
                    <Button className="w-full mt-4">Test Message</Button>
                    <Button variant="secondary" className="w-full mt-2">Save Template</Button>
                </CardContent>
            </Card>
        </div>
    );
}
