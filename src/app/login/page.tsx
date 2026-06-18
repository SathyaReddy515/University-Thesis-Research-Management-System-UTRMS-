"use client";

import React, { useState, Suspense } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { GraduationCap, Lock, Mail, AlertTriangle, Key } from "lucide-react";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const errorMsg = searchParams.get("error");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setLoading(true);
    setLocalError("");

    try {
      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (res?.error) {
        setLocalError(res.error || "Invalid credentials. Please try again.");
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch (err) {
      setLocalError("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const loginPreset = (presetEmail: string, presetPw: string) => {
    setEmail(presetEmail);
    setPassword(presetPw);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8 text-slate-100">
      
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-2">
        <div className="inline-flex h-12 w-12 rounded-xl bg-indigo-950/60 border border-indigo-500/30 items-center justify-center text-indigo-400">
          <GraduationCap className="h-7 w-7" />
        </div>
        <h2 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
          UTRMS Portal
        </h2>
        <p className="text-xs text-slate-500 uppercase tracking-widest font-semibold">
          Thesis & Research Management System
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-slate-900 border border-slate-850 py-8 px-4 sm:rounded-xl sm:px-10 shadow-xl space-y-6">
          
          {/* Action Alerts */}
          {(localError || errorMsg) && (
            <div className="p-3.5 rounded-lg bg-red-950/60 border border-red-500/20 text-red-400 flex items-start text-xs leading-relaxed">
              <AlertTriangle className="h-4 w-4 mr-2 mt-0.5 flex-shrink-0" />
              <div>
                {localError || (errorMsg === "AccessDenied" ? "Access Denied: You do not have permissions for that role specific page." : "Authentication failed. Please check credentials.")}
              </div>
            </div>
          )}

          {/* Form */}
          <form className="space-y-5" onSubmit={handleLogin}>
            
            {/* Email */}
            <div className="space-y-1">
              <label htmlFor="email" className="text-[10px] font-semibold text-slate-450 uppercase tracking-wider">
                University Email Address
              </label>
              <div className="relative rounded-lg shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  type="email"
                  name="email"
                  id="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student1@utrms.edu"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-indigo-650 transition placeholder-slate-700"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1">
              <label htmlFor="password" className="text-[10px] font-semibold text-slate-450 uppercase tracking-wider">
                Account Password
              </label>
              <div className="relative rounded-lg shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  type="password"
                  name="password"
                  id="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-indigo-650 transition placeholder-slate-700"
                />
              </div>
            </div>

            {/* Login button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-lg text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition shadow shadow-indigo-900/30 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Authenticating..." : "Sign In to Portal"}
            </button>
          </form>

          {/* Quick-Login presets */}
          <div className="pt-6 border-t border-slate-850 space-y-4">
            <span className="text-[9px] font-semibold text-slate-500 uppercase tracking-wider block text-center">
              Evaluator Quick-Login Shortcuts
            </span>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => loginPreset("student1@utrms.edu", "student123")}
                className="py-2 px-1 rounded bg-slate-950 hover:bg-slate-850 border border-slate-850 text-[10px] font-medium text-slate-350 transition flex items-center justify-center"
              >
                <Key className="h-3 w-3 mr-1 text-indigo-400" /> Student
              </button>
              <button
                type="button"
                onClick={() => loginPreset("faculty1@utrms.edu", "faculty123")}
                className="py-2 px-1 rounded bg-slate-950 hover:bg-slate-850 border border-slate-850 text-[10px] font-medium text-slate-355 transition flex items-center justify-center"
              >
                <Key className="h-3 w-3 mr-1 text-indigo-400" /> Faculty
              </button>
              <button
                type="button"
                onClick={() => loginPreset("admin@utrms.edu", "admin123")}
                className="py-2 px-1 rounded bg-slate-950 hover:bg-slate-850 border border-slate-850 text-[10px] font-medium text-slate-360 transition flex items-center justify-center"
              >
                <Key className="h-3 w-3 mr-1 text-indigo-400" /> Admin
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400 text-xs">Loading Auth Form...</div>}>
      <LoginFormContent />
    </Suspense>
  );
}
