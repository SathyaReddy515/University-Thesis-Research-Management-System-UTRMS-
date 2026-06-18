import { getDepartments, createDepartment, updateDepartment, deleteDepartment } from "@/services/actions";
import { Building, Plus, Edit2, Trash2, CheckCircle2, AlertTriangle } from "lucide-react";
import { redirect } from "next/navigation";

export default async function AdminDepartmentsPage({ searchParams }: { searchParams: any }) {
  const depts = await getDepartments();
  const successMsg = searchParams?.success;
  const errorMsg = searchParams?.error;

  async function handleCreate(formData: FormData) {
    "use server";
    const name = formData.get("name") as string;
    const code = formData.get("code") as string;
    if (!name || !code) return;
    const res = await createDepartment(name, code);
    if (res.success) {
      redirect("/admin/departments?success=Department created successfully.");
    } else {
      redirect(`/admin/departments?error=${encodeURIComponent(res.error || "Failed to create")}`);
    }
  }

  async function handleUpdate(formData: FormData) {
    "use server";
    const id = parseInt(formData.get("id") as string);
    const name = formData.get("name") as string;
    const code = formData.get("code") as string;
    if (isNaN(id) || !name || !code) return;
    const res = await updateDepartment(id, name, code);
    if (res.success) {
      redirect("/admin/departments?success=Department updated successfully.");
    } else {
      redirect(`/admin/departments?error=${encodeURIComponent(res.error || "Failed to update")}`);
    }
  }

  async function handleDelete(formData: FormData) {
    "use server";
    const id = parseInt(formData.get("id") as string);
    if (isNaN(id)) return;
    const res = await deleteDepartment(id);
    if (res.success) {
      redirect("/admin/departments?success=Department deleted successfully.");
    } else {
      redirect(`/admin/departments?error=${encodeURIComponent(res.error || "Failed to delete")}`);
    }
  }

  return (
    <div className="space-y-8 max-w-5xl animate-fade-in">
      
      {/* Banner */}
      {successMsg && (
        <div className="p-4 rounded-lg bg-emerald-950/60 border border-emerald-500/20 text-emerald-400 flex items-start text-xs">
          <CheckCircle2 className="h-4 w-4 mr-2 mt-0.5 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="p-4 rounded-lg bg-red-950/60 border border-red-500/20 text-red-400 flex items-start text-xs">
          <AlertTriangle className="h-4 w-4 mr-2 mt-0.5 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left: Department List */}
        <div className="lg:col-span-2 bg-slate-900/40 border border-slate-850 p-6 rounded-xl space-y-4 shadow-md">
          <h3 className="text-md font-bold text-slate-200 border-b border-slate-800 pb-3 flex items-center">
            <Building className="h-4.5 w-4.5 text-indigo-400 mr-2" />
            Registered Academic Departments
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-slate-300">
              <thead className="text-xs uppercase bg-slate-950 text-slate-500 border border-slate-850">
                <tr>
                  <th scope="col" className="px-4 py-3">Code</th>
                  <th scope="col" className="px-4 py-3">Department Name</th>
                  <th scope="col" className="px-4 py-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850">
                {depts.map((d) => (
                  <tr key={d.id} className="hover:bg-slate-950/40 transition">
                    <td className="px-4 py-3 font-mono font-bold text-indigo-400">{d.code}</td>
                    <td className="px-4 py-3 font-medium text-slate-200">{d.name}</td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center justify-center space-x-3">
                        {/* Inline Delete Form */}
                        <form action={handleDelete}>
                          <input type="hidden" name="id" value={d.id} />
                          <button
                            type="submit"
                            className="p-1 text-slate-500 hover:text-red-400 transition"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Forms to Add Department */}
        <div className="space-y-6">
          <div className="bg-slate-900/40 border border-slate-850 p-6 rounded-xl shadow-md">
            <h3 className="text-md font-bold text-slate-200 border-b border-slate-800 pb-3 flex items-center mb-4">
              <Plus className="h-4.5 w-4.5 text-indigo-400 mr-2" />
              Create Department
            </h3>
            
            <form action={handleCreate} className="space-y-4">
              <div className="space-y-1">
                <label htmlFor="code" className="text-[10px] font-semibold text-slate-450 uppercase tracking-wide">
                  Department Code
                </label>
                <input
                  type="text"
                  name="code"
                  id="code"
                  required
                  placeholder="e.g. CSE"
                  className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-slate-200 placeholder-slate-650 focus:outline-none focus:border-indigo-600 transition"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="name" className="text-[10px] font-semibold text-slate-450 uppercase tracking-wide">
                  Department Name
                </label>
                <input
                  type="text"
                  name="name"
                  id="name"
                  required
                  placeholder="e.g. Computer Science"
                  className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-slate-200 placeholder-slate-650 focus:outline-none focus:border-indigo-600 transition"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 rounded text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow transition"
              >
                Save Department
              </button>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
}
