"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Leaf,
  Eye,
  EyeOff,
  ArrowLeft,
  ShieldCheck,
  Sparkles,
  Crown,
  Loader2,
  CheckCircle2,
} from "lucide-react";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

export default function LoginPage() {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setMessage("");
    setLoading(true);

    const formData = new FormData(e.currentTarget);

    const payload = {
      email: String(formData.get("email") || "").trim(),
      password: String(formData.get("password") || ""),
    };

    try {
      const response = await fetch(`${API_URL}/api/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Login failed.");
      }

      if (!data.token || !data.user) {
        throw new Error("The server returned an incomplete login response.");
      }

      // Store login session for this browser tab
      sessionStorage.setItem("fr_token", data.token);
      sessionStorage.setItem("fr_user", JSON.stringify(data.user));

      setMessage("Login successful! Your account is authenticated.");

      // Dashboard routes will be added in the next step.
      const role = String(data.user.role || "").toUpperCase();

      const dashboardRoutes: Record<string, string> = {
    ADMIN: "/dashboard/admin",
    NGO: "/dashboard/ngo",
    RESTAURANT: "/dashboard/restaurant",
    VOLUNTEER: "/dashboard/volunteer",
};

      const destination = dashboardRoutes[role];

      if (destination) {
        router.push(destination);
      } else {
        setError("Your account role does not have a dashboard configured.");
      }

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to connect to the server."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F5F0E4] px-4 py-10">

      {/* Background Decoration */}
      <div className="pointer-events-none absolute -left-40 top-10 h-96 w-96 rounded-full bg-[#D4AF37]/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-[#064E3B]/10 blur-3xl" />

      <div className="relative grid w-full max-w-6xl overflow-hidden rounded-[30px] border border-[#B89A4A]/40 bg-[#FFFEFA] shadow-[0_30px_100px_-30px_rgba(2,44,34,0.35)] lg:grid-cols-2">

        {/* LEFT ROYAL PANEL */}
        <section className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#011F18] via-[#023C2D] to-[#075641] p-8 text-white md:p-12 lg:p-14">

          <div className="absolute -right-28 -top-28 h-96 w-96 rounded-full border border-[#D4AF37]/20" />
          <div className="absolute -right-16 -top-16 h-72 w-72 rounded-full border border-[#D4AF37]/15" />
          <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full border border-[#D4AF37]/20" />

          <Link href="/" className="relative z-10 flex items-center gap-3">

            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#D4AF37]/50 bg-[#D4AF37]/10 shadow-lg">
              <Leaf size={30} className="text-[#E5C76B]" />
            </div>

            <div>
              <h2 className="text-xl font-bold tracking-wider">
                FOOD RESCUE
              </h2>

              <p className="text-[10px] font-semibold tracking-[5px] text-[#E5C76B]">
                INTELLIGENCE
              </p>
            </div>

          </Link>

          <div className="relative z-10 my-16">

            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-5 py-2.5 text-xs font-bold tracking-[2px] text-[#E5C76B]">
              <Crown size={16} />
              WELCOME BACK
            </div>

            <h1 className="font-serif text-5xl leading-tight md:text-6xl">
              Every Meal
              <br />
              Deserves a

              <span className="mt-2 block italic text-[#E5C76B]">
                Second Chance.
              </span>
            </h1>

            <p className="mt-7 max-w-md text-base leading-8 text-[#D5E4DC]">
              Continue your journey towards reducing food waste
              and supporting communities through meaningful action.
            </p>

            <div className="mt-12 rounded-2xl border border-[#D4AF37]/30 bg-white/[0.06] p-6 shadow-xl backdrop-blur-sm">

              <ShieldCheck size={35} className="text-[#E5C76B]" />

              <h3 className="mt-5 text-xl font-semibold">
                Your Community Matters
              </h3>

              <p className="mt-3 text-sm leading-7 text-[#D5E4DC]">
                Every contribution creates an opportunity.
                Every rescued meal makes a difference.
              </p>

            </div>

          </div>

          <p className="relative z-10 text-xs tracking-wider text-[#B9CBBF]">
            RESCUING FOOD · RECONNECTING COMMUNITIES
          </p>

        </section>

        {/* RIGHT LOGIN FORM */}
        <section className="flex items-center justify-center bg-[#FFFEFA] px-6 py-12 md:px-12 lg:px-16">

          <div className="w-full max-w-md">

            <Link
              href="/"
              className="mb-10 inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-[#A78328]"
            >
              <ArrowLeft size={17} />
              Back to Home
            </Link>

            <div className="mb-9">

              <div className="mb-3 flex items-center gap-2 text-xs font-bold tracking-[4px] text-[#A78328]">
                <Sparkles size={15} />
                YOUR ACCOUNT
              </div>

              <h2 className="font-serif text-4xl font-bold text-[#064E3B] md:text-5xl">
                Welcome Back
              </h2>

              <p className="mt-3 text-sm leading-6 text-gray-600">
                Sign in to continue your Food Rescue journey.
              </p>

            </div>

            {/* Success Message */}
            {message && (
              <div className="mb-6 flex gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
                <CheckCircle2 className="shrink-0" size={20} />
                <p>{message}</p>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-6">

              {/* EMAIL */}
              <div>
                <label htmlFor="email" className="mb-2 block text-sm font-semibold text-[#18352B]">
                  Email Address
                </label>

                <input
                  id="email"
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder="Enter your email address"
                  required
                  className="w-full rounded-xl border border-[#D9DED7] bg-white px-4 py-4 text-base text-[#18352B] placeholder:text-gray-400 outline-none transition focus:border-[#B28B32] focus:ring-4 focus:ring-[#D4AF37]/15"
                />
              </div>

              {/* PASSWORD */}
              <div>
                <label htmlFor="password" className="mb-2 block text-sm font-semibold text-[#18352B]">
                  Password
                </label>

                <div className="relative">

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    required
                    className="w-full rounded-xl border border-[#D9DED7] bg-white px-4 py-4 pr-12 text-base text-[#18352B] placeholder:text-gray-400 outline-none transition focus:border-[#B28B32] focus:ring-4 focus:ring-[#D4AF37]/15"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-[#A78328]"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>

                </div>
              </div>

              {/* LOGIN BUTTON */}
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-[#064E3B] to-[#022C22] py-4 font-bold tracking-wide text-white shadow-lg shadow-[#064E3B]/20 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 size={20} className="animate-spin" />
                    Signing In...
                  </>
                ) : (
                  "Sign In to Your Account"
                )}
              </button>

            </form>

            <div className="my-9 flex items-center gap-4">
              <div className="h-px flex-1 bg-[#E5E0D5]" />
              <span className="text-xs font-medium tracking-wider text-gray-400">
                NEW TO FOOD RESCUE?
              </span>
              <div className="h-px flex-1 bg-[#E5E0D5]" />
            </div>

            <p className="text-center text-sm text-gray-600">
              Don't have an account?{" "}
              <Link
                href="/register"
                className="font-bold text-[#A78328] hover:text-[#064E3B]"
              >
                Create Account
              </Link>
            </p>

          </div>

        </section>

      </div>
    </main>
  );
}