import {
    BarChart2,
    ChevronUp,
    Home,
    MessageSquare,
    Settings,
    Users,
    Workflow,
    LogOut,
    Zap,
    Layers,
} from "lucide-react"; // Added Zap and Layers icons for Automation and Integration

import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@/components/ui/sidebar";

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { UserButton } from "@clerk/nextjs";
import Link from "next/link";

// Updated Menu Items with Automation and Integration
const items = [
    {
        title: "Dashboard",
        url: "/dashboard",
        icon: Home,
    },
    {
        title: "Users",
        url: "/users",
        icon: Users,
    },
    {
        title: "Feedback",
        url: "/feedback",
        icon: MessageSquare,
    },
    {
        title: "User Flows",
        url: "/user-flows",
        icon: Workflow,
    },
    {
        title: "Insight",
        url: "/insight",
        icon: BarChart2,
    },
    {
        title: "Automation",
        url: "/automation",
        icon: Zap, // New Icon for Automation
    },
    {
        title: "Integration",
        url: "/integration",
        icon: Layers, // New Icon for Integration
    },
    {
        title: "Settings",
        url: "/settings",
        icon: Settings,
    },
];

export function AppSidebar() {
    return (
        <Sidebar>
            <SidebarContent>
                <SidebarGroup>
                    <SidebarGroupLabel>Feed spark</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            {items.map((item) => (
                                <SidebarMenuItem key={item.title}>
                                    <SidebarMenuButton asChild>
                                        <Link href={item.url} className="flex items-center space-x-2">
                                            <item.icon size={18} />
                                            <span>{item.title}</span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            ))}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>

            <SidebarFooter>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <SidebarMenuButton>
                                    <UserButton />
                                    <ChevronUp className="ml-auto" />
                                </SidebarMenuButton>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                                side="top"
                                className="w-[--radix-popper-anchor-width]"
                            >
                                <DropdownMenuItem>
                                    <a href="/settings">Account Settings</a>
                                </DropdownMenuItem>
                                <DropdownMenuItem>
                                    <a href="/billing">Billing</a>
                                </DropdownMenuItem>
                                <DropdownMenuItem>
                                    <a href="/logout" className="text-red-500 flex items-center">
                                        <LogOut size={16} className="mr-2" />
                                        Sign Out
                                    </a>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarFooter>
        </Sidebar>
    );
}
