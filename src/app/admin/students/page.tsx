import { getStudents, getDepartments, createStudent, deleteStudent } from "@/services/actions";
import { Users, Plus, Trash2, CheckCircle2, AlertTriangle, Landmark } from "lucide-react";
import { redirect } from "next/navigation";

export default async function AdminStudentsPage({ searchParams }: { searchParams: any }) {
  const students = await getStudents();
  const depts = await getDepartments();
  const successMsg = searchParams?.success;
  const errorMsg = searchParams?.error;

  async function handleCreate(formData: FormData) {
    "use server";
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const name = formData.get("name") as string;
    const rollNumber = formData.get("rollNumber") as string;
    const cgpa = formData.get("cgpa") as string;
    const departmentId = formData.get("departmentId") as string;

    if (!email || !password || !name || !rollNumber || !cgpa || !departmentId) return;

    const res = await createStudent({
      email,
      password,
      name,
      rollNumber,
      cgpa,
      departmentId,
    });

    if (res.success) {
      redirect("/admin/students?success=Student registered successfully! User account and academic profile created.");
    } else {
      redirect(`/admin/students?error=${encodeURIComponent(res.error || "Failed to register student")}`);
    }
  }

  async function handleDelete(formData: FormData) {
    "use server";
    const id = parseInt(formData.get("id") as string);
    if (isNaN(id)) return;
    const res = await deleteStudent(id);
    if (res.success) {
      redirect("/admin/students?success=Student and associated user account deleted.");
    } else {
      redirect(`/admin/students?error=${encodeURIComponent(res.error || "Failed to delete student")}`);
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
        
        {/* Left: Students List */}
        <div className="lg:col-span-2 bg-slate-900/40 border border-slate-850 p-6 rounded-xl space-y-4 shadow-md overflow-x-auto">
          <h3 className="text-md font-bold text-slate-200 border-b border-slate-800 pb-3 flex items-center">
            <Users className="h-4.5 w-4.5 text-indigo-400 mr-2" />
            Registered Student Profiles
          </h3>

          <table className="w-full text-sm text-left text-slate-350 min-w-[500px]">
            <thead className="text-xs uppercase bg-slate-950 text-slate-500 border border-slate-850">
              <tr>
                <th scope="col" className="px-4 py-3">Roll No</th>
                <th scope="col" className="px-4 py-3">Name</th>
                <th scope="col" className="px-4 py-3">Department</th>
                <th scope="col" className="px-4 py-3">CGPA</th>
                <th scope="col" className="px-4 py-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-850">
              {students.map((s) => (
                <tr key={s.id} className="hover:bg-slate-950/40 transition">
                  <td className="px-4 py-3 font-mono text-xs text-indigo-400 font-bold">{s.rollNumber}</td>
                  <td className="px-4 py-3 font-medium text-slate-200">
                    <div>{s.user.name}</div>
                    <div className="text-[10px] text-slate-500">{s.user.email}</div>
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold">{s.department.code}</td>
                  <td className="px-4 py-3 font-mono font-bold text-slate-300">{Number(s.cgpa)}</td>
                  <td className="px-4 py-3 text-center">
                    <form action={handleDelete}>
                      <input type="hidden" name="id" value={s.id} />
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

        {/* Right: Register Student Form */}
        <div className="bg-slate-900/40 border border-slate-850 p-6 rounded-xl shadow-md">
          <h3 className="text-md font-bold text-slate-200 border-b border-slate-800 pb-3 flex items-center mb-4">
            <Plus className="h-4.5 w-4.5 text-indigo-400 mr-2" />
            Register Student Profile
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
                placeholder="e.g. John Doe"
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
                placeholder="e.g. john@utrms.edu"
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

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label htmlFor="rollNumber" className="text-[10px] font-semibold text-slate-450 uppercase tracking-wide">
                  Roll Number
                </label>
                <input
                  type="text"
                  name="rollNumber"
                  id="rollNumber"
                  required
                  placeholder="CSE-2026-01"
                  className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-600 transition font-mono uppercase"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="cgpa" className="text-[10px] font-semibold text-slate-450 uppercase tracking-wide">
                  Academic CGPA
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="10"
                  name="cgpa"
                  id="cgpa"
                  required
                  placeholder="9.50"
                  className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-600 transition font-mono"
                />
              </div>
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
              Register Student
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}
