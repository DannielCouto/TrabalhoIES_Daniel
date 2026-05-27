"use client";

import { useState } from "react";
import { register } from "@/services/api";

export default function SupportRegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await register(name, email, password, "support");
      setMessage("Support user created successfully");
      setName(""); setEmail(""); setPassword("");
    } catch (err) {
      setMessage("Failed to create support user");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen p-6 bg-slate-50">
      <div className="w-full max-w-lg">
        <h1 className="text-lg font-bold mb-2 text-center">Create Support Account</h1>
        <p className="text-sm text-slate-500 mb-4 text-center">Managers can create support agents here.</p>

        <form onSubmit={handleCreate} className="mx-auto bg-white p-6 rounded-lg shadow-sm space-y-4">
          <div>
            <label className="block text-sm text-slate-600 mb-1">Full name</label>
            <input value={name} onChange={e => setName(e.target.value)} required className="w-full px-3 py-2 border rounded-lg" placeholder="Full name" />
          </div>

          <div>
            <label className="block text-sm text-slate-600 mb-1">Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required className="w-full px-3 py-2 border rounded-lg" placeholder="agent@email.com" />
          </div>

          <div>
            <label className="block text-sm text-slate-600 mb-1">Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} required className="w-full px-3 py-2 border rounded-lg" placeholder="••••••••" />
          </div>

          <div className="pt-2 text-center">
            <button type="submit" disabled={loading} className="bg-blue-600 text-white px-4 py-2 rounded-lg">
              {loading ? "Creating..." : "Create Support"}
            </button>
          </div>

          {message && <p className="text-sm text-slate-600 mt-2 text-center">{message}</p>}
        </form>
      </div>
    </div>
  );
}
