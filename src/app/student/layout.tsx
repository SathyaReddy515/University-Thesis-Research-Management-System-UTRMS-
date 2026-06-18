"use client";

import React from "react";
import SidebarLayout from "@/components/shared/SidebarLayout";
import { 
  LayoutDashboard, 
  BookOpen, 
  FileCheck, 
  Upload, 
  MessageSquare, 
  Award 
} from "lucide-react";

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  const studentLinks = [
    { label: "Dashboard", href: "/student/dashboard", icon: <LayoutDashboard className="h-5 w-5" /> },
    { label: "My Thesis", href: "/student/thesis", icon: <BookOpen className="h-5 w-5" /> },
    { label: "Proposal Status", href: "/student/proposal", icon: <FileCheck className="h-5 w-5" /> },
    { label: "Upload Document", href: "/student/upload", icon: <Upload className="h-5 w-5" /> },
    { label: "Feedback", href: "/student/feedback", icon: <MessageSquare className="h-5 w-5" /> },
    { label: "Evaluation", href: "/student/evaluation", icon: <Award className="h-5 w-5" /> },
  ];

  return (
    <SidebarLayout title="Student Workspace" links={studentLinks}>
      {children}
    </SidebarLayout>
  );
}
