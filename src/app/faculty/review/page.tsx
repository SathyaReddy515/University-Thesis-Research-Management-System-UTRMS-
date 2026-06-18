import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getFacultyAssignedTheses, submitReview } from "@/services/actions";
import { prisma } from "@/lib/prisma";
import { FileEdit, CheckCircle2, AlertTriangle, Star, BookOpen, Layers } from "lucide-react";
import { redirect } from "next/navigation";

export default async function FacultyReviewPage({ searchParams }: { searchParams: any }) {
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
  
  const queryThesisId = searchParams?.thesisId ? parseInt(searchParams.thesisId) : null;
  const queryDocId = searchParams?.docId ? parseInt(searchParams.docId) : null;

  // Compile all candidate documents that can be reviewed
  // Flatten documents from all theses
  const candidateDocs = theses.flatMap((t) => 
    t.documents.map((d) => ({
      thesisId: t.id,
      thesisTitle: t.title,
      docId: d.id,
      fileName: d.fileName,
      versionNo: d.versionNo,
    }))
  );

  const preselectedDoc = candidateDocs.find(
    (d) => d.docId === queryDocId && d.thesisId === queryThesisId
  ) || (candidateDocs.length > 0 ? candidateDocs[0] : null);

  const successMsg = searchParams?.success;
  const errorMsg = searchParams?.error;

  async function handleReviewSubmit(formData: FormData) {
    "use server";
    const docSelectionRaw = formData.get("docSelection") as string;
    const score = parseInt(formData.get("score") as string);
    const comments = formData.get("comments") as string;

    if (!docSelectionRaw || isNaN(score) || !comments) return;

    const [tId, dId] = docSelectionRaw.split("-").map((v) => parseInt(v));

    const res = await submitReview({
      thesisId: tId,
      documentId: dId,
      facultyId: faculty!.id,
      score,
      comments,
    });

    if (res.success) {
      redirect(`/faculty/review?success=Review submitted successfully! Score: ${score}/10 assigned.`);
    } else {
      redirect(`/faculty/review?error=${encodeURIComponent(res.error || "Failed to submit review")}`);
    }
  }

  return (
    <div className="space-y-6 max-w-3xl animate-fade-in">
      <div className="bg-slate-900/40 border border-slate-850 p-6 rounded-xl">
        <h2 className="text-lg font-bold text-slate-200 border-b border-slate-800 pb-3 flex items-center mb-6">
          <FileEdit className="h-5 w-5 text-indigo-400 mr-2" />
          Submit Document Review & Grading
        </h2>

        {successMsg && (
          <div className="p-4 rounded-lg bg-emerald-950/60 border border-emerald-500/20 text-emerald-400 flex items-start text-xs leading-relaxed mb-6">
            <CheckCircle2 className="h-4.5 w-4.5 mr-2.5 flex-shrink-0 mt-0.5" />
            <div>{successMsg}</div>
          </div>
        )}

        {errorMsg && (
          <div className="p-4 rounded-lg bg-red-950/60 border border-red-500/20 text-red-400 flex items-start text-xs leading-relaxed mb-6">
            <AlertTriangle className="h-4.5 w-4.5 mr-2.5 flex-shrink-0 mt-0.5" />
            <div>{errorMsg}</div>
          </div>
        )}

        {candidateDocs.length > 0 ? (
          <form action={handleReviewSubmit} className="space-y-6">
            {/* Document selection */}
            <div className="space-y-2">
              <label htmlFor="docSelection" className="text-xs font-semibold text-slate-450 uppercase tracking-wide flex items-center">
                <Layers className="h-4 w-4 mr-1.5 text-indigo-400" />
                Select Uploaded Draft Document
              </label>
              <select
                name="docSelection"
                id="docSelection"
                defaultValue={preselectedDoc ? `${preselectedDoc.thesisId}-${preselectedDoc.docId}` : ""}
                required
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-indigo-600 transition"
              >
                {candidateDocs.map((d) => (
                  <option key={d.docId} value={`${d.thesisId}-${d.docId}`}>
                    [{d.thesisTitle.substring(0, 30)}...] {d.fileName} (v{d.versionNo})
                  </option>
                ))}
              </select>
            </div>

            {/* Score */}
            <div className="space-y-2">
              <label htmlFor="score" className="text-xs font-semibold text-slate-450 uppercase tracking-wide flex items-center">
                <Star className="h-4 w-4 mr-1.5 text-indigo-400" />
                Assign Numerical Score (1 - 10)
              </label>
              <select
                name="score"
                id="score"
                required
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-indigo-600 transition font-mono font-bold"
              >
                {Array.from({ length: 10 }, (_, i) => 10 - i).map((num) => (
                  <option key={num} value={num}>
                    {num} / 10
                  </option>
                ))}
              </select>
            </div>

            {/* Comments */}
            <div className="space-y-2">
              <label htmlFor="comments" className="text-xs font-semibold text-slate-450 uppercase tracking-wide">
                Evaluation Comments & Feedback
              </label>
              <textarea
                name="comments"
                id="comments"
                required
                rows={6}
                placeholder="Write detailed technical feedback, suggestions for correction, or approval reasons..."
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-sm text-slate-200 placeholder-slate-650 focus:outline-none focus:border-indigo-600 transition resize-none leading-relaxed"
              />
            </div>

            {/* Submit button */}
            <button
              type="submit"
              className="w-full px-5 py-3 rounded-lg text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-md shadow-indigo-900/30 transition-all duration-200"
            >
              Submit Grading & Feedback
            </button>
          </form>
        ) : (
          <div className="text-center py-12 bg-slate-950/40 border border-slate-850 border-dashed rounded-lg text-sm text-slate-550 italic">
            There are currently no uploaded document drafts in any of your assigned projects to review.
          </div>
        )}
      </div>
    </div>
  );
}
