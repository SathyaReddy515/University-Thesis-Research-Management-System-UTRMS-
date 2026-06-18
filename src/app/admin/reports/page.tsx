import { getReportsData, evaluateThesis, getTheses } from "@/services/actions";
import { prisma } from "@/lib/prisma";
import { 
  FileBarChart, 
  CheckCircle2, 
  AlertTriangle, 
  Plus, 
  History, 
  ShieldAlert,
  GraduationCap,
  Users,
  Calendar,
  Layers,
  Award
} from "lucide-react";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

export default async function AdminReportsPage({ searchParams }: { searchParams: any }) {
  const reports = await getReportsData();
  const theses = await getTheses();
  
  const successMsg = searchParams?.success;
  const errorMsg = searchParams?.error;

  // Filter theses that can be evaluated (must be active and not already completed)
  const candidateTheses = theses.filter(
    (t) => t.status !== "COMPLETED" && t.status !== "FAILED"
  );

  async function handleEvaluation(formData: FormData) {
    "use server";
    const thesisId = parseInt(formData.get("thesisId") as string);
    const presentation = parseFloat(formData.get("presentation") as string);
    const report = parseFloat(formData.get("report") as string);
    const viva = parseFloat(formData.get("viva") as string);

    if (isNaN(thesisId) || isNaN(presentation) || isNaN(report) || isNaN(viva)) return;

    const session = await getServerSession(authOptions);
    const adminEmail = session?.user?.email || "ADMIN";

    // Call final evaluation transaction (which invokes Stored Procedure: CalculateGrade)
    const res = await evaluateThesis(thesisId, presentation, report, viva, adminEmail);

    if (res.success && res.data) {
      redirect(`/admin/reports?success=Evaluation finalized successfully! Total Score: ${res.data.totalMarks}/100, Stored Procedure calculated Grade: ${res.data.grade}.`);
    } else {
      redirect(`/admin/reports?error=${encodeURIComponent(res.error || "Failed to finalize evaluation")}`);
    }
  }

  return (
    <div className="space-y-12 max-w-7xl animate-fade-in">
      
      {/* Banner */}
      {successMsg && (
        <div className="p-4 rounded-lg bg-emerald-950/60 border border-emerald-500/20 text-emerald-400 flex items-start text-xs">
          <CheckCircle2 className="h-4.5 w-4.5 mr-2.5 mt-0.5 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="p-4 rounded-lg bg-red-950/60 border border-red-500/20 text-red-400 flex items-start text-xs">
          <AlertTriangle className="h-4.5 w-4.5 mr-2.5 mt-0.5 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* 1. Final Evaluation Transaction Form */}
      <div className="bg-slate-900/40 border border-slate-850 p-6 rounded-xl shadow-md">
        <h3 className="text-md font-bold text-slate-200 border-b border-slate-800 pb-3 flex items-center mb-6">
          <Award className="h-5 w-5 text-indigo-400 mr-2" />
          Final Evaluation & Automated Grade Calculator (Stored Procedure & Transaction)
        </h3>

        {candidateTheses.length > 0 ? (
          <form action={handleEvaluation} className="grid grid-cols-1 md:grid-cols-5 gap-6 items-end">
            {/* Thesis Select */}
            <div className="space-y-1.5 md:col-span-2">
              <label htmlFor="thesisId" className="text-[10px] font-semibold text-slate-450 uppercase tracking-wide">
                Thesis Project Title
              </label>
              <select
                name="thesisId"
                id="thesisId"
                required
                className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-600 transition"
              >
                {candidateTheses.map((t) => (
                  <option key={t.id} value={t.id}>
                    [{t.status.replace("_", " ")}] {t.title.substring(0, 30)}...
                  </option>
                ))}
              </select>
            </div>

            {/* Presentation Marks */}
            <div className="space-y-1.5">
              <label htmlFor="presentation" className="text-[10px] font-semibold text-slate-450 uppercase tracking-wide">
                Presentation (Max 30)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="30"
                name="presentation"
                id="presentation"
                required
                placeholder="25.50"
                className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-600 transition font-mono"
              />
            </div>

            {/* Report Marks */}
            <div className="space-y-1.5">
              <label htmlFor="report" className="text-[10px] font-semibold text-slate-450 uppercase tracking-wide">
                Report (Max 40)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="40"
                name="report"
                id="report"
                required
                placeholder="35.00"
                className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-600 transition font-mono"
              />
            </div>

            {/* Viva Marks */}
            <div className="space-y-1.5">
              <label htmlFor="viva" className="text-[10px] font-semibold text-slate-450 uppercase tracking-wide">
                Viva Voce (Max 30)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="30"
                name="viva"
                id="viva"
                required
                placeholder="26.00"
                className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-600 transition font-mono"
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="w-full md:col-span-5 py-2.5 rounded text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-md shadow-indigo-900/30 transition flex items-center justify-center space-x-1.5 mt-2"
            >
              <ShieldAlert className="h-4 w-4" />
              <span>Commit Final Evaluation Transaction</span>
            </button>
          </form>
        ) : (
          <div className="text-center py-6 text-xs text-slate-550 italic bg-slate-950/20 border border-slate-850 rounded">
            No active theses are eligible for final grading evaluation.
          </div>
        )}
      </div>

      {/* 2. SQL VIEWS DATA DISPLAY */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* StudentProgressView */}
        <div className="bg-slate-900/40 border border-slate-850 p-6 rounded-xl shadow-md space-y-4">
          <h3 className="text-sm font-bold text-slate-200 border-b border-slate-800 pb-3 flex items-center">
            <GraduationCap className="h-4.5 w-4.5 text-indigo-400 mr-2" />
            Student Progress Summary (StudentProgressView)
          </h3>
          <div className="overflow-x-auto max-h-[300px] overflow-y-auto pr-1">
            <table className="w-full text-xs text-left text-slate-350">
              <thead className="text-[10px] uppercase bg-slate-950 text-slate-500 border border-slate-850">
                <tr>
                  <th className="px-3 py-2">Roll No</th>
                  <th className="px-3 py-2">Student</th>
                  <th className="px-3 py-2">Thesis Title</th>
                  <th className="px-3 py-2 text-right">Progress</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850">
                {reports.studentProgress.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-950/30 transition">
                    <td className="px-3 py-2 font-mono text-indigo-400 font-bold">{row.roll_number}</td>
                    <td className="px-3 py-2 font-medium text-slate-250">{row.student_name}</td>
                    <td className="px-3 py-2 truncate max-w-[150px]" title={row.thesis_title}>{row.thesis_title}</td>
                    <td className="px-3 py-2 text-right font-extrabold text-slate-200">{Number(row.progress_percentage)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* FacultyWorkloadView */}
        <div className="bg-slate-900/40 border border-slate-850 p-6 rounded-xl shadow-md space-y-4">
          <h3 className="text-sm font-bold text-slate-200 border-b border-slate-800 pb-3 flex items-center">
            <Users className="h-4.5 w-4.5 text-indigo-400 mr-2" />
            Faculty Advisor Workloads (FacultyWorkloadView)
          </h3>
          <div className="overflow-x-auto max-h-[300px] overflow-y-auto pr-1">
            <table className="w-full text-xs text-left text-slate-350">
              <thead className="text-[10px] uppercase bg-slate-950 text-slate-500 border border-slate-850">
                <tr>
                  <th className="px-3 py-2">Faculty Member</th>
                  <th className="px-3 py-2">Email</th>
                  <th className="px-3 py-2 text-right">Assigned Theses</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850">
                {reports.facultyWorkload.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-950/30 transition">
                    <td className="px-3 py-2 font-medium text-slate-250">{row.faculty_name}</td>
                    <td className="px-3 py-2 text-slate-500">{row.email}</td>
                    <td className="px-3 py-2 text-right font-bold text-slate-200">{Number(row.assigned_thesis_count)} Projects</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* PendingReviewView */}
        <div className="bg-slate-900/40 border border-slate-850 p-6 rounded-xl shadow-md space-y-4">
          <h3 className="text-sm font-bold text-slate-200 border-b border-slate-800 pb-3 flex items-center">
            <Layers className="h-4.5 w-4.5 text-indigo-400 mr-2" />
            Pending Document Reviews (PendingReviewView)
          </h3>
          <div className="overflow-x-auto max-h-[300px] overflow-y-auto pr-1">
            <table className="w-full text-xs text-left text-slate-350">
              <thead className="text-[10px] uppercase bg-slate-950 text-slate-500 border border-slate-850">
                <tr>
                  <th className="px-3 py-2">Assigned Reviewer</th>
                  <th className="px-3 py-2">Thesis Title</th>
                  <th className="px-3 py-2">File Name</th>
                  <th className="px-3 py-2 text-right">Draft Version</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850">
                {reports.pendingReviews.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-950/30 transition">
                    <td className="px-3 py-2 font-medium text-slate-250">{row.faculty_name}</td>
                    <td className="px-3 py-2 truncate max-w-[120px]" title={row.thesis_title}>{row.thesis_title}</td>
                    <td className="px-3 py-2 truncate max-w-[100px]" title={row.file_name}>{row.file_name}</td>
                    <td className="px-3 py-2 text-right font-bold text-indigo-400 font-mono">v{row.version_no}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* UpcomingVivaView */}
        <div className="bg-slate-900/40 border border-slate-850 p-6 rounded-xl shadow-md space-y-4">
          <h3 className="text-sm font-bold text-slate-200 border-b border-slate-800 pb-3 flex items-center">
            <Calendar className="h-4.5 w-4.5 text-indigo-400 mr-2" />
            Upcoming Viva defences (UpcomingVivaView)
          </h3>
          <div className="overflow-x-auto max-h-[300px] overflow-y-auto pr-1">
            <table className="w-full text-xs text-left text-slate-350">
              <thead className="text-[10px] uppercase bg-slate-950 text-slate-500 border border-slate-850">
                <tr>
                  <th className="px-3 py-2">Thesis Title</th>
                  <th className="px-3 py-2">Defence Date</th>
                  <th className="px-3 py-2">Venue Room</th>
                  <th className="px-3 py-2 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850">
                {reports.upcomingVivas.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-950/30 transition">
                    <td className="px-3 py-2 font-medium text-slate-250 truncate max-w-[150px]" title={row.thesis_title}>{row.thesis_title}</td>
                    <td className="px-3 py-2 font-mono">{new Date(row.viva_date).toLocaleString()}</td>
                    <td className="px-3 py-2 text-slate-300">{row.venue}</td>
                    <td className="px-3 py-2 text-right text-indigo-400 font-bold uppercase">{row.thesis_status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* 3. AUDIT LOGGING HISTORICAL ARCHIVE */}
      <div className="bg-slate-900/40 border border-slate-850 p-6 rounded-xl shadow-md space-y-4">
        <h3 className="text-md font-bold text-slate-200 border-b border-slate-800 pb-3 flex items-center">
          <History className="h-5 w-5 text-indigo-400 mr-2" />
          Central Database Mutation Logs (AuditLog)
        </h3>

        <div className="overflow-x-auto max-h-[400px] overflow-y-auto pr-1">
          <table className="w-full text-xs text-left text-slate-350 min-w-[700px]">
            <thead className="text-[10px] uppercase bg-slate-950 text-slate-500 border border-slate-850">
              <tr>
                <th className="px-4 py-3">Log ID</th>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">Table</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Record ID</th>
                <th className="px-4 py-3">Old Values</th>
                <th className="px-4 py-3">New Values</th>
                <th className="px-4 py-3">Performed By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-850">
              {reports.auditLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-950/40 transition">
                  <td className="px-4 py-3 font-mono font-bold text-indigo-400">{log.id}</td>
                  <td className="px-4 py-3 text-slate-500">{new Date(log.performedAt).toLocaleString()}</td>
                  <td className="px-4 py-3 font-semibold text-slate-300">{log.tableName}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                      log.action === "INSERT" 
                        ? "bg-emerald-950/60 text-emerald-400 border border-emerald-500/10"
                        : log.action === "UPDATE"
                        ? "bg-cyan-950/60 text-cyan-400 border border-cyan-500/10"
                        : "bg-red-950/60 text-red-400 border border-red-500/10"
                    }`}>
                      {log.action}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono font-bold">{log.recordId}</td>
                  <td className="px-4 py-3 text-slate-500 truncate max-w-[150px]" title={log.oldValues || "NULL"}>{log.oldValues || "NULL"}</td>
                  <td className="px-4 py-3 text-slate-300 truncate max-w-[200px]" title={log.newValues || "NULL"}>{log.newValues || "NULL"}</td>
                  <td className="px-4 py-3 font-medium text-slate-400">{log.performedBy}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
