"use client";

import * as React from "react";
import {
  SidebarProvider,
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarGroupAction,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
  SidebarMenuBadge,
  SidebarTrigger,
  SidebarInset,
  SidebarSeparator,
  SidebarRail,
  useSidebar,
} from "@repo/ui/components/ui/sidebar";
import { Button } from "@repo/ui/components/ui/button";
import { Separator } from "@repo/ui/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@repo/ui/components/ui/table";
import {
  Home,
  Settings,
  Users,
  FileText,
  ChevronRight,
  User2,
  Calendar,
  Stethoscope,
  Activity,
  ClipboardList,
  MessageSquare,
  Bell,
  HelpCircle,
  LogOut,
  ChevronDown,
  BarChart3,
  Folder,
  Plus,
  ChevronLeft,
  Search,
  TrendingUp,
  TrendingDown,
  DollarSign,
  UserPlus,
} from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@repo/ui/components/ui/collapsible";
 

function SidebarToggleButton() {
  const { toggleSidebar, state, open } = useSidebar();

  const handleToggle = React.useCallback(() => {
    console.log("Toggle clicked, current state:", state, "open:", open);
    toggleSidebar();
  }, [toggleSidebar, state, open]);

  return (
    <Button
      
      size="icon"
      onClick={handleToggle}
      className="absolute -right-4 top-4 z-20 h-8 w-8 rounded-full border bg-background shadow-md hover:bg-accent transition-transform"
      title={state === "expanded" ? "Collapse sidebar" : "Expand sidebar"}
    >
      {state === "expanded" ? (
        <ChevronLeft className="h-4 w-4" />
      ) : (
        <ChevronRight className="h-4 w-4" />
      )}
    </Button>
  );
}

export default function Page() {

  return (
    <>
       

    </>
  );
}
