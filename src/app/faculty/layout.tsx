"use client";

import React from "react";
import SidebarLayout from "@/components/shared/SidebarLayout";
import { 
  LayoutDashboard, 
  BookOpen, 
  FileEdit, 
  MessageSquare 
} from "lucide-react";

export default function FacultyLayout({ children }: { children: React.ReactNode }) {
  const facultyLinks = [
    { label: "Dashboard", href: "/faculty/dashboard", icon: <LayoutDashboard className="h-5 w-5" /> },
    { label: "Assigned Thesis", href: "/faculty/assigned", icon: <BookOpen className="h-5 w-5" /> },
    { label: "Review Submission", href: "/faculty/review", icon: <FileEdit className="h-5 w-5" /> },
    { label: "Feedback Management", href: "/faculty/feedback", icon: <MessageSquare className="h-5 w-5" /> },
  ];

  return (
    <SidebarLayout title="Faculty Workspace" links={facultyLinks}>
      {children}
    </SidebarLayout>
  );
}
