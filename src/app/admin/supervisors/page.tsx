import { getTheses, getFaculty, assignSupervisor } from "@/services/actions";
import { UserCheck, CheckCircle2, AlertTriangle, BookOpen, ShieldAlert } from "lucide-react";
import { redirect } from "next/navigation";

export default async function AdminSupervisorsPage({ searchParams }: { searchParams: any }) {
  const theses = await getTheses();
  const facultyList = await getFaculty();
  
  const successMsg = searchParams?.success;
  const errorMsg = searchParams?.error;

  async function handleAssign(formData: FormData) {
    "use server";
    const thesisId = parseInt(formData.get("thesisId") as string);
    const facultyId = parseInt(formData.get("facultyId") as string);
    const type = formData.get("type") as "SUPERVISOR" | "CO_SUPERVISOR";

    if (isNaN(thesisId) || isNaN(facultyId) || !type) return;

    // Calls stored procedure: AssignSupervisor
    const res = await assignSupervisor(thesisId, facultyId, type);

    if (res.success) {
      redirect("/admin/supervisors?success=Supervisor assigned successfully! Stored procedure and audit trigger executed.");
    } else {
      redirect(`/admin/supervisors?error=${encodeURIComponent(res.error || "Failed to assign supervisor")}`);
    }
  }

  // Filter theses that can have supervisors assigned (only those which are approved/in_progress/pending)
  const activeTheses = theses.filter((t) => t.status !== "COMPLETED" && t.status !== "FAILED");

  return (
    <div className="space-y-8 max-w-5xl animate-fade-in">
      
      {/* Banner */}
      {successMsg && (
        <div className="p-4 rounded-lg bg-emerald-950/60 border border-emerald-500/20 text-emerald-400 flex items-start text-xs">
          <CheckCircle2 className="h-4 w-4 mr-2 mt-0.5 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="p-4 rounded-lg bg-red-950/60 border border-red-500/20 text-red-400 flex items-start text-xs">
          <AlertTriangle className="h-4 w-4 mr-2 mt-0.5 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left: Current Supervisor Assignments list */}
        <div className="lg:col-span-2 bg-slate-900/40 border border-slate-850 p-6 rounded-xl space-y-4 shadow-md overflow-x-auto">
          <h3 className="text-md font-bold text-slate-200 border-b border-slate-800 pb-3 flex items-center">
            <BookOpen className="h-4.5 w-4.5 text-indigo-400 mr-2" />
            Active Thesis Project Supervisor Directory
          </h3>

          <div className="space-y-4">
            {theses.map((t) => (
              <div key={t.id} className="p-4 rounded-lg bg-slate-950 border border-slate-900 space-y-3">
                <div className="flex justify-between items-center">
                  <h4 className="text-sm font-bold text-slate-250 leading-snug">{t.title}</h4>
                  <span className="text-[9px] px-2 py-0.5 bg-slate-900 text-indigo-400 border border-slate-850 rounded uppercase font-semibold">
                    {t.status.replace("_", " ")}
                  </span>
                </div>
                
                {/* Member students */}
                <p className="text-[10px] text-slate-500">
                  Students: {t.members.map((m) => m.student.user.name).join(", ")}
                </p>

                {/* Supervisor Assignments list */}
                <div className="pt-2 border-t border-slate-900/60 space-y-1.5">
                  <span className="text-[9px] text-slate-550 font-semibold uppercase tracking-wider block">Assigned Faculty:</span>
                  {t.supervisors.length > 0 ? (
                    t.supervisors.map((s) => (
                      <div key={s.facultyId} className="flex justify-between items-center text-xs text-slate-350 bg-slate-900/40 px-2.5 py-1.5 rounded border border-slate-900">
                        <span className="font-semibold text-slate-300">{s.faculty.user.name}</span>
                        <span className="text-[9px] px-2 py-0.5 rounded bg-indigo-950/50 text-indigo-400 border border-indigo-500/10 font-bold tracking-wide uppercase">
                          {s.assignmentType}
                        </span>
                      </div>
                    ))
                  ) : (
                    <span className="text-xs text-slate-550 italic block pl-1">No faculty supervisors assigned yet.</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Assign Supervisor Form */}
        <div className="space-y-6">
          <div className="bg-slate-900/40 border border-slate-850 p-6 rounded-xl shadow-md">
            <h3 className="text-md font-bold text-slate-200 border-b border-slate-800 pb-3 flex items-center mb-4">
              <UserCheck className="h-4.5 w-4.5 text-indigo-400 mr-2" />
              Assign Research Advisor
            </h3>

            {activeTheses.length > 0 ? (
              <form action={handleAssign} className="space-y-4">
                
                {/* Thesis project select */}
                <div className="space-y-1">
                  <label htmlFor="thesisId" className="text-[10px] font-semibold text-slate-450 uppercase tracking-wide">
                    Select Thesis Project
                  </label>
                  <select
                    name="thesisId"
                    id="thesisId"
                    required
                    className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-600 transition"
                  >
                    {activeTheses.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.title.substring(0, 35)}... (ID: {t.id})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Faculty advisor select */}
                <div className="space-y-1">
                  <label htmlFor="facultyId" className="text-[10px] font-semibold text-slate-450 uppercase tracking-wide">
                    Select Faculty Advisor
                  </label>
                  <select
                    name="facultyId"
                    id="facultyId"
                    required
                    className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-600 transition"
                  >
                    {facultyList.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.user.name} ({f.designation} - {f.department.code})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Assignment Type select */}
                <div className="space-y-1">
                  <label htmlFor="type" className="text-[10px] font-semibold text-slate-450 uppercase tracking-wide">
                    Role Designation
                  </label>
                  <select
                    name="type"
                    id="type"
                    required
                    className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-600 transition font-semibold"
                  >
                    <option value="SUPERVISOR">SUPERVISOR (Primary)</option>
                    <option value="CO_SUPERVISOR">CO-SUPERVISOR (Associate)</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full py-2 rounded text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow transition"
                >
                  Invoke Assign Procedure
                </button>
              </form>
            ) : (
              <div className="text-xs text-slate-500 italic p-3 text-center">
                No active projects available to assign supervisors.
              </div>
            )}
          </div>

          {/* Stored procedure info card */}
          <div className="bg-slate-900/40 border border-slate-850 p-4 rounded-xl text-xs space-y-2">
            <h4 className="font-semibold text-slate-350 flex items-center">
              <ShieldAlert className="h-4 w-4 text-indigo-400 mr-1.5" />
              ADBMS Tech Stack Demo
            </h4>
            <p className="text-slate-500 leading-relaxed">
              This action invokes the MySQL stored procedure <code className="text-indigo-400 font-bold bg-slate-950/65 px-1 py-0.5 rounded">AssignSupervisor</code>, performing database checks and recording the change event in the central <code className="text-slate-400">AuditLog</code>.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
