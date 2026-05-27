"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { register } from "@/services/api";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"customer">("customer");
  const [loading, setLoading] = useState(false);

  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await register(name, email, password, role);
      // pass a success message to login via query param
      router.push(`/login?registered=1`);
    } catch (err) {
      setMessage("Registration failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100">
      <form
        onSubmit={handleRegister}
        className="w-full max-w-sm bg-white p-8 rounded-2xl shadow-xl space-y-5"
      >
        <div>
          <h1 className="text-2xl font-bold text-center text-slate-800">Create Account</h1>

          {/* Role: fixed to Customer for registrations */}
          <div className="mt-4 flex items-center justify-center gap-2">
            <div className="px-4 py-2 rounded-t-lg border-t border-x border-slate-200 bg-white">Customer</div>
          </div>
        </div>

        <div>
          <label className="block text-sm text-slate-600 mb-1">Full name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
            placeholder="Your full name"
          />
        </div>

        <div>
          <label className="block text-sm text-slate-600 mb-1">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
            placeholder="you@email.com"
          />
        </div>

        <div>
          <label className="block text-sm text-slate-600 mb-1">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
            placeholder="••••••••"
          />
        </div>

        <div className="pt-4">
          <button type="submit" disabled={loading}
            className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition font-medium disabled:opacity-50">
            {loading ? "Creating..." : "Create account"}
          </button>
        </div>

        <div className="text-center">
          <a href="/login" className="text-sm text-slate-500 hover:underline">Already have an account? Log in</a>
        </div>
        {message && <p className="text-sm text-red-600 text-center">{message}</p>}
      </form>
    </div>
  );
}
