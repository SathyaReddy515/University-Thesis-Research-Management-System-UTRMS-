import { getTheses, getFaculty, scheduleViva } from "@/services/actions";
import { prisma } from "@/lib/prisma";
import { Calendar, Plus, CheckCircle2, AlertTriangle, Users, BookOpen, Clock, MapPin } from "lucide-react";
import { redirect } from "next/navigation";

export default async function AdminVivaPage({ searchParams }: { searchParams: any }) {
  const theses = await getTheses();
  const facultyList = await getFaculty();
  
  const successMsg = searchParams?.success;
  const errorMsg = searchParams?.error;

  // Fetch all scheduled vivas with details
  const scheduledVivas = await prisma.viva.findMany({
    include: {
      thesis: true,
      panels: {
        include: {
          faculty: { include: { user: true } },
        },
      },
    },
    orderBy: { vivaDate: "asc" },
  });

  async function handleSchedule(formData: FormData) {
    "use server";
    const thesisId = parseInt(formData.get("thesisId") as string);
    const date = formData.get("date") as string;
    const venue = formData.get("venue") as string;
    const panelIdsRaw = formData.getAll("panels") as string[];

    if (isNaN(thesisId) || !date || !venue || panelIdsRaw.length === 0) return;

    const session = await getServerSession(authOptions);
    const adminEmail = session?.user?.email || "ADMIN";

    const panelFacultyIds = panelIdsRaw.map((id) => parseInt(id));

    // Call the transaction
    const res = await scheduleViva(thesisId, date, venue, panelFacultyIds, adminEmail);

    if (res.success) {
      redirect("/admin/viva?success=Viva exam scheduled successfully! Transaction committed.");
    } else {
      redirect(`/admin/viva?error=${encodeURIComponent(res.error || "Failed to schedule viva")}`);
    }
  }

  // Candidates for scheduling: only theses in IN_PROGRESS or UNDER_REVIEW status
  const candidateTheses = theses.filter(
    (t) => t.status === "IN_PROGRESS" || t.status === "UNDER_REVIEW"
  );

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
        
        {/* Left: Scheduled Vivas */}
        <div className="lg:col-span-2 bg-slate-900/40 border border-slate-850 p-6 rounded-xl space-y-4 shadow-md overflow-x-auto">
          <h3 className="text-md font-bold text-slate-200 border-b border-slate-800 pb-3 flex items-center">
            <Calendar className="h-4.5 w-4.5 text-indigo-400 mr-2" />
            Scheduled Viva Defence Exams
          </h3>

          <div className="space-y-4">
            {scheduledVivas.length > 0 ? (
              scheduledVivas.map((v) => (
                <div key={v.id} className="p-4 rounded-lg bg-slate-950 border border-slate-900 space-y-3">
                  <div className="flex justify-between items-center">
                    <h4 className="text-sm font-bold text-slate-250 leading-snug">{v.thesis.title}</h4>
                    <span className={`text-[9px] px-2 py-0.5 rounded font-bold border ${
                      v.status === "SCHEDULED" 
                        ? "bg-indigo-950 text-indigo-400 border-indigo-500/20" 
                        : "bg-slate-900 text-slate-500 border-slate-800"
                    }`}>
                      {v.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-xs text-slate-400 pt-2 border-t border-slate-900/60">
                    <div className="flex items-center">
                      <Clock className="h-3.5 w-3.5 text-slate-500 mr-1.5" />
                      {new Date(v.vivaDate).toLocaleString()}
                    </div>
                    <div className="flex items-center">
                      <MapPin className="h-3.5 w-3.5 text-slate-500 mr-1.5" />
                      {v.venue}
                    </div>
                  </div>

                  {/* Panel members list */}
                  <div className="pt-2 space-y-1.5">
                    <span className="text-[9px] text-slate-550 font-semibold uppercase tracking-wider block">Panel Jury Members:</span>
                    <div className="flex flex-wrap gap-2">
                      {v.panels.map((p) => (
                        <span key={p.facultyId} className="inline-flex items-center px-2 py-1 rounded bg-slate-900 text-slate-300 text-[10px] border border-slate-850">
                          <Users className="h-3 w-3 text-indigo-400 mr-1" />
                          {p.faculty.user.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12 text-xs text-slate-550 italic bg-slate-950/20 border border-slate-850 rounded-lg">
                No viva exams scheduled yet.
              </div>
            )}
          </div>
        </div>

        {/* Right: Schedule Viva Form */}
        <div className="bg-slate-900/40 border border-slate-850 p-6 rounded-xl shadow-md">
          <h3 className="text-md font-bold text-slate-200 border-b border-slate-800 pb-3 flex items-center mb-4">
            <Plus className="h-4.5 w-4.5 text-indigo-400 mr-2" />
            Schedule Viva Defence
          </h3>

          {candidateTheses.length > 0 ? (
            <form action={handleSchedule} className="space-y-4">
              
              {/* Thesis Select */}
              <div className="space-y-1">
                <label htmlFor="thesisId" className="text-[10px] font-semibold text-slate-450 uppercase tracking-wide">
                  Thesis Project
                </label>
                <select
                  name="thesisId"
                  id="thesisId"
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-600 transition"
                >
                  {candidateTheses.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title.substring(0, 35)}... (ID: {t.id})
                    </option>
                  ))}
                </select>
              </div>

              {/* Date */}
              <div className="space-y-1">
                <label htmlFor="date" className="text-[10px] font-semibold text-slate-450 uppercase tracking-wide">
                  Defence Date & Time
                </label>
                <input
                  type="datetime-local"
                  name="date"
                  id="date"
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-600 transition font-mono"
                />
              </div>

              {/* Venue */}
              <div className="space-y-1">
                <label htmlFor="venue" className="text-[10px] font-semibold text-slate-450 uppercase tracking-wide">
                  Examination Venue
                </label>
                <input
                  type="text"
                  name="venue"
                  id="venue"
                  required
                  placeholder="e.g. Auditorium Room 4A"
                  className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-600 transition"
                />
              </div>

              {/* Panel Jury Members Select */}
              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide block mb-2">
                  Select Panel Jury (Select Multiple)
                </label>
                <div className="p-3 bg-slate-950 border border-slate-800 rounded space-y-2 max-h-[140px] overflow-y-auto">
                  {facultyList.map((f) => (
                    <label key={f.id} className="flex items-center space-x-2.5 text-xs text-slate-350 hover:text-slate-250 cursor-pointer">
                      <input
                        type="checkbox"
                        name="panels"
                        value={f.id}
                        className="rounded bg-slate-950 border-slate-800 text-indigo-600 h-3.5 w-3.5"
                      />
                      <span>{f.user.name} ({f.department.code})</span>
                    </label>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow transition"
              >
                Schedule Defence
              </button>
            </form>
          ) : (
            <div className="text-xs text-slate-500 italic p-3 text-center">
              No active research projects are ready to schedule viva defences. (Must be in progress or under review).
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

// NextAuth helper import inside server action
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
