import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getStudentThesis } from "@/services/actions";
import { Award, CheckCircle2, AlertTriangle, FileSpreadsheet, Percent } from "lucide-react";

export default async function StudentEvaluationPage() {
  const session = await getServerSession(authOptions);
  
  if (!session?.user?.id) {
    return <div className="text-red-400">Unauthorized</div>;
  }

  const thesis = await getStudentThesis(parseInt(session.user.id));

  if (!thesis) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center max-w-xl mx-auto shadow-md">
        <Award className="h-12 w-12 text-slate-500 mx-auto mb-4" />
        <h2 className="text-lg font-bold text-slate-200">No Thesis Registered</h2>
        <p className="text-sm text-slate-400 mt-2">
          You don't have an active thesis project. Submit a proposal to get started.
        </p>
      </div>
    );
  }

  const evalData = thesis.evaluation;

  return (
    <div className="space-y-6 max-w-3xl animate-fade-in">
      <div className="bg-slate-900/40 border border-slate-850 p-6 rounded-xl">
        <h2 className="text-lg font-bold text-slate-200 border-b border-slate-800 pb-3 flex items-center mb-6">
          <Award className="h-5 w-5 text-indigo-400 mr-2" />
          Final Thesis Evaluation & Grading
        </h2>

        {evalData ? (
          <div className="space-y-6">
            {/* Status Announcement Banner */}
            <div className="p-4 rounded-lg bg-emerald-950/40 border border-emerald-500/20 text-emerald-400 flex items-start text-xs leading-relaxed">
              <CheckCircle2 className="h-4.5 w-4.5 mr-2.5 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Evaluation Finalized:</span> Your final thesis evaluation has been processed and committed by the academic committee. Stored procedure calculations and grades are locked.
              </div>
            </div>

            {/* Marks Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-4 rounded-lg bg-slate-950 border border-slate-850 flex flex-col justify-between">
                <span className="text-[10px] font-semibold text-slate-550 uppercase tracking-wider">Presentation Marks</span>
                <span className="text-2xl font-extrabold text-slate-200 mt-2">{Number(evalData.presentationMarks)}/30</span>
                <span className="text-[9px] text-slate-500 mt-1">Weightage: 30%</span>
              </div>

              <div className="p-4 rounded-lg bg-slate-950 border border-slate-850 flex flex-col justify-between">
                <span className="text-[10px] font-semibold text-slate-550 uppercase tracking-wider">Report Marks</span>
                <span className="text-2xl font-extrabold text-slate-200 mt-2">{Number(evalData.reportMarks)}/40</span>
                <span className="text-[9px] text-slate-500 mt-1">Weightage: 40%</span>
              </div>

              <div className="p-4 rounded-lg bg-slate-950 border border-slate-850 flex flex-col justify-between">
                <span className="text-[10px] font-semibold text-slate-550 uppercase tracking-wider">Viva Voce Marks</span>
                <span className="text-2xl font-extrabold text-slate-200 mt-2">{Number(evalData.vivaMarks)}/30</span>
                <span className="text-[9px] text-slate-500 mt-1">Weightage: 30%</span>
              </div>
            </div>

            {/* Score & Grade Display */}
            <div className="p-6 rounded-xl bg-slate-950 border border-slate-800 flex flex-wrap items-center justify-between gap-6">
              <div className="space-y-1">
                <div className="text-xs text-slate-500 uppercase tracking-wider flex items-center">
                  <FileSpreadsheet className="h-4 w-4 text-slate-500 mr-1.5" />
                  Aggregate Score
                </div>
                <div className="text-3xl font-extrabold text-slate-100 flex items-baseline">
                  {Number(evalData.totalMarks)}
                  <span className="text-sm text-slate-500 font-normal ml-1">/ 100</span>
                </div>
              </div>

              <div className="space-y-1">
                <div className="text-xs text-slate-500 uppercase tracking-wider flex items-center">
                  <Percent className="h-4 w-4 text-slate-500 mr-1.5" />
                  Assigned Letter Grade
                </div>
                <div className="text-4xl font-extrabold text-indigo-400 font-mono">
                  {evalData.grade}
                </div>
              </div>
            </div>

            {/* Metadata */}
            <div className="text-[10px] text-slate-550 italic text-right pt-2 border-t border-slate-900">
              Evaluated on {new Date(evalData.evaluatedAt).toLocaleString()}
            </div>

          </div>
        ) : (
          <div className="p-5 rounded-lg bg-slate-950/40 border border-slate-850 text-slate-400 flex items-start text-sm leading-relaxed">
            <AlertTriangle className="h-5 w-5 text-amber-500 mr-3 flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-slate-300">Grade Pending:</span>
              <p className="mt-1 text-xs text-slate-450 leading-relaxed">
                Your thesis project is currently in the research phase or under reviewer assessment. Final grades and mark breakdowns will be displayed here once your Viva voce defence is scheduled, completed, and finalized by the Admin.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
