import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { MessageSquare, Calendar, BookOpen, Star, FileText } from "lucide-react";

export default async function FacultyFeedbackPage() {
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

  // Fetch reviews submitted by this faculty
  const myReviews = await prisma.review.findMany({
    where: { facultyId: faculty.id },
    include: {
      thesis: true,
      document: true,
    },
    orderBy: { reviewDate: "desc" },
  });

  return (
    <div className="space-y-6 max-w-4xl animate-fade-in">
      <div className="bg-slate-900/40 border border-slate-850 p-6 rounded-xl">
        <h2 className="text-lg font-bold text-slate-200 border-b border-slate-800 pb-3 flex items-center mb-6">
          <MessageSquare className="h-5 w-5 text-indigo-400 mr-2" />
          Submitted Feedback History
        </h2>

        {myReviews.length > 0 ? (
          <div className="space-y-6">
            {myReviews.map((r) => (
              <div key={r.id} className="p-5 rounded-xl bg-slate-950 border border-slate-850 space-y-4 hover:border-slate-850 transition">
                
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-900 pb-3">
                  <div className="flex items-center space-x-2">
                    <BookOpen className="h-4.5 w-4.5 text-indigo-400" />
                    <span className="text-sm font-semibold text-slate-200">{r.thesis.title}</span>
                  </div>
                  <div className="flex items-center space-x-2 text-amber-400 bg-amber-950/40 border border-amber-500/20 px-3 py-1 rounded-full text-xs font-bold font-mono">
                    <Star className="h-3.5 w-3.5 fill-current" />
                    Score: {r.score}/10
                  </div>
                </div>

                {/* Content */}
                <div className="space-y-2">
                  <div className="flex items-center text-xs text-slate-450">
                    <FileText className="h-3.5 w-3.5 text-slate-550 mr-1.5" />
                    Document: <span className="font-mono text-slate-300 ml-1">{r.document.fileName} (v{r.document.versionNo})</span>
                  </div>
                  <p className="text-sm text-slate-350 leading-relaxed italic bg-slate-900/30 p-4 rounded-lg border border-slate-900/20">
                    "{r.comments}"
                  </p>
                </div>

                {/* Date */}
                <div className="flex items-center text-[10px] text-slate-500 pt-1">
                  <Calendar className="h-3.5 w-3.5 mr-1.5" />
                  Submitted on {new Date(r.reviewDate).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-slate-950/40 border border-slate-850 border-dashed rounded-lg text-sm text-slate-550 italic">
            You have not submitted any evaluation feedback yet.
          </div>
        )}
      </div>
    </div>
  );
}
