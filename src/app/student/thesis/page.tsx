import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getStudentThesis } from "@/services/actions";
import { BookOpen, User, Users, Landmark, FileDown, Layers } from "lucide-react";

export default async function StudentThesisPage() {
  const session = await getServerSession(authOptions);
  
  if (!session?.user?.id) {
    return <div className="text-red-400">Unauthorized</div>;
  }

  const thesis = await getStudentThesis(parseInt(session.user.id));

  if (!thesis) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center max-w-xl mx-auto shadow-md">
        <BookOpen className="h-12 w-12 text-slate-500 mx-auto mb-4" />
        <h2 className="text-lg font-bold text-slate-200">No Thesis Registered</h2>
        <p className="text-sm text-slate-400 mt-2">
          You don't have an active thesis project. Submit a proposal to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Header and abstract */}
      <div className="bg-slate-900/40 border border-slate-850 p-6 rounded-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-950 text-indigo-400 border border-indigo-500/20 uppercase tracking-wide">
            {thesis.status.replace("_", " ")}
          </span>
          <div className="text-xs text-slate-500">
            Registered: {new Date(thesis.createdAt).toLocaleDateString()}
          </div>
        </div>
        <h2 className="text-2xl font-extrabold text-slate-100 leading-tight">
          {thesis.title}
        </h2>
        <p className="text-slate-350 text-sm leading-relaxed">
          {thesis.description}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Research Team Assignments */}
        <div className="bg-slate-900/40 border border-slate-850 p-6 rounded-xl space-y-6">
          <h3 className="text-md font-bold text-slate-200 border-b border-slate-800 pb-3 flex items-center">
            <Users className="h-4.5 w-4.5 text-indigo-400 mr-2" />
            Research Project Team
          </h3>
          
          <div className="space-y-4">
            {/* Student Members */}
            <div>
              <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Student Members</h4>
              <div className="space-y-2">
                {thesis.members.map((m) => (
                  <div key={m.studentId} className="flex items-center justify-between p-3 rounded-lg bg-slate-950 border border-slate-900">
                    <div className="flex items-center space-x-2.5">
                      <div className="h-7 w-7 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-xs font-bold text-slate-400">
                        {m.student.user.name.charAt(0)}
                      </div>
                      <span className="text-sm font-medium text-slate-300">{m.student.user.name}</span>
                    </div>
                    <span className="text-xs font-mono text-slate-500">{m.student.rollNumber}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Supervisor Assignments */}
            <div>
              <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Supervisor (Faculty)</h4>
              <div className="space-y-2">
                {thesis.supervisors.length > 0 ? (
                  thesis.supervisors.map((s) => (
                    <div key={s.facultyId} className="flex items-center justify-between p-3 rounded-lg bg-slate-950 border border-slate-900">
                      <div className="flex items-center space-x-2.5">
                        <User className="h-4 w-4 text-indigo-400" />
                        <span className="text-sm font-medium text-slate-300">{s.faculty.user.name}</span>
                      </div>
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-950 text-indigo-400 font-semibold border border-indigo-500/10">
                        {s.assignmentType}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="text-xs text-slate-500 italic p-3">No supervisor assigned yet.</div>
                )}
              </div>
            </div>

            {/* Reviewers */}
            <div>
              <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Assigned Reviewer (Faculty)</h4>
              <div className="space-y-2">
                {thesis.reviewers.length > 0 ? (
                  thesis.reviewers.map((r) => (
                    <div key={r.facultyId} className="flex items-center p-3 rounded-lg bg-slate-950 border border-slate-900 space-x-2.5">
                      <User className="h-4 w-4 text-cyan-400" />
                      <span className="text-sm font-medium text-slate-300">{r.faculty.user.name}</span>
                    </div>
                  ))
                ) : (
                  <div className="text-xs text-slate-500 italic p-3">No reviewer assigned yet.</div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Academic Details & Document Versions */}
        <div className="space-y-8">
          {/* Department Information */}
          <div className="bg-slate-900/40 border border-slate-850 p-6 rounded-xl space-y-4">
            <h3 className="text-md font-bold text-slate-200 border-b border-slate-800 pb-3 flex items-center">
              <Landmark className="h-4.5 w-4.5 text-indigo-400 mr-2" />
              Academic Department
            </h3>
            {thesis.members[0]?.student?.department && (
              <div className="flex items-center space-x-3 p-3 rounded-lg bg-slate-950 border border-slate-900">
                <div className="h-9 w-9 rounded-lg bg-indigo-950/60 flex items-center justify-center font-bold text-indigo-400 border border-indigo-500/20">
                  {thesis.members[0].student.department.code}
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-slate-300">
                    {thesis.members[0].student.department.name}
                  </h4>
                  <p className="text-xs text-slate-500">Academic Code: {thesis.members[0].student.department.code}</p>
                </div>
              </div>
            )}
          </div>

          {/* Document version list */}
          <div className="bg-slate-900/40 border border-slate-850 p-6 rounded-xl space-y-4">
            <h3 className="text-md font-bold text-slate-200 border-b border-slate-800 pb-3 flex items-center">
              <Layers className="h-4.5 w-4.5 text-indigo-400 mr-2" />
              Document Versions
            </h3>
            
            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
              {thesis.documents.length > 0 ? (
                thesis.documents.map((d) => (
                  <div key={d.id} className="flex items-center justify-between p-3 rounded-lg bg-slate-950 border border-slate-900">
                    <div className="overflow-hidden">
                      <h4 className="text-xs font-semibold text-slate-300 truncate">
                        {d.fileName}
                      </h4>
                      <p className="text-[10px] text-slate-500 mt-0.5">
                        Uploaded: {new Date(d.uploadedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center space-x-3 flex-shrink-0">
                      <span className="text-xs px-2 py-0.5 bg-slate-900 text-indigo-400 font-bold border border-slate-800 rounded">
                        v{d.versionNo}
                      </span>
                      <a
                        href={d.filePath}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800 transition"
                        title="Download Document"
                      >
                        <FileDown className="h-4 w-4" />
                      </a>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-6 text-xs text-slate-500 italic">
                  No documents uploaded yet.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
