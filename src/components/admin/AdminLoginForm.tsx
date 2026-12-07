"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Loader2, ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/ToastProvider";

export function AdminLoginForm({
  unauthorizedMessage,
}: {
  unauthorizedMessage?: string;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        throw error;
      }

      showToast("Signed in! Loading Owner Dashboard...");
      router.refresh();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Invalid login credentials",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FCE8EF] via-[#FFF7EB] to-[#F7C8D8]/40 flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 border border-[#F7C8D8] shadow-2xl space-y-6">
        <div className="flex flex-col items-center text-center">
          <div className="relative w-20 h-20 rounded-full overflow-hidden border-2 border-[#D9A08C] shadow mb-3">
            <Image
              src="/images/logo.png"
              alt="The Cakeist Hestia"
              fill
              sizes="80px"
              className="object-cover"
            />
          </div>
          <h1 className="font-serif text-2xl font-bold text-[#5C352A]">
            Owner Admin Portal
          </h1>
          <p className="text-xs text-[#5C352A]/70 mt-1">
            Authorized bakery owner sign-in only
          </p>
        </div>

        {unauthorizedMessage && (
          <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700 text-center">
            {unauthorizedMessage}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5C352A]/75 mb-1.5">
              Owner Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="owner@thecakeisthestia.com"
              className="w-full px-4 py-3 rounded-2xl bg-[#FFF7EB] border border-[#F7C8D8] text-sm text-[#5C352A] focus:outline-none focus:ring-2 focus:ring-[#D9A08C]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5C352A]/75 mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 rounded-2xl bg-[#FFF7EB] border border-[#F7C8D8] text-sm text-[#5C352A] focus:outline-none focus:ring-2 focus:ring-[#D9A08C]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-full bg-[#5C352A] text-[#FFF7EB] font-semibold text-sm flex items-center justify-center gap-2 hover:bg-[#482920] transition-colors disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Lock className="w-4 h-4" />
            )}
            <span>{loading ? "Signing In..." : "Sign In to Dashboard"}</span>
          </button>
        </form>

        <div className="text-center pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D9A08C] hover:text-[#5C352A]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Storefront</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
