import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getStudentThesis, uploadDocument } from "@/services/actions";
import { Upload, FileText, CheckCircle2, AlertCircle, FilePlus } from "lucide-react";
import { redirect } from "next/navigation";

export default async function StudentUploadPage({ searchParams }: { searchParams: any }) {
  const session = await getServerSession(authOptions);
  
  if (!session?.user?.id) {
    return <div className="text-red-400">Unauthorized</div>;
  }

  const thesis = await getStudentThesis(parseInt(session.user.id));
  
  const errorMsg = searchParams?.error;
  const successMsg = searchParams?.success;

  if (!thesis) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center max-w-xl mx-auto shadow-md">
        <FileText className="h-12 w-12 text-slate-500 mx-auto mb-4" />
        <h2 className="text-lg font-bold text-slate-200">No Thesis Registered</h2>
        <p className="text-sm text-slate-400 mt-2">
          You don't have an active thesis project. Submit a proposal to get started.
        </p>
      </div>
    );
  }

  // Calculate the next automated version number
  const currentMaxVersion = thesis.documents.length > 0 ? thesis.documents[0].versionNo : 0;
  const nextAutoVersion = currentMaxVersion + 1;

  async function handleUpload(formData: FormData) {
    "use server";
    const fileName = formData.get("fileName") as string;
    const filePath = formData.get("filePath") as string;
    const thesisId = parseInt(formData.get("thesisId") as string);

    if (!fileName || !filePath || isNaN(thesisId)) return;

    // Call the server action
    const res = await uploadDocument(thesisId, fileName, filePath);

    if (res.success) {
      redirect(`/student/upload?success=Document uploaded successfully. Database version auto-incremented to v${nextAutoVersion}.`);
    } else {
      // Pass the trigger error message back to the page
      redirect(`/student/upload?error=${encodeURIComponent(res.error || "Failed to upload")}`);
    }
  }

  return (
    <div className="space-y-8 max-w-4xl animate-fade-in">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Upload Form */}
        <div className="bg-slate-900/40 border border-slate-850 p-6 rounded-xl space-y-6">
          <h2 className="text-lg font-bold text-slate-200 border-b border-slate-800 pb-3 flex items-center">
            <Upload className="h-5 w-5 text-indigo-400 mr-2" />
            Upload Research Document
          </h2>

          {successMsg && (
            <div className="p-4 rounded-lg bg-emerald-950/60 border border-emerald-500/20 text-emerald-400 flex items-start text-xs leading-relaxed">
              <CheckCircle2 className="h-4 w-4 mr-2 flex-shrink-0 mt-0.5" />
              <div>{successMsg}</div>
            </div>
          )}

          {errorMsg && (
            <div className="p-4 rounded-lg bg-red-950/60 border border-red-500/20 text-red-400 flex items-start text-xs leading-relaxed">
              <AlertCircle className="h-4 w-4 mr-2 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Database Trigger Aborted Operation:</span>
                <p className="mt-1 font-mono bg-slate-950/50 p-1.5 rounded border border-red-900/10 text-[11px]">{errorMsg}</p>
              </div>
            </div>
          )}

          <form action={handleUpload} className="space-y-4">
            <input type="hidden" name="thesisId" value={thesis.id} />
            
            {/* File Name */}
            <div className="space-y-1.5">
              <label htmlFor="fileName" className="text-xs font-semibold text-slate-450 uppercase tracking-wide">
                Document File Name
              </label>
              <input
                type="text"
                name="fileName"
                id="fileName"
                required
                placeholder="e.g. LiteratureReview_Draft.pdf"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-sm text-slate-200 placeholder-slate-650 focus:outline-none focus:border-indigo-600 transition"
              />
            </div>

            {/* Simulated File Path */}
            <div className="space-y-1.5">
              <label htmlFor="filePath" className="text-xs font-semibold text-slate-450 uppercase tracking-wide">
                Simulated Upload Path (System Storage)
              </label>
              <input
                type="text"
                name="filePath"
                id="filePath"
                required
                placeholder="e.g. /uploads/thesis-1/LiteratureReview_Draft.pdf"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-sm text-slate-200 placeholder-slate-650 focus:outline-none focus:border-indigo-600 transition font-mono"
              />
            </div>

            {/* Version Display */}
            <div className="p-3.5 bg-slate-950 border border-slate-850 rounded-lg space-y-1">
              <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide">Version Control Info</span>
              <div className="text-xs text-slate-350">
                Next Version to Create: <span className="font-bold text-indigo-400 font-mono">v{nextAutoVersion}</span>
              </div>
              <p className="text-[10px] text-slate-550 italic leading-relaxed pt-1 border-t border-slate-900">
                Our MySQL database enforces a sequential version progression using an <span className="text-indigo-400">INSERT trigger</span>. Attempting to skip versions will result in trigger rejection.
              </p>
            </div>

            {/* Submit button */}
            <button
              type="submit"
              className="w-full px-5 py-3 rounded-lg text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-md shadow-indigo-900/30 transition-all duration-200"
            >
              Simulate File Upload
            </button>
          </form>
        </div>

        {/* Upload Version History */}
        <div className="bg-slate-900/40 border border-slate-850 p-6 rounded-xl space-y-6">
          <h2 className="text-lg font-bold text-slate-200 border-b border-slate-800 pb-3 flex items-center">
            <FilePlus className="h-5 w-5 text-indigo-400 mr-2" />
            Upload & Version History
          </h2>

          <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
            {thesis.documents.length > 0 ? (
              thesis.documents.map((d) => (
                <div key={d.id} className="flex items-center justify-between p-4 rounded-lg bg-slate-950 border border-slate-900 hover:border-slate-800 transition">
                  <div className="overflow-hidden pr-3">
                    <h4 className="text-xs font-semibold text-slate-200 truncate">
                      {d.fileName}
                    </h4>
                    <p className="text-[10px] text-slate-500 font-mono mt-1 truncate">
                      Path: {d.filePath}
                    </p>
                    <p className="text-[9px] text-slate-600 mt-0.5">
                      Uploaded on {new Date(d.uploadedAt).toLocaleString()}
                    </p>
                  </div>
                  <span className="text-xs px-2.5 py-1 bg-slate-900 text-emerald-400 font-bold border border-slate-800 rounded font-mono flex-shrink-0">
                    v{d.versionNo}
                  </span>
                </div>
              ))
            ) : (
              <div className="text-center py-12 text-sm text-slate-500 italic">
                No documents uploaded yet.
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
