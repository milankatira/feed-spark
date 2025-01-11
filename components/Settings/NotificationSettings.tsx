import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useState } from 'react';

export default function NotificationSettings() {
    const [emailNotif, setEmailNotif] = useState(true);
    const [smsNotif, setSmsNotif] = useState(false);

    return (
        <Card className="shadow-sm">
            <CardHeader>
                <CardTitle className="text-xl">Notifications</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                    <Label>Email Notifications</Label>
                    <Switch checked={emailNotif} onCheckedChange={setEmailNotif} />
                </div>
                <div className="flex items-center justify-between">
                    <Label>SMS Notifications</Label>
                    <Switch checked={smsNotif} onCheckedChange={setSmsNotif} />
                </div>
            </CardContent>
        </Card>
    );
}
