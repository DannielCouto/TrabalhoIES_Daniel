"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { login } from "@/services/api";

export default function LoginClient() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"customer" | "manager" | "support">("customer");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [messageType, setMessageType] = useState<"success" | "error" | null>(null);

  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    // show message from registration redirect
    const registered = searchParams?.get("registered");
    if (registered === "1") {
      setMessage("Account created. You can now log in.");
      setMessageType("success");
      return;
    }
    // show message persisted after failed login (preserve across reload)
    try {
      if (typeof window !== "undefined") {
        const err = localStorage.getItem("auth:error");
        if (err) {
          setMessage(err);
          setMessageType("error");
          localStorage.removeItem("auth:error");
        }
      }
    } catch (e) {}
  }, [searchParams]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      const user = await login(email, password);

      // guardar user (temporary)
      if (typeof window !== "undefined") localStorage.setItem("user", JSON.stringify(user));

      // enforce role selected in tab matches returned user role
      const returnedRoleRaw = (user.role || (user.roles && user.roles[0]) || "").toString().toLowerCase();
      let returnedRole: "customer" | "manager" | "support";
      if (returnedRoleRaw.includes("admin") || returnedRoleRaw.includes("manager")) {
        returnedRole = "manager";
      } else if (returnedRoleRaw.includes("support")) {
        returnedRole = "support";
      } else {
        returnedRole = "customer";
      }
      if (returnedRole !== role) {
        setMessage(`Role mismatch: your account is registered as '${returnedRole}'. Please use the ${returnedRole} tab.`);
        setMessageType("error");
        setLoading(false);
        return;
      }

      // route based on selected role
      if (role === "manager") router.push("/dashboard/manager");
      else if (role === "support") router.push("/dashboard/support");
      else router.push("/dashboard/park");

    } catch (err) {
      // reset UI so user can try again
      setPassword("");
      // persist error and reload to keep automatic reload behavior
      try { if (typeof window !== "undefined") localStorage.setItem("auth:error", "Login failed"); } catch (e) {}
      router.replace("/login");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100">
      <form
        onSubmit={handleLogin}
        className="w-full max-w-sm bg-white p-8 rounded-2xl shadow-xl space-y-5"
      >
        <div>
          <h1 className="text-2xl font-bold text-center text-slate-800">Smart Parking</h1>

          {/* Role tabs */}
          <div className="mt-4 flex items-center justify-center gap-2">
            <button type="button" onClick={() => setRole("customer")}
              className={`px-4 py-2 rounded-t-lg border-t border-x border-slate-200 ${role === "customer" ? "bg-white" : "bg-slate-50"}`}>
              Customer
            </button>
            <button type="button" onClick={() => setRole("manager")}
              className={`px-4 py-2 rounded-t-lg border-t border-x border-slate-200 ${role === "manager" ? "bg-white" : "bg-slate-50"}`}>
              Manager
            </button>
            <button type="button" onClick={() => setRole("support")}
              className={`px-4 py-2 rounded-t-lg border-t border-x border-slate-200 ${role === "support" ? "bg-white" : "bg-slate-50"}`}>
              Support
            </button>
          </div>
        </div>

        {/* Inline message area */}
        {message && (
          <div className={`p-2 rounded-md text-sm ${messageType === "success" ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800"}`}>
            {message}
          </div>
        )}

        {/* Email */}
        <div>
          <label className="block text-sm text-slate-600 mb-1">Email</label>
          <input
            type="email"
            placeholder="ex: user@email.com"
            className="w-full px-4 py-2 border border-slate-300 rounded-lg 
                       focus:outline-none focus:ring-2 focus:ring-blue-500 
                       focus:border-blue-500 transition"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        {/* Password */}
        <div>
          <label className="block text-sm text-slate-600 mb-1">Password</label>
          <input
            type="password"
            placeholder="••••••••"
            className="w-full px-4 py-2 border border-slate-300 rounded-lg 
                       focus:outline-none focus:ring-2 focus:ring-blue-500 
                       focus:border-blue-500 transition"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <div className="flex items-center gap-3">
          <div className="flex-1">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-2 rounded-lg 
                         hover:bg-blue-700 transition font-medium
                         disabled:opacity-50"
            >
              {loading ? "A entrar..." : "Login"}
            </button>
          </div>
          <div className="flex flex-col items-end">
            <a href="/register" className="text-sm text-blue-600 hover:underline">Create account</a>
          </div>
        </div>
      </form>
    </div>
  );
}
