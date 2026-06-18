import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getStudentThesis } from "@/services/actions";
import { MessageSquare, Calendar, User, FileText, Star } from "lucide-react";

export default async function StudentFeedbackPage() {
  const session = await getServerSession(authOptions);
  
  if (!session?.user?.id) {
    return <div className="text-red-400">Unauthorized</div>;
  }

  const thesis = await getStudentThesis(parseInt(session.user.id));

  if (!thesis) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center max-w-xl mx-auto shadow-md">
        <MessageSquare className="h-12 w-12 text-slate-500 mx-auto mb-4" />
        <h2 className="text-lg font-bold text-slate-200">No Thesis Registered</h2>
        <p className="text-sm text-slate-400 mt-2">
          You don't have an active thesis project. Submit a proposal to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl animate-fade-in">
      <div className="bg-slate-900/40 border border-slate-850 p-6 rounded-xl">
        <h2 className="text-lg font-bold text-slate-200 border-b border-slate-800 pb-3 flex items-center mb-6">
          <MessageSquare className="h-5 w-5 text-indigo-400 mr-2" />
          Reviewer Feedback History
        </h2>

        {thesis.reviews.length > 0 ? (
          <div className="space-y-6">
            {thesis.reviews.map((r) => (
              <div key={r.id} className="p-5 rounded-xl bg-slate-950 border border-slate-850 space-y-4 hover:border-slate-800 transition">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-900 pb-3">
                  <div className="flex items-center space-x-2.5">
                    <User className="h-4.5 w-4.5 text-indigo-400" />
                    <span className="text-sm font-semibold text-slate-200">{r.faculty.user.name}</span>
                    <span className="text-xs text-slate-500 font-medium">({r.faculty.designation})</span>
                  </div>
                  
                  <div className="flex items-center space-x-2 text-amber-400 bg-amber-950/40 border border-amber-500/20 px-3 py-1 rounded-full text-xs font-extrabold">
                    <Star className="h-3.5 w-3.5 fill-current" />
                    Score: {r.score}/10
                  </div>
                </div>

                <div className="space-y-2">
                  {/* Reviewed document version */}
                  {r.document && (
                    <div className="flex items-center text-xs text-slate-450">
                      <FileText className="h-3.5 w-3.5 text-slate-500 mr-1.5" />
                      Reviewed Document: <span className="font-mono text-slate-300 ml-1 truncate">{r.document.fileName} (v{r.document.versionNo})</span>
                    </div>
                  )}

                  {/* Review comment */}
                  <p className="text-sm text-slate-300 leading-relaxed italic bg-slate-900/40 p-4 rounded-lg border border-slate-900/30">
                    "{r.comments}"
                  </p>
                </div>

                {/* Review date */}
                <div className="flex items-center text-[10px] text-slate-500 pt-1">
                  <Calendar className="h-3.5 w-3.5 mr-1.5" />
                  Reviewed on {new Date(r.reviewDate).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-slate-950/40 border border-slate-850 border-dashed rounded-lg text-sm text-slate-550 italic">
            No reviewer feedback has been submitted for this thesis project yet.
          </div>
        )}
      </div>
    </div>
  );
}
