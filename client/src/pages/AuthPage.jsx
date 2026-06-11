import { Activity, ArrowRight, Lock, Mail, UserRound } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Disclaimer from "../components/Disclaimer.jsx";
import { useAuth } from "../state/authContextValue.js";
import { getErrorMessage } from "../utils/format";

export default function AuthPage({ mode }) {
  const isRegister = mode === "register";
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "" });

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      if (isRegister) {
        await register(form);
        toast.success("Account created");
      } else {
        await login({ email: form.email, password: form.password });
        toast.success("Welcome back");
      }
      navigate("/dashboard");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto grid min-h-screen max-w-6xl lg:grid-cols-[1.05fr_0.95fr]">
        <section className="flex flex-col justify-center px-6 py-10 sm:px-10">
          <div className="max-w-xl">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-teal-600 text-white">
                <Activity className="h-7 w-7" />
              </div>
              <div>
                <p className="text-xl font-bold text-slate-950">MediTrack AI</p>
                <p className="text-sm text-slate-500">AI Medical Report Analyzer</p>
              </div>
            </div>

            <h1 className="mt-10 text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl">
              Understand lab reports without the medical jargon.
            </h1>
            <p className="mt-5 text-base leading-7 text-slate-600">
              Upload PDF reports, extract biomarkers, surface abnormal values, and
              watch trends over time in a calm dashboard built for clarity.
            </p>
            <div className="mt-8">
              <Disclaimer />
            </div>
          </div>
        </section>

        <section className="flex items-center px-6 pb-10 sm:px-10 lg:py-10">
          <form
            onSubmit={handleSubmit}
            className="w-full rounded-lg border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
          >
            <h2 className="text-2xl font-bold text-slate-950">
              {isRegister ? "Create your account" : "Sign in"}
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              {isRegister
                ? "Start tracking reports securely in your own workspace."
                : "Continue to your health report dashboard."}
            </p>

            <div className="mt-6 space-y-4">
              {isRegister ? (
                <label className="block">
                  <span className="mb-1.5 block text-sm font-medium text-slate-700">Name</span>
                  <div className="flex items-center gap-2 rounded-lg border border-slate-300 px-3 focus-within:border-teal-600 focus-within:ring-2 focus-within:ring-teal-100">
                    <UserRound className="h-4 w-4 text-slate-400" />
                    <input
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      required
                      minLength={2}
                      className="w-full border-0 bg-transparent py-3 text-sm outline-none"
                      placeholder="Aditya Jain"
                    />
                  </div>
                </label>
              ) : null}

              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-700">Email</span>
                <div className="flex items-center gap-2 rounded-lg border border-slate-300 px-3 focus-within:border-teal-600 focus-within:ring-2 focus-within:ring-teal-100">
                  <Mail className="h-4 w-4 text-slate-400" />
                  <input
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    required
                    className="w-full border-0 bg-transparent py-3 text-sm outline-none"
                    placeholder="you@example.com"
                  />
                </div>
              </label>

              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-700">Password</span>
                <div className="flex items-center gap-2 rounded-lg border border-slate-300 px-3 focus-within:border-teal-600 focus-within:ring-2 focus-within:ring-teal-100">
                  <Lock className="h-4 w-4 text-slate-400" />
                  <input
                    name="password"
                    type="password"
                    value={form.password}
                    onChange={handleChange}
                    required
                    minLength={8}
                    className="w-full border-0 bg-transparent py-3 text-sm outline-none"
                    placeholder="At least 8 characters"
                  />
                </div>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-teal-600 px-4 py-3 text-sm font-semibold text-white hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Please wait..." : isRegister ? "Create account" : "Sign in"}
              <ArrowRight className="h-4 w-4" />
            </button>

            <p className="mt-5 text-center text-sm text-slate-600">
              {isRegister ? "Already have an account?" : "New to MediTrack AI?"}{" "}
              <Link
                className="font-semibold text-teal-700 hover:text-teal-800"
                to={isRegister ? "/login" : "/register"}
              >
                {isRegister ? "Sign in" : "Create account"}
              </Link>
            </p>
          </form>
        </section>
      </div>
    </main>
  );
}
