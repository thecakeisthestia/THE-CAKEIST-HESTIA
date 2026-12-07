"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Loader2, LogIn, UserPlus, Sparkles } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/ToastProvider";

export function AuthPageClient() {
  const { showToast } = useToast();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const supabase = createClient();

      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;

        // Check role so admins go directly to /admin
        const roleRes = await fetch("/api/auth/role");
        const roleData = await roleRes.json();

        if (roleData.role === "admin") {
          showToast("Welcome back, Sasmitha! Opening Admin Dashboard...");
          window.location.assign("/admin");
        } else {
          showToast("Signed in! Welcome to The Cakeist Hestia.");
          window.location.assign("/");
        }
      } else {
        if (fullName.trim().length < 2) {
          throw new Error("Please enter your full name.");
        }
        if (password.length < 6) {
          throw new Error("Password must be at least 6 characters.");
        }

        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: fullName.trim() },
          },
        });
        if (error) throw error;

        if (data.session) {
          showToast("Account created! Welcome to The Cakeist Hestia.");
          window.location.assign("/");
        } else {
          showToast(
            "Account created! Please check your email to confirm, then sign in."
          );
          setMode("signin");
        }
      }
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Authentication failed",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FCE8EF] via-[#FFF7EB] to-[#F7C8D8]/45 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md rounded-3xl bg-white p-7 sm:p-8 border border-[#F7C8D8] shadow-2xl space-y-6"
      >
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
          <p className="font-script text-2xl text-[#D9A08C]">
            Every Cake Tells a Sweet Story
          </p>
          <h1 className="font-serif text-2xl font-bold text-[#5C352A]">
            {mode === "signin" ? "Welcome Back" : "Create Your Account"}
          </h1>
        </div>

        {/* Mode Tabs */}
        <div className="grid grid-cols-2 p-1 rounded-full bg-[#FFF7EB] border border-[#F7C8D8]">
          <button
            type="button"
            onClick={() => setMode("signin")}
            className={`py-2 rounded-full text-xs sm:text-sm font-semibold transition-all ${
              mode === "signin"
                ? "bg-[#5C352A] text-[#FFF7EB] shadow"
                : "text-[#5C352A]/75 hover:text-[#5C352A]"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode("signup")}
            className={`py-2 rounded-full text-xs sm:text-sm font-semibold transition-all ${
              mode === "signup"
                ? "bg-[#5C352A] text-[#FFF7EB] shadow"
                : "text-[#5C352A]/75 hover:text-[#5C352A]"
            }`}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "signup" && (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5C352A]/75 mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your name"
                className="w-full px-4 py-3 rounded-2xl bg-[#FFF7EB] border border-[#F7C8D8] text-sm text-[#5C352A] focus:outline-none focus:ring-2 focus:ring-[#D9A08C]"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5C352A]/75 mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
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
            className="w-full py-3.5 rounded-full bg-[#5C352A] text-[#FFF7EB] font-semibold text-sm flex items-center justify-center gap-2 hover:bg-[#482920] transition-colors disabled:opacity-60 shadow-lg shadow-[#5C352A]/15"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : mode === "signin" ? (
              <LogIn className="w-4 h-4" />
            ) : (
              <UserPlus className="w-4 h-4" />
            )}
            <span>
              {loading
                ? "Please wait..."
                : mode === "signin"
                ? "Sign In"
                : "Create Account"}
            </span>
          </button>
        </form>

        <div className="rounded-2xl bg-[#FCE8EF]/65 p-3 text-center text-[11px] text-[#5C352A]/75 flex items-center justify-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[#D9A08C] shrink-0" />
          <span>
            Bakery owners signing in are automatically taken to the Admin
            Dashboard.
          </span>
        </div>

        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D9A08C] hover:text-[#5C352A]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Storefront</span>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
