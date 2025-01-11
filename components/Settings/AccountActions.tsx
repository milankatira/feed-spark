import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LogOut, Trash2 } from 'lucide-react';

export default function AccountActions() {
    const handleLogout = () => alert("Logged out");
    const handleDeleteAccount = () => confirm("Are you sure you want to delete your account?") && alert("Account deleted");

    return (
        <Card className="shadow-sm">
            <CardHeader>
                <CardTitle className="text-xl">Account Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <Button onClick={handleLogout} variant="outline" className="w-full flex items-center gap-2">
                    <LogOut className="h-4 w-4" /> Logout
                </Button>
                <Button onClick={handleDeleteAccount} variant="destructive" className="w-full flex items-center gap-2">
                    <Trash2 className="h-4 w-4" /> Delete Account
                </Button>
            </CardContent>
        </Card>
    );
}
