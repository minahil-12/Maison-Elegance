"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("editor");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = (await res.json()) as { ok: boolean; message?: string };
      if (res.ok && data.ok) {
        router.push("/admin");
        router.refresh();
      } else {
        setError(data.message || "Invalid credentials.");
      }
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-[75vh] items-center justify-center bg-[#F8F5EE] px-4 py-16">
      <div className="w-full max-w-md border border-[#D2C0A8] bg-[#FFFFFF] p-8 sm:p-10">
        <p className="editorial-label text-[#947B69]">Editorial Desk</p>
        <h1 className="mt-2 font-headline text-3xl text-[#242220]">
          Maison Élégance CMS
        </h1>
        <p className="mt-2 text-xs leading-relaxed text-[#947B69]">
          Sign in to manage articles, review drafts, upload photography, and
          prepare Pinterest publishing metadata.
        </p>

        <form onSubmit={onSubmit} className="mt-8 space-y-5">
          <div>
            <label
              htmlFor="cms-username"
              className="editorial-label block text-[#947B69]"
            >
              Username
            </label>
            <input
              id="cms-username"
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="mt-2 w-full border border-[#D2C0A8] bg-[#F8F5EE] px-4 py-3 text-sm text-[#242220] focus:border-[#C2A77D] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="cms-password"
              className="editorial-label block text-[#947B69]"
            >
              Password
            </label>
            <input
              id="cms-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter editorial password"
              className="mt-2 w-full border border-[#D2C0A8] bg-[#F8F5EE] px-4 py-3 text-sm text-[#242220] focus:border-[#C2A77D] focus:outline-none"
            />
          </div>

          {error && (
            <p className="border border-[#947B69] bg-[#EDE5D8]/60 px-4 py-2.5 text-xs text-[#49392E]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full border border-[#49392E] bg-[#49392E] py-3.5 text-[11px] font-medium tracking-[0.18em] text-[#F8F5EE] uppercase transition-colors hover:bg-[#242220] disabled:opacity-60"
          >
            {loading ? "Signing In..." : "Enter Editorial CMS"}
          </button>
        </form>

        <div className="mt-6 border-t border-[#D2C0A8]/60 pt-4 text-center">
          <Link
            href="/"
            className="text-xs text-[#947B69] underline decoration-[#C2A77D] underline-offset-4 hover:text-[#49392E]"
          >
            Return to Public Magazine
          </Link>
        </div>
      </div>
    </div>
  );
}
