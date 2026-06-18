import { getTheses, getFaculty, assignReviewer } from "@/services/actions";
import { FileText, Plus, Trash2, CheckCircle2, AlertTriangle, BookOpen, User } from "lucide-react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

export default async function AdminReviewersPage({ searchParams }: { searchParams: any }) {
  const theses = await getTheses();
  const facultyList = await getFaculty();
  
  const successMsg = searchParams?.success;
  const errorMsg = searchParams?.error;

  async function handleAssign(formData: FormData) {
    "use server";
    const thesisId = parseInt(formData.get("thesisId") as string);
    const facultyId = parseInt(formData.get("facultyId") as string);

    if (isNaN(thesisId) || isNaN(facultyId)) return;

    const res = await assignReviewer(thesisId, facultyId);

    if (res.success) {
      redirect("/admin/reviewers?success=Reviewer mapped successfully! Database updated.");
    } else {
      redirect(`/admin/reviewers?error=${encodeURIComponent(res.error || "Failed to assign reviewer")}`);
    }
  }

  async function handleDelete(formData: FormData) {
    "use server";
    const thesisId = parseInt(formData.get("thesisId") as string);
    const facultyId = parseInt(formData.get("facultyId") as string);

    if (isNaN(thesisId) || isNaN(facultyId)) return;

    try {
      await prisma.reviewerAssignment.delete({
        where: { thesisId_facultyId: { thesisId, facultyId } },
      });
      redirect("/admin/reviewers?success=Reviewer assignment deleted.");
    } catch (error: any) {
      redirect(`/admin/reviewers?error=${encodeURIComponent(error.message || "Failed to delete reviewer")}`);
    }
  }

  // Filter theses that are not completed or failed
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
        
        {/* Left: Current Reviewer Assignments list */}
        <div className="lg:col-span-2 bg-slate-900/40 border border-slate-850 p-6 rounded-xl space-y-4 shadow-md overflow-x-auto">
          <h3 className="text-md font-bold text-slate-200 border-b border-slate-800 pb-3 flex items-center">
            <BookOpen className="h-4.5 w-4.5 text-indigo-400 mr-2" />
            Active Thesis Project Reviewer Assignments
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
                
                {/* Reviewer Assignments list */}
                <div className="pt-2 border-t border-slate-900/60 space-y-1.5">
                  <span className="text-[9px] text-slate-550 font-semibold uppercase tracking-wider block">Assigned Reviewers:</span>
                  {t.reviewers.length > 0 ? (
                    t.reviewers.map((r) => (
                      <div key={r.facultyId} className="flex justify-between items-center text-xs text-slate-355 bg-slate-900/40 px-2.5 py-1.5 rounded border border-slate-900">
                        <span className="font-semibold text-slate-300 flex items-center">
                          <User className="h-3.5 w-3.5 text-cyan-400 mr-1.5" />
                          {r.faculty.user.name} ({r.faculty.designation} - {r.faculty.department.code})
                        </span>
                        <form action={handleDelete}>
                          <input type="hidden" name="thesisId" value={t.id} />
                          <input type="hidden" name="facultyId" value={r.facultyId} />
                          <button
                            type="submit"
                            className="p-1 text-slate-500 hover:text-red-400 transition"
                            title="Remove Reviewer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </form>
                      </div>
                    ))
                  ) : (
                    <span className="text-xs text-slate-550 italic block pl-1">No reviewer assigned yet.</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Assign Reviewer Form */}
        <div className="bg-slate-900/40 border border-slate-850 p-6 rounded-xl shadow-md">
          <h3 className="text-md font-bold text-slate-200 border-b border-slate-800 pb-3 flex items-center mb-4">
            <Plus className="h-4.5 w-4.5 text-indigo-400 mr-2" />
            Assign Thesis Reviewer
          </h3>

          {activeTheses.length > 0 ? (
            <form action={handleAssign} className="space-y-4">
              
              {/* Thesis select */}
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

              {/* Faculty select */}
              <div className="space-y-1">
                <label htmlFor="facultyId" className="text-[10px] font-semibold text-slate-450 uppercase tracking-wide">
                  Select Faculty Reviewer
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

              <button
                type="submit"
                className="w-full py-2 rounded text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow transition"
              >
                Map Reviewer Role
              </button>
            </form>
          ) : (
            <div className="text-xs text-slate-500 italic p-3 text-center">
              No active projects available to assign reviewers.
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
