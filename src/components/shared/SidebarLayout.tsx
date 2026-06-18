"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { 
  LayoutDashboard, 
  BookOpen, 
  FileCheck, 
  Upload, 
  MessageSquare, 
  Award, 
  LogOut,
  Building,
  Users,
  UserCheck,
  Calendar,
  FileBarChart,
  User,
  GraduationCap
} from "lucide-react";

interface SidebarLink {
  label: string;
  href: string;
  icon: React.ReactNode;
}

interface SidebarLayoutProps {
  title: string;
  links: SidebarLink[];
  children: React.ReactNode;
}

export default function SidebarLayout({ title, links, children }: SidebarLayoutProps) {
  const { data: session } = useSession();
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await signOut({ callbackUrl: "/login" });
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between fixed top-0 bottom-0 left-0 z-20">
        <div>
          {/* Logo / Header */}
          <div className="h-16 flex items-center px-6 border-b border-slate-800 bg-slate-900/50 backdrop-blur-md">
            <GraduationCap className="h-8 w-8 text-indigo-400 mr-3 animate-pulse" />
            <span className="font-bold text-lg tracking-wider bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
              UTRMS Portal
            </span>
          </div>

          {/* User Profile Summary */}
          <div className="p-4 border-b border-slate-800/60 bg-slate-900/20">
            <div className="flex items-center space-x-3">
              <div className="h-10 w-10 rounded-full bg-indigo-950 border border-indigo-500/30 flex items-center justify-center text-indigo-400 font-bold">
                {session?.user?.name ? session.user.name.charAt(0) : <User />}
              </div>
              <div className="overflow-hidden">
                <h4 className="font-semibold text-sm truncate text-slate-200">
                  {session?.user?.name || "Loading..."}
                </h4>
                <p className="text-xs text-indigo-400 font-medium tracking-wide">
                  {session?.user?.role || "USER"}
                </p>
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1.5 overflow-y-auto">
            {links.map((link) => {
              const isActive = pathname === link.href || pathname.startsWith(link.href + "/");
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group ${
                    isActive
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-900/30"
                      : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                  }`}
                >
                  <span className={`mr-3 transition-transform duration-200 group-hover:scale-110 ${
                    isActive ? "text-white" : "text-slate-500 group-hover:text-indigo-400"
                  }`}>
                    {link.icon}
                  </span>
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer / Logout */}
        <div className="p-4 border-t border-slate-800">
          <button
            onClick={handleLogout}
            className="flex w-full items-center px-4 py-2.5 rounded-lg text-sm font-medium text-red-400 hover:bg-red-950/20 hover:text-red-300 transition-all duration-200 group"
          >
            <LogOut className="h-5 w-5 mr-3 text-red-500/70 group-hover:text-red-400 transition-transform duration-200 group-hover:translate-x-1" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 pl-64 flex flex-col min-h-screen">
        {/* Header */}
        <header className="h-16 border-b border-slate-800 bg-slate-900/30 backdrop-blur-md flex items-center justify-between px-8 sticky top-0 z-10">
          <h1 className="text-xl font-bold text-slate-200 tracking-tight">
            {title}
          </h1>
          <div className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-800 text-slate-400 border border-slate-700">
            ADBMS Engine v8.0
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-grow p-8 bg-slate-950">
          {children}
        </main>
      </div>
    </div>
  );
}
