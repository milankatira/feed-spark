import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function ProfileSettings() {
    return (
        <Card className="shadow-sm">
            <CardHeader>
                <CardTitle className="text-xl">Update Profile</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
                <div className="grid gap-4">
                    <div>
                        <Label htmlFor="name">Name</Label>
                        <Input id="name" placeholder="John Doe" />
                    </div>
                    <div>
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" type="email" placeholder="john@example.com" />
                    </div>
                </div>
                <Button className="w-full">Save Changes</Button>
            </CardContent>
        </Card>
    );
}
