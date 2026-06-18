import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getAdminDashboardStats, processProposal } from "@/services/actions";
import { prisma } from "@/lib/prisma";
import { 
  Users, 
  User, 
  BookOpen, 
  Clock, 
  Calendar, 
  Building, 
  Check, 
  X, 
  FileText,
  AlertCircle
} from "lucide-react";
import { redirect } from "next/navigation";

export default async function AdminDashboardPage({ searchParams }: { searchParams: any }) {
  const session = await getServerSession(authOptions);
  
  if (!session?.user?.id) {
    return <div className="text-red-400">Unauthorized</div>;
  }

  const stats = await getAdminDashboardStats();

  // Fetch pending proposals
  const pendingProposals = await prisma.proposal.findMany({
    where: { status: "PENDING" },
    include: {
      thesis: {
        include: {
          members: { include: { student: { include: { user: true } } } },
        },
      },
    },
    orderBy: { submittedAt: "desc" },
  });

  const successMsg = searchParams?.success;
  const errorMsg = searchParams?.error;

  // Server Action for Proposal Approvals
  async function handleProposal(formData: FormData) {
    "use server";
    const proposalId = parseInt(formData.get("proposalId") as string);
    const thesisId = parseInt(formData.get("thesisId") as string);
    const action = formData.get("action") as "APPROVED" | "REJECTED";
    const comments = formData.get("comments") as string || "Processed by Admin";

    if (isNaN(proposalId) || isNaN(thesisId) || !action) return;

    const res = await processProposal(proposalId, thesisId, action, comments, session!.user!.email!);

    if (res.success) {
      redirect(`/admin/dashboard?success=Proposal ${action.toLowerCase()} successfully! Database transaction committed.`);
    } else {
      redirect(`/admin/dashboard?error=${encodeURIComponent(res.error || "Failed to process proposal")}`);
    }
  }

  return (
    <div className="space-y-8 animate-fade-in animate-duration-300">
      
      {/* Top Banner Status messages */}
      {successMsg && (
        <div className="p-4 rounded-lg bg-emerald-950/60 border border-emerald-500/20 text-emerald-400 flex items-start text-xs leading-relaxed">
          <Check className="h-4 w-4 mr-2 flex-shrink-0 mt-0.5" />
          <div>{successMsg}</div>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-lg bg-red-950/60 border border-red-500/20 text-red-400 flex items-start text-xs leading-relaxed">
          <AlertCircle className="h-4 w-4 mr-2 flex-shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">Transaction Failed & Rolled Back:</span>
            <p className="mt-1 font-mono text-[10px] bg-slate-950/40 p-1 rounded border border-red-900/10">{errorMsg}</p>
          </div>
        </div>
      )}

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6 col-span-5">
        <div className="bg-slate-900/40 border border-slate-850 p-5 rounded-xl shadow-lg relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[10px] font-semibold text-slate-450 uppercase tracking-wider">Total Students</p>
              <h3 className="text-2xl font-extrabold text-slate-100 mt-2">{stats.totalStudents}</h3>
            </div>
            <div className="p-2 bg-indigo-950 border border-indigo-500/20 rounded text-indigo-400"><Users className="h-4 w-4" /></div>
          </div>
        </div>

        <div className="bg-slate-900/40 border border-slate-850 p-5 rounded-xl shadow-lg relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[10px] font-semibold text-slate-450 uppercase tracking-wider">Total Faculty</p>
              <h3 className="text-2xl font-extrabold text-slate-100 mt-2">{stats.totalFaculty}</h3>
            </div>
            <div className="p-2 bg-indigo-950 border border-indigo-500/20 rounded text-indigo-400"><User className="h-4 w-4" /></div>
          </div>
        </div>

        <div className="bg-slate-900/40 border border-slate-850 p-5 rounded-xl shadow-lg relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[10px] font-semibold text-slate-450 uppercase tracking-wider">Active Theses</p>
              <h3 className="text-2xl font-extrabold text-slate-100 mt-2">{stats.activeThesis}</h3>
            </div>
            <div className="p-2 bg-indigo-950 border border-indigo-500/20 rounded text-indigo-400"><BookOpen className="h-4 w-4" /></div>
          </div>
        </div>

        <div className="bg-slate-900/40 border border-slate-850 p-5 rounded-xl shadow-lg relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[10px] font-semibold text-slate-450 uppercase tracking-wider">Pending Reviews</p>
              <h3 className="text-2xl font-extrabold text-slate-100 mt-2">{stats.pendingReviewsCount}</h3>
            </div>
            <div className="p-2 bg-indigo-950 border border-indigo-500/20 rounded text-indigo-400"><Clock className="h-4 w-4" /></div>
          </div>
        </div>

        <div className="bg-slate-900/40 border border-slate-850 p-5 rounded-xl shadow-lg relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[10px] font-semibold text-slate-450 uppercase tracking-wider">Upcoming Vivas</p>
              <h3 className="text-2xl font-extrabold text-slate-100 mt-2">{stats.upcomingVivas}</h3>
            </div>
            <div className="p-2 bg-indigo-950 border border-indigo-500/20 rounded text-indigo-400"><Calendar className="h-4 w-4" /></div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left: Pending Proposal Approval Forms (Colspan 2) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-900/40 border border-slate-850 p-6 rounded-xl">
            <h3 className="text-md font-bold text-slate-200 border-b border-slate-850 pb-3 mb-6 flex items-center">
              <Clock className="h-5 w-5 text-indigo-400 mr-2" />
              Pending Proposals Awaiting Approval (Database Transactions)
            </h3>

            {pendingProposals.length > 0 ? (
              <div className="space-y-6">
                {pendingProposals.map((p) => (
                  <div key={p.id} className="p-4 rounded-lg bg-slate-950 border border-slate-900 space-y-4">
                    <div>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-slate-400 font-semibold font-mono">
                        PROPOSAL ID: {p.id}
                      </span>
                      <h4 className="text-sm font-bold text-slate-250 mt-1">{p.title}</h4>
                      <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{p.description}</p>
                      
                      <div className="flex items-center text-[10px] text-slate-500 mt-2.5 space-x-1.5">
                        <Users className="h-3.5 w-3.5 mr-1" />
                        <span>Proposed By: {p.thesis.members.map((m) => m.student.user.name).join(", ")}</span>
                      </div>
                    </div>

                    {/* Processing Form */}
                    <form action={handleProposal} className="pt-3 border-t border-slate-900 flex flex-wrap items-center gap-4">
                      <input type="hidden" name="proposalId" value={p.id} />
                      <input type="hidden" name="thesisId" value={p.thesisId} />
                      
                      <input
                        type="text"
                        name="comments"
                        required
                        placeholder="Add evaluator decision comments..."
                        className="flex-grow min-w-[200px] bg-slate-900 border border-slate-850 rounded px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-600 placeholder-slate-600 transition"
                      />
                      
                      <div className="flex items-center space-x-2">
                        <button
                          type="submit"
                          name="action"
                          value="APPROVED"
                          className="px-3 py-1.5 rounded text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 flex items-center transition shadow shadow-emerald-900/30"
                        >
                          <Check className="h-3.5 w-3.5 mr-1" /> Approve
                        </button>
                        <button
                          type="submit"
                          name="action"
                          value="REJECTED"
                          className="px-3 py-1.5 rounded text-xs font-semibold text-white bg-red-600 hover:bg-red-500 flex items-center transition shadow shadow-red-900/30"
                        >
                          <X className="h-3.5 w-3.5 mr-1" /> Reject
                        </button>
                      </div>
                    </form>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-xs text-slate-550 italic bg-slate-950/20 border border-slate-850 rounded-lg">
                There are no pending thesis proposals to review.
              </div>
            )}
          </div>
        </div>

        {/* Right: Department statistics */}
        <div className="space-y-8">
          <div className="bg-slate-900/40 border border-slate-850 p-6 rounded-xl">
            <h3 className="text-md font-bold text-slate-200 border-b border-slate-850 pb-3 mb-4 flex items-center">
              <Building className="h-4.5 w-4.5 text-indigo-400 mr-2" />
              Department Statistics
            </h3>

            <div className="space-y-4">
              {stats.departmentStats.map((dept) => (
                <div key={dept.code} className="p-3 bg-slate-950 border border-slate-900 rounded-lg flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-slate-200">{dept.name}</h4>
                    <p className="text-[10px] text-slate-500 mt-0.5">Code: {dept.code}</p>
                  </div>
                  <div className="flex items-center space-x-3 text-right">
                    <div>
                      <div className="text-xs font-extrabold text-slate-300">{dept._count.students}</div>
                      <div className="text-[8px] text-slate-550 uppercase">Students</div>
                    </div>
                    <div className="border-l border-slate-850 h-6"></div>
                    <div>
                      <div className="text-xs font-extrabold text-slate-300">{dept._count.faculty}</div>
                      <div className="text-[8px] text-slate-550 uppercase">Faculty</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
