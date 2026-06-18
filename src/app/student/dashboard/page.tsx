import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getStudentThesis } from "@/services/actions";
import { DBService } from "@/services/dbService";
import { 
  BookOpen, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  FileText, 
  User, 
  Calendar,
  MessageSquare,
  Award,
  Users
} from "lucide-react";
import Link from "next/link";
import { MilestoneName, MilestoneStatus } from "@prisma/client";

export default async function StudentDashboardPage() {
  const session = await getServerSession(authOptions);
  
  if (!session?.user?.id) {
    return <div className="text-red-400">Unauthorized</div>;
  }

  const thesis = await getStudentThesis(parseInt(session.user.id));
  
  // Calculate completion percentage using Stored Procedure
  const progressPercentage = thesis ? await DBService.getThesisProgress(thesis.id) : 0;

  if (!thesis) {
    return (
      <div className="space-y-6">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center max-w-2xl mx-auto shadow-lg">
          <BookOpen className="h-12 w-12 text-slate-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-slate-200 mb-2">No Active Thesis</h2>
          <p className="text-slate-400 mb-6">
            You are not currently registered in a thesis project. You can submit a project proposal to get started.
          </p>
          <Link
            href="/student/proposal"
            className="inline-flex items-center px-5 py-3 rounded-lg text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-md shadow-indigo-900/30 transition-all duration-200"
          >
            Submit Proposal
          </Link>
        </div>
      </div>
    );
  }

  // Group milestones by name order
  const milestoneOrder = [
    MilestoneName.PROPOSAL,
    MilestoneName.LITERATURE_REVIEW,
    MilestoneName.MID_REVIEW,
    MilestoneName.DRAFT_SUBMISSION,
    MilestoneName.FINAL_SUBMISSION,
  ];

  const sortedMilestones = milestoneOrder.map((name) => {
    const found = thesis.milestones.find((m) => m.name === name);
    return {
      name,
      status: found?.status || MilestoneStatus.PENDING,
      completedAt: found?.completedAt || null,
    };
  });

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Overview stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Progress Card */}
        <div className="bg-slate-900/40 backdrop-blur-md border border-slate-850 p-6 rounded-xl relative overflow-hidden shadow-lg shadow-indigo-950/5">
          <div className="absolute top-0 right-0 h-24 w-24 bg-indigo-500/5 rounded-full -mr-6 -mt-6"></div>
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Overall Progress</p>
              <h3 className="text-3xl font-extrabold text-white mt-1">{progressPercentage}%</h3>
            </div>
            <div className="p-2.5 bg-indigo-950/60 border border-indigo-500/20 rounded-lg text-indigo-400">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-indigo-500 to-cyan-400 h-2 rounded-full transition-all duration-500" 
              style={{ width: `${progressPercentage}%` }}
            ></div>
          </div>
        </div>

        {/* Proposal Status Card */}
        <div className="bg-slate-900/40 backdrop-blur-md border border-slate-850 p-6 rounded-xl relative overflow-hidden shadow-lg shadow-indigo-950/5">
          <div className="absolute top-0 right-0 h-24 w-24 bg-cyan-500/5 rounded-full -mr-6 -mt-6"></div>
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Proposal Status</p>
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold mt-3 ${
                thesis.proposal?.status === "APPROVED" 
                  ? "bg-emerald-950/80 text-emerald-400 border border-emerald-500/20"
                  : thesis.proposal?.status === "REJECTED"
                  ? "bg-red-950/80 text-red-400 border border-red-500/20"
                  : "bg-amber-950/80 text-amber-400 border border-amber-500/20"
              }`}>
                {thesis.proposal?.status || "NOT SUBMITTED"}
              </span>
            </div>
            <div className="p-2.5 bg-cyan-950/60 border border-cyan-500/20 rounded-lg text-cyan-400">
              <FileText className="h-5 w-5" />
            </div>
          </div>
          <p className="text-xs text-slate-400 truncate mt-1">
            {thesis.proposal?.status === "APPROVED" ? "Approved & Registered" : "Pending admin processing"}
          </p>
        </div>

        {/* Evaluation Summary */}
        <div className="bg-slate-900/40 backdrop-blur-md border border-slate-850 p-6 rounded-xl relative overflow-hidden shadow-lg shadow-indigo-950/5">
          <div className="absolute top-0 right-0 h-24 w-24 bg-emerald-500/5 rounded-full -mr-6 -mt-6"></div>
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Final Evaluation</p>
              <h3 className="text-3xl font-extrabold text-white mt-1">
                {thesis.evaluation ? `Grade: ${thesis.evaluation.grade}` : "Not Evaluated"}
              </h3>
            </div>
            <div className="p-2.5 bg-emerald-950/60 border border-emerald-500/20 rounded-lg text-emerald-400">
              <Award className="h-5 w-5" />
            </div>
          </div>
          <p className="text-xs text-slate-400">
            {thesis.evaluation 
              ? `Total Marks: ${thesis.evaluation.totalMarks}/100` 
              : "Awaiting final viva assessment"}
          </p>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Thesis Details & Milestones (Colspan 2) */}
        <div className="lg:col-span-2 space-y-8">
          {/* Active Thesis Details */}
          <div className="bg-slate-900/40 border border-slate-850 rounded-xl p-6 shadow-md">
            <h3 className="text-lg font-bold text-slate-200 border-b border-slate-800 pb-3 mb-4 flex items-center">
              <BookOpen className="h-5 w-5 text-indigo-400 mr-2" />
              Thesis Project Details
            </h3>
            <div className="space-y-4">
              <div>
                <h4 className="text-slate-400 text-xs uppercase tracking-wider">Project Title</h4>
                <p className="text-lg font-bold text-slate-200 mt-0.5">{thesis.title}</p>
              </div>
              <div>
                <h4 className="text-slate-400 text-xs uppercase tracking-wider">Abstract / Description</h4>
                <p className="text-sm text-slate-300 mt-1 leading-relaxed">{thesis.description}</p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-slate-800/60">
                <div>
                  <h5 className="text-xs text-slate-500 font-semibold uppercase">Supervisors</h5>
                  <div className="mt-1.5 space-y-1">
                    {thesis.supervisors.length > 0 ? (
                      thesis.supervisors.map((s) => (
                        <div key={s.facultyId} className="flex items-center text-sm text-slate-300 font-medium">
                          <User className="h-4 w-4 text-indigo-400 mr-1.5" />
                          {s.faculty.user.name} ({s.assignmentType})
                        </div>
                      ))
                    ) : (
                      <span className="text-xs text-slate-500 italic">None Assigned</span>
                    )}
                  </div>
                </div>
                <div>
                  <h5 className="text-xs text-slate-500 font-semibold uppercase">Reviewer</h5>
                  <div className="mt-1.5">
                    {thesis.reviewers.length > 0 ? (
                      thesis.reviewers.map((r) => (
                        <div key={r.facultyId} className="flex items-center text-sm text-slate-300 font-medium">
                          <User className="h-4 w-4 text-indigo-400 mr-1.5" />
                          {r.faculty.user.name}
                        </div>
                      ))
                    ) : (
                      <span className="text-xs text-slate-500 italic">None Assigned</span>
                    )}
                  </div>
                </div>
                <div>
                  <h5 className="text-xs text-slate-500 font-semibold uppercase">Group Members</h5>
                  <div className="mt-1.5 space-y-1">
                    {thesis.members.map((m) => (
                      <div key={m.studentId} className="flex items-center text-sm text-slate-300 font-medium">
                        <Users className="h-4 w-4 text-indigo-400 mr-1.5" />
                        {m.student.user.name} ({m.student.rollNumber})
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Milestone Timeline */}
          <div className="bg-slate-900/40 border border-slate-850 rounded-xl p-6 shadow-md">
            <h3 className="text-lg font-bold text-slate-200 border-b border-slate-800 pb-3 mb-6 flex items-center">
              <CheckCircle2 className="h-5 w-5 text-indigo-400 mr-2" />
              Milestone Progress Timeline
            </h3>
            
            <div className="relative border-l border-slate-800 ml-4 pl-8 space-y-6">
              {sortedMilestones.map((m, index) => {
                const isCompleted = m.status === "COMPLETED";
                return (
                  <div key={m.name} className="relative">
                    {/* Circle Pin */}
                    <span className={`absolute -left-[41px] top-1.5 flex h-6 w-6 items-center justify-center rounded-full border ${
                      isCompleted 
                        ? "bg-emerald-950 border-emerald-500 text-emerald-400" 
                        : "bg-slate-900 border-slate-700 text-slate-500"
                    }`}>
                      {isCompleted ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <Clock className="h-3.5 w-3.5" />
                      )}
                    </span>
                    <div>
                      <h4 className={`text-sm font-semibold tracking-wide ${isCompleted ? "text-slate-200" : "text-slate-450"}`}>
                        {m.name.replace("_", " ")}
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {isCompleted 
                          ? `Completed on ${new Date(m.completedAt!).toLocaleDateString()}` 
                          : "Status: Pending Completion"}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sidebar Cards (Feedback & Next Steps) */}
        <div className="space-y-8">
          {/* Recent Feedback */}
          <div className="bg-slate-900/40 border border-slate-850 rounded-xl p-6 shadow-md">
            <h3 className="text-md font-bold text-slate-200 border-b border-slate-800 pb-3 mb-4 flex items-center">
              <MessageSquare className="h-4.5 w-4.5 text-indigo-400 mr-2" />
              Recent Review Feedback
            </h3>
            <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
              {thesis.reviews.length > 0 ? (
                thesis.reviews.map((r) => (
                  <div key={r.id} className="p-4 rounded-lg bg-slate-950 border border-slate-850 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-indigo-400 font-semibold">{r.faculty.user.name}</span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-950 text-indigo-400 font-bold border border-indigo-500/20">
                        Score: {r.score}/10
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 italic leading-relaxed">"{r.comments}"</p>
                    <div className="text-[10px] text-slate-500 flex items-center">
                      <Calendar className="h-3 w-3 mr-1" />
                      {new Date(r.reviewDate).toLocaleDateString()}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-6 text-xs text-slate-500 italic">
                  No feedback or reviews submitted yet.
                </div>
              )}
            </div>
          </div>

          {/* Upcoming Viva */}
          <div className="bg-slate-900/40 border border-slate-850 rounded-xl p-6 shadow-md">
            <h3 className="text-md font-bold text-slate-200 border-b border-slate-800 pb-3 mb-4 flex items-center">
              <Calendar className="h-4.5 w-4.5 text-indigo-400 mr-2" />
              Viva Defence Details
            </h3>
            {thesis.viva ? (
              <div className="space-y-3 bg-indigo-950/20 border border-indigo-500/20 p-4 rounded-lg">
                <div className="flex items-center text-sm font-semibold text-slate-200">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 mr-2" />
                  Scheduled Successfully
                </div>
                <div className="text-xs text-slate-300 space-y-1.5 pt-1.5 border-t border-indigo-500/10">
                  <div><span className="text-slate-500">Date:</span> {new Date(thesis.viva.vivaDate).toLocaleString()}</div>
                  <div><span className="text-slate-500">Venue:</span> {thesis.viva.venue}</div>
                  <div>
                    <span className="text-slate-500">Panel Members:</span>
                    <div className="pl-3 mt-1 space-y-1">
                      {thesis.viva.panels.map((p) => (
                        <div key={p.facultyId} className="flex items-center text-xs text-slate-400">
                          <User className="h-3 w-3 text-indigo-400 mr-1" />
                          {p.faculty.user.name}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-6 text-xs text-slate-500 italic">
                Viva has not been scheduled yet.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
