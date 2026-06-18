import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getStudentThesis, getStudents, submitProposal } from "@/services/actions";
import { FileText, Clock, CheckCircle2, XCircle, Users, FilePlus } from "lucide-react";
import { redirect } from "next/navigation";

export default async function StudentProposalPage() {
  const session = await getServerSession(authOptions);
  
  if (!session?.user?.id) {
    return <div className="text-red-400">Unauthorized</div>;
  }

  const thesis = await getStudentThesis(parseInt(session.user.id));
  const students = await getStudents();

  // Find the current student
  const currentStudent = students.find((s) => s.userId === parseInt(session.user!.id));

  // Server Action handler for proposal submission
  async function handleSubmit(formData: FormData) {
    "use server";
    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const partnerIdsRaw = formData.getAll("partners") as string[];

    if (!title || !description) return;

    const partnerIds = partnerIdsRaw.map((id) => parseInt(id));
    // Include current student in the thesis project members
    const studentIds = [currentStudent!.id, ...partnerIds];

    await submitProposal({
      title,
      description,
      studentUserId: parseInt(session!.user!.id),
      studentIds,
    });

    redirect("/student/dashboard");
  }

  if (thesis && thesis.proposal) {
    const p = thesis.proposal;
    return (
      <div className="space-y-6 max-w-3xl animate-fade-in">
        <div className="bg-slate-900/40 border border-slate-850 p-6 rounded-xl space-y-4">
          <div className="flex justify-between items-center border-b border-slate-800 pb-4">
            <h2 className="text-xl font-bold text-slate-200 flex items-center">
              <FileText className="h-5 w-5 text-indigo-400 mr-2" />
              Thesis Proposal Status
            </h2>
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${
              p.status === "APPROVED"
                ? "bg-emerald-950/80 text-emerald-400 border border-emerald-500/20"
                : p.status === "REJECTED"
                ? "bg-red-950/80 text-red-400 border border-red-500/20"
                : "bg-amber-950/80 text-amber-400 border border-amber-500/20"
            }`}>
              {p.status === "APPROVED" && <CheckCircle2 className="h-3.5 w-3.5 mr-1" />}
              {p.status === "REJECTED" && <XCircle className="h-3.5 w-3.5 mr-1" />}
              {p.status === "PENDING" && <Clock className="h-3.5 w-3.5 mr-1" />}
              {p.status}
            </span>
          </div>

          <div className="space-y-4 pt-2">
            <div>
              <h3 className="text-xs text-slate-500 uppercase tracking-wider">Proposal Title</h3>
              <p className="text-md font-bold text-slate-350 mt-1">{p.title}</p>
            </div>
            
            <div>
              <h3 className="text-xs text-slate-500 uppercase tracking-wider">Abstract / Description</h3>
              <p className="text-sm text-slate-300 mt-1 leading-relaxed">{p.description}</p>
            </div>

            <div>
              <h3 className="text-xs text-slate-500 uppercase tracking-wider">Submitted On</h3>
              <p className="text-xs text-slate-450 mt-1">{new Date(p.submittedAt).toLocaleString()}</p>
            </div>

            {p.processedAt && (
              <div>
                <h3 className="text-xs text-slate-500 uppercase tracking-wider">Processed On</h3>
                <p className="text-xs text-slate-450 mt-1">{new Date(p.processedAt).toLocaleString()}</p>
              </div>
            )}

            {p.comments && (
              <div className="p-4 rounded-lg bg-slate-950 border border-slate-800">
                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Evaluator Feedback</h4>
                <p className="text-xs text-slate-300 leading-relaxed italic">"{p.comments}"</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Filter out the current student from candidate partners list, and limit to same department if possible
  const candidatePartners = students.filter(
    (s) => s.id !== currentStudent?.id && s.departmentId === currentStudent?.departmentId
  );

  return (
    <div className="space-y-6 max-w-3xl animate-fade-in">
      <div className="bg-slate-900/40 border border-slate-850 p-6 rounded-xl">
        <h2 className="text-xl font-bold text-slate-200 border-b border-slate-800 pb-4 flex items-center mb-6">
          <FilePlus className="h-5.5 w-5.5 text-indigo-400 mr-2" />
          Submit Thesis Proposal
        </h2>

        <form action={handleSubmit} className="space-y-6">
          {/* Title */}
          <div className="space-y-2">
            <label htmlFor="title" className="text-xs font-semibold text-slate-450 uppercase tracking-wide">
              Thesis Title
            </label>
            <input
              type="text"
              name="title"
              id="title"
              required
              placeholder="Enter proposal title..."
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-sm text-slate-200 placeholder-slate-650 focus:outline-none focus:border-indigo-600 transition"
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <label htmlFor="description" className="text-xs font-semibold text-slate-450 uppercase tracking-wide">
              Abstract & Project Scope
            </label>
            <textarea
              name="description"
              id="description"
              required
              rows={6}
              placeholder="Describe the research objectives, methodology, and expected outcomes..."
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-sm text-slate-200 placeholder-slate-650 focus:outline-none focus:border-indigo-600 transition resize-none leading-relaxed"
            />
          </div>

          {/* Group Partners Selection */}
          {candidatePartners.length > 0 && (
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide flex items-center mb-2">
                <Users className="h-4 w-4 text-indigo-400 mr-1.5" />
                Select Group Partners (Optional)
              </label>
              <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-2.5 max-h-[160px] overflow-y-auto">
                {candidatePartners.map((s) => (
                  <label key={s.id} className="flex items-center space-x-3 text-sm text-slate-300 hover:text-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      name="partners"
                      value={s.id}
                      className="rounded bg-slate-950 border-slate-800 text-indigo-600 focus:ring-indigo-600 h-4 w-4"
                    />
                    <span>{s.user.name} ({s.rollNumber})</span>
                  </label>
                ))}
              </div>
              <p className="text-[10px] text-slate-500 italic">
                Only students in your department ({currentStudent?.department?.code}) are listed.
              </p>
            </div>
          )}

          {/* Submit button */}
          <button
            type="submit"
            className="w-full px-5 py-3 rounded-lg text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-md shadow-indigo-900/30 transition-all duration-200"
          >
            Submit Proposal
          </button>
        </form>
      </div>
    </div>
  );
}
