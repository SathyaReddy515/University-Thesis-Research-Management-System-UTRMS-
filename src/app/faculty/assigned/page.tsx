import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getFacultyAssignedTheses } from "@/services/actions";
import { BookOpen, Users, CheckCircle2, Clock, Calendar, User, FileDown } from "lucide-react";
import { prisma } from "@/lib/prisma";

export default async function FacultyAssignedThesisPage() {
  const session = await getServerSession(authOptions);
  
  if (!session?.user?.id) {
    return <div className="text-red-400">Unauthorized</div>;
  }

  const faculty = await prisma.faculty.findUnique({
    where: { userId: parseInt(session.user.id) },
  });

  if (!faculty) {
    return <div className="text-slate-400">Faculty profile not found.</div>;
  }

  const theses = await getFacultyAssignedTheses(parseInt(session.user.id));

  return (
    <div className="space-y-8 max-w-5xl animate-fade-in">
      {theses.length > 0 ? (
        <div className="space-y-8">
          {theses.map((t) => {
            const role = t.supervisors.find((s) => s.facultyId === faculty.id);
            const isReviewer = t.reviewers.some((r) => r.facultyId === faculty.id);
            
            return (
              <div key={t.id} className="bg-slate-900/40 border border-slate-850 p-6 rounded-xl space-y-6">
                
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
                  <div className="space-y-1">
                    <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-indigo-950 text-indigo-400 font-bold border border-indigo-500/10 tracking-wide uppercase">
                      {t.status.replace("_", " ")}
                    </span>
                    <h3 className="text-lg font-bold text-slate-200 mt-1">{t.title}</h3>
                  </div>
                  <span className="text-xs px-3 py-1 rounded bg-slate-950 border border-slate-900 text-slate-400 font-semibold uppercase">
                    {role ? role.assignmentType : isReviewer ? "REVIEWER" : "ASSIGNED"}
                  </span>
                </div>

                {/* Grid details */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Left: Metadata & Group members */}
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Abstract</h4>
                      <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">{t.description}</p>
                    </div>

                    <div>
                      <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Student Members</h4>
                      <div className="mt-1.5 space-y-1.5">
                        {t.members.map((m) => (
                          <div key={m.studentId} className="flex items-center text-xs text-slate-350 font-medium">
                            <Users className="h-3.5 w-3.5 text-indigo-400 mr-2" />
                            {m.student.user.name} ({m.student.rollNumber})
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Middle: Milestone checklist */}
                  <div className="space-y-4">
                    <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Milestone Tracker</h4>
                    <div className="space-y-2.5">
                      {t.milestones.map((m) => {
                        const isCompleted = m.status === "COMPLETED";
                        return (
                          <div key={m.id} className="flex items-center space-x-2.5 text-xs">
                            {isCompleted ? (
                              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                            ) : (
                              <Clock className="h-4 w-4 text-slate-650" />
                            )}
                            <span className={isCompleted ? "text-slate-300" : "text-slate-500"}>
                              {m.name.replace("_", " ")}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Right: Document history */}
                  <div className="space-y-4">
                    <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Document Artifacts</h4>
                    <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1">
                      {t.documents.length > 0 ? (
                        t.documents.map((d) => (
                          <div key={d.id} className="flex items-center justify-between p-2.5 rounded bg-slate-950 border border-slate-900">
                            <div className="overflow-hidden pr-2">
                              <h5 className="text-[11px] font-medium text-slate-300 truncate" title={d.fileName}>
                                {d.fileName}
                              </h5>
                              <p className="text-[9px] text-slate-500">
                                v{d.versionNo} • {new Date(d.uploadedAt).toLocaleDateString()}
                              </p>
                            </div>
                            <a
                              href={d.filePath}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1 rounded bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 transition"
                              title="Download"
                            >
                              <FileDown className="h-3.5 w-3.5" />
                            </a>
                          </div>
                        ))
                      ) : (
                        <div className="text-xs text-slate-600 italic">No files uploaded yet.</div>
                      )}
                    </div>
                  </div>

                </div>

              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-12 text-center max-w-xl mx-auto shadow-md">
          <BookOpen className="h-12 w-12 text-slate-650 mx-auto mb-4" />
          <h2 className="text-lg font-bold text-slate-200">No Supervised Theses</h2>
          <p className="text-sm text-slate-500 mt-2">
            You are not currently registered as a supervisor, co-supervisor, or reviewer for any active thesis projects.
          </p>
        </div>
      )}
    </div>
  );
}
