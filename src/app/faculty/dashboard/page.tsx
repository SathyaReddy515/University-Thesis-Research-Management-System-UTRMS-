import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getFacultyAssignedTheses } from "@/services/actions";
import { DBService } from "@/services/dbService";
import { prisma } from "@/lib/prisma";
import { 
  BookOpen, 
  Clock, 
  Calendar, 
  User, 
  Users, 
  FileText, 
  FileEdit, 
  ArrowRight
} from "lucide-react";
import Link from "next/link";

export default async function FacultyDashboardPage() {
  const session = await getServerSession(authOptions);
  
  if (!session?.user?.id) {
    return <div className="text-red-400">Unauthorized</div>;
  }

  // Get Faculty profile
  const faculty = await prisma.faculty.findUnique({
    where: { userId: parseInt(session.user.id) },
  });

  if (!faculty) {
    return <div className="text-slate-400">Faculty profile not found.</div>;
  }

  // Fetch assigned theses
  const theses = await getFacultyAssignedTheses(parseInt(session.user.id));

  // Fetch all pending reviews from the database view
  const allPendingReviews = await DBService.getPendingReviewView();
  // Filter pending reviews for this faculty member specifically
  const myPendingReviews = allPendingReviews.filter((r) => r.faculty_id === faculty.id);

  // Fetch upcoming vivas for this faculty member
  const allUpcomingVivas = await prisma.viva.findMany({
    where: {
      status: "SCHEDULED",
      panels: {
        some: { facultyId: faculty.id },
      },
    },
    include: {
      thesis: true,
      panels: { include: { faculty: { include: { user: true } } } },
    },
  });

  // Calculate quick metrics
  const supervisedCount = theses.filter((t) => 
    t.supervisors.some((s) => s.facultyId === faculty.id && s.assignmentType === "SUPERVISOR")
  ).length;

  const coSupervisedCount = theses.filter((t) => 
    t.supervisors.some((s) => s.facultyId === faculty.id && s.assignmentType === "CO_SUPERVISOR")
  ).length;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Metrics Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900/40 border border-slate-850 p-6 rounded-xl relative overflow-hidden shadow-lg">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Supervised Projects</p>
              <h3 className="text-3xl font-extrabold text-white mt-2">{supervisedCount}</h3>
            </div>
            <div className="p-2.5 bg-indigo-950/60 border border-indigo-500/20 rounded-lg text-indigo-400">
              <BookOpen className="h-5 w-5" />
            </div>
          </div>
          <p className="text-[10px] text-slate-500 mt-2">Primary Advisor Role</p>
        </div>

        <div className="bg-slate-900/40 border border-slate-850 p-6 rounded-xl relative overflow-hidden shadow-lg">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Pending Reviews</p>
              <h3 className="text-3xl font-extrabold text-white mt-2">{myPendingReviews.length}</h3>
            </div>
            <div className="p-2.5 bg-amber-950/60 border border-amber-500/20 rounded-lg text-amber-400">
              <Clock className="h-5 w-5" />
            </div>
          </div>
          <p className="text-[10px] text-slate-500 mt-2">Retrieved from SQL view PendingReviewView</p>
        </div>

        <div className="bg-slate-900/40 border border-slate-850 p-6 rounded-xl relative overflow-hidden shadow-lg">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Viva Panel Duties</p>
              <h3 className="text-3xl font-extrabold text-white mt-2">{allUpcomingVivas.length}</h3>
            </div>
            <div className="p-2.5 bg-cyan-950/60 border border-cyan-500/20 rounded-lg text-cyan-400">
              <Calendar className="h-5 w-5" />
            </div>
          </div>
          <p className="text-[10px] text-slate-500 mt-2">Active Defence Panels</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Area: Supervised Projects (Colspan 2) */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-slate-900/40 border border-slate-850 p-6 rounded-xl">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-6">
              <h3 className="text-md font-bold text-slate-200 flex items-center">
                <BookOpen className="h-5 w-5 text-indigo-400 mr-2" />
                Your Assigned Thesis Projects
              </h3>
              <Link
                href="/faculty/assigned"
                className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center"
              >
                View Details
                <ArrowRight className="h-3.5 w-3.5 ml-1" />
              </Link>
            </div>

            {theses.length > 0 ? (
              <div className="space-y-4">
                {theses.map((t) => {
                  const roleAssignment = t.supervisors.find((s) => s.facultyId === faculty.id);
                  const isReviewer = t.reviewers.some((r) => r.facultyId === faculty.id);
                  return (
                    <div key={t.id} className="p-4 rounded-lg bg-slate-950 border border-slate-900 hover:border-slate-800 transition space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-900 text-indigo-400 border border-slate-800 uppercase">
                          {t.status.replace("_", " ")}
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-900 text-slate-450 border border-slate-800">
                          {roleAssignment ? roleAssignment.assignmentType : isReviewer ? "REVIEWER" : "FACULTY"}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-200 mt-1">{t.title}</h4>
                      <p className="text-xs text-slate-400 line-clamp-2">{t.description}</p>
                      
                      <div className="flex items-center space-x-4 pt-2 border-t border-slate-900 text-[10px] text-slate-500">
                        <div className="flex items-center">
                          <Users className="h-3 w-3 mr-1" />
                          Members: {t.members.map((m) => m.student.user.name).join(", ")}
                        </div>
                        {t.evaluation && (
                          <div className="flex items-center text-emerald-400 font-semibold">
                            Grade: {t.evaluation.grade} ({Number(t.evaluation.totalMarks)}/100)
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12 text-sm text-slate-550 italic bg-slate-950/20 rounded-lg border border-slate-850">
                You have not been assigned to supervise any thesis projects yet.
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Area: Pending Reviews & Upcoming Vivas */}
        <div className="space-y-8">
          {/* Pending Reviews Card */}
          <div className="bg-slate-900/40 border border-slate-850 p-6 rounded-xl">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-4">
              <h3 className="text-sm font-bold text-slate-200 flex items-center">
                <Clock className="h-4.5 w-4.5 text-indigo-400 mr-2" />
                Required Document Reviews
              </h3>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-950 text-amber-400 border border-amber-500/10 font-bold">
                {myPendingReviews.length} New
              </span>
            </div>

            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
              {myPendingReviews.length > 0 ? (
                myPendingReviews.map((r) => (
                  <div key={r.document_id} className="p-3 bg-slate-950 border border-slate-900 rounded-lg space-y-2 hover:border-slate-800 transition">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 bg-slate-900 text-indigo-400 border border-slate-800 rounded">
                        v{r.version_no}
                      </span>
                      <Link
                        href={`/faculty/review?thesisId=${r.thesis_id}&docId=${r.document_id}`}
                        className="text-[10px] text-indigo-400 hover:underline font-semibold flex items-center"
                      >
                        Grade Draft
                        <ArrowRight className="h-3 w-3 ml-0.5" />
                      </Link>
                    </div>
                    <h4 className="text-xs font-bold text-slate-350 truncate">{r.thesis_title}</h4>
                    <p className="text-[10px] text-slate-500 truncate">{r.file_name}</p>
                  </div>
                ))
              ) : (
                <div className="text-center py-6 text-xs text-slate-500 italic">
                  No pending documents to review.
                </div>
              )}
            </div>
          </div>

          {/* Upcoming Vivas Card */}
          <div className="bg-slate-900/40 border border-slate-850 p-6 rounded-xl">
            <h3 className="text-sm font-bold text-slate-200 border-b border-slate-800 pb-3 mb-4 flex items-center">
              <Calendar className="h-4.5 w-4.5 text-indigo-400 mr-2" />
              Upcoming Defence Panels
            </h3>

            <div className="space-y-3 max-h-[250px] overflow-y-auto pr-1">
              {allUpcomingVivas.length > 0 ? (
                allUpcomingVivas.map((v) => (
                  <div key={v.id} className="p-3 bg-indigo-950/20 border border-indigo-500/25 rounded-lg space-y-2">
                    <h4 className="text-xs font-bold text-slate-250 line-clamp-1">{v.thesis.title}</h4>
                    <div className="text-[10px] text-slate-400 space-y-1">
                      <div><span className="text-slate-500">Date:</span> {new Date(v.vivaDate).toLocaleString()}</div>
                      <div><span className="text-slate-500">Venue:</span> {v.venue}</div>
                      <div>
                        <span className="text-slate-500">Panel Size:</span> {v.panels.length} Faculty
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-6 text-xs text-slate-500 italic">
                  No scheduled viva panels.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
