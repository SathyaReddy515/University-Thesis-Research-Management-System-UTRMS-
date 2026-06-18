"use client";

import React from "react";
import SidebarLayout from "@/components/shared/SidebarLayout";
import { 
  LayoutDashboard, 
  Building, 
  Users, 
  UserCheck, 
  Calendar, 
  FileBarChart,
  User,
  FileText
} from "lucide-react";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const adminLinks = [
    { label: "Dashboard", href: "/admin/dashboard", icon: <LayoutDashboard className="h-5 w-5" /> },
    { label: "Departments", href: "/admin/departments", icon: <Building className="h-5 w-5" /> },
    { label: "Students", href: "/admin/students", icon: <Users className="h-5 w-5" /> },
    { label: "Faculty", href: "/admin/faculty", icon: <User className="h-5 w-5" /> },
    { label: "Supervisors", href: "/admin/supervisors", icon: <UserCheck className="h-5 w-5" /> },
    { label: "Reviewers", href: "/admin/reviewers", icon: <FileText className="h-5 w-5" /> },
    { label: "Viva Scheduling", href: "/admin/viva", icon: <Calendar className="h-5 w-5" /> },
    { label: "Reports & Audits", href: "/admin/reports", icon: <FileBarChart className="h-5 w-5" /> },
  ];

  return (
    <SidebarLayout title="Admin Workspace" links={adminLinks}>
      {children}
    </SidebarLayout>
  );
}
