import { getFaculty, getDepartments, createFaculty, deleteFaculty } from "@/services/actions";
import { User, Plus, Trash2, CheckCircle2, AlertTriangle, Landmark } from "lucide-react";
import { redirect } from "next/navigation";

export default async function AdminFacultyPage({ searchParams }: { searchParams: any }) {
  const facultyList = await getFaculty();
  const depts = await getDepartments();
  const successMsg = searchParams?.success;
  const errorMsg = searchParams?.error;

  async function handleCreate(formData: FormData) {
    "use server";
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const name = formData.get("name") as string;
    const designation = formData.get("designation") as string;
    const specialization = formData.get("specialization") as string;
    const departmentId = formData.get("departmentId") as string;

    if (!email || !password || !name || !designation || !specialization || !departmentId) return;

    const res = await createFaculty({
      email,
      password,
      name,
      designation,
      specialization,
      departmentId,
    });

    if (res.success) {
      redirect("/admin/faculty?success=Faculty registered successfully!");
    } else {
      redirect(`/admin/faculty?error=${encodeURIComponent(res.error || "Failed to register faculty")}`);
    }
  }

  async function handleDelete(formData: FormData) {
    "use server";
    const id = parseInt(formData.get("id") as string);
    if (isNaN(id)) return;
    const res = await deleteFaculty(id);
    if (res.success) {
      redirect("/admin/faculty?success=Faculty profile and user account deleted successfully.");
    } else {
      redirect(`/admin/faculty?error=${encodeURIComponent(res.error || "Failed to delete faculty")}`);
    }
  }

  return (
    <div className="space-y-8 max-w-6xl animate-fade-in">
      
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
        
        {/* Left: Faculty List */}
        <div className="lg:col-span-2 bg-slate-900/40 border border-slate-850 p-6 rounded-xl space-y-4 shadow-md overflow-x-auto">
          <h3 className="text-md font-bold text-slate-200 border-b border-slate-800 pb-3 flex items-center">
            <User className="h-4.5 w-4.5 text-indigo-400 mr-2" />
            Registered Faculty Members
          </h3>

          <table className="w-full text-sm text-left text-slate-355 min-w-[500px]">
            <thead className="text-xs uppercase bg-slate-950 text-slate-500 border border-slate-850">
              <tr>
                <th scope="col" className="px-4 py-3">Faculty Name</th>
                <th scope="col" className="px-4 py-3">Designation</th>
                <th scope="col" className="px-4 py-3">Specialization</th>
                <th scope="col" className="px-4 py-3">Dept</th>
                <th scope="col" className="px-4 py-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-850">
              {facultyList.map((f) => (
                <tr key={f.id} className="hover:bg-slate-950/40 transition">
                  <td className="px-4 py-3 font-medium text-slate-200">
                    <div>{f.user.name}</div>
                    <div className="text-[10px] text-slate-500">{f.user.email}</div>
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold text-slate-300">{f.designation}</td>
                  <td className="px-4 py-3 text-xs text-slate-400">{f.specialization}</td>
                  <td className="px-4 py-3 text-xs font-bold font-mono text-indigo-400">{f.department.code}</td>
                  <td className="px-4 py-3 text-center">
                    <form action={handleDelete}>
                      <input type="hidden" name="id" value={f.id} />
                      <button
                        type="submit"
                        className="p-1 text-slate-500 hover:text-red-400 transition"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Right: Register Faculty Form */}
        <div className="bg-slate-900/40 border border-slate-850 p-6 rounded-xl shadow-md">
          <h3 className="text-md font-bold text-slate-200 border-b border-slate-800 pb-3 flex items-center mb-4">
            <Plus className="h-4.5 w-4.5 text-indigo-400 mr-2" />
            Register Faculty Profile
          </h3>
          
          <form action={handleCreate} className="space-y-4">
            <div className="space-y-1">
              <label htmlFor="name" className="text-[10px] font-semibold text-slate-450 uppercase tracking-wide">
                Full Name
              </label>
              <input
                type="text"
                name="name"
                id="name"
                required
                placeholder="e.g. Dr. Jane Smith"
                className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-600 transition"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="email" className="text-[10px] font-semibold text-slate-450 uppercase tracking-wide">
                Email Address
              </label>
              <input
                type="email"
                name="email"
                id="email"
                required
                placeholder="e.g. janesmith@utrms.edu"
                className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-600 transition"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="password" className="text-[10px] font-semibold text-slate-450 uppercase tracking-wide">
                Account Password
              </label>
              <input
                type="password"
                name="password"
                id="password"
                required
                placeholder="••••••••"
                className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-600 transition"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="designation" className="text-[10px] font-semibold text-slate-450 uppercase tracking-wide">
                Faculty Designation
              </label>
              <input
                type="text"
                name="designation"
                id="designation"
                required
                placeholder="e.g. Professor / Asst Professor"
                className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-600 transition"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="specialization" className="text-[10px] font-semibold text-slate-450 uppercase tracking-wide">
                Area of Specialization
              </label>
              <input
                type="text"
                name="specialization"
                id="specialization"
                required
                placeholder="e.g. Distributed Databases / Cryptography"
                className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-600 transition"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="departmentId" className="text-[10px] font-semibold text-slate-450 uppercase tracking-wide flex items-center">
                <Landmark className="h-3.5 w-3.5 mr-1 text-slate-500" />
                Department
              </label>
              <select
                name="departmentId"
                id="departmentId"
                required
                className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-slate-250 focus:outline-none focus:border-indigo-600 transition"
              >
                {depts.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.code})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="w-full py-2 rounded text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow transition"
            >
              Register Faculty Member
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}
