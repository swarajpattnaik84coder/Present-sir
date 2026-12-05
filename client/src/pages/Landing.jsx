import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  Sun,
  Moon,
  Sparkles,
  Calculator,
  Upload,
  Bot,
  ArrowRight,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';

export default function Landing() {
  const { user, loading, login } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [demoLoading, setDemoLoading] = useState(false);
  const [demoError, setDemoError] = useState('');

  if (!loading && user) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleTryDemo = async () => {
    setDemoLoading(true);
    setDemoError('');
    try {
      await login('demo@presentsir.app', 'Password123!');
      navigate('/dashboard');
    } catch (err) {
      setDemoError(
        err.response?.data?.error || 'Could not start demo session. Please check if the server is running.'
      );
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F3E9D2] dark:bg-[#0E1718] text-[#132224] dark:text-[#F3E9D2] flex flex-col transition-colors duration-200">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-[#F3E9D2]/90 dark:bg-[#0E1718]/90 backdrop-blur-md border-b border-[#D8CCB2] dark:border-[#24383B]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#FF5733] dark:bg-[#FF6542] flex items-center justify-center border border-[#132224] dark:border-white/15 shadow-[2px_2px_0px_#132224] dark:shadow-none">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <span className="font-display font-bold text-lg tracking-tight text-[#132224] dark:text-[#F3E9D2]">
              Present <span className="text-[#FF5733] dark:text-[#FF6542]">Sir</span>
            </span>
          </Link>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="p-2 rounded-xl bg-[#FAF4E6] dark:bg-[#152224] border border-[#D8CCB2] dark:border-[#24383B] hover:border-[#132224] dark:hover:border-[#5FA8A1] text-[#132224] dark:text-[#F3E9D2] transition-all"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-[#EAB308]" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            <Link
              to="/login"
              className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-[#132224] dark:text-[#F3E9D2] hover:bg-[#FAF4E6] dark:hover:bg-[#152224] border border-transparent hover:border-[#D8CCB2] dark:hover:border-[#24383B] transition-all"
            >
              Log In
            </Link>

            <Link
              to="/register"
              className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-[#FF5733] hover:bg-[#E04524] dark:bg-[#FF6542] dark:hover:bg-[#FF5029] text-white border border-[#132224] dark:border-transparent shadow-[2px_2px_0px_#132224] dark:shadow-none transition-all"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col justify-center max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20 space-y-16">
        {/* Hero Section */}
        <section className="max-w-3xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FAF4E6] dark:bg-[#152224] border border-[#D8CCB2] dark:border-[#24383B] text-xs font-bold text-[#4A827D] dark:text-[#5FA8A1] shadow-[2px_2px_0px_#D8CCB2] dark:shadow-none">
            <Sparkles className="w-3.5 h-3.5 text-[#FF5733] dark:text-[#FF6542]" />
            Zero-AI Math &bull; Human-in-the-Loop Safety
          </div>

          <h1 className="font-display text-4xl sm:text-6xl font-bold tracking-tight text-[#132224] dark:text-[#F3E9D2] leading-[1.08]">
            Never miss <span className="text-[#FF5733] dark:text-[#FF6542]">75%</span> by accident.
          </h1>

          <p className="text-base sm:text-lg text-[#4E6264] dark:text-[#94ABA8] max-w-2xl mx-auto leading-relaxed">
            AI-assisted attendance tracking built on Zero-AI Math and Human-in-the-Loop safety.
            Upload messy university timetables, simulate trips, and stay detention-proof.
          </p>

          {demoError && (
            <div className="max-w-md mx-auto flex items-start gap-2.5 p-3.5 rounded-xl bg-[#D93829]/10 dark:bg-[#F43F5E]/10 border border-[#D93829]/30 dark:border-[#F43F5E]/30 text-[#D93829] dark:text-[#F43F5E] text-xs font-medium text-left">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{demoError}</span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
            <button
              type="button"
              onClick={handleTryDemo}
              disabled={demoLoading}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#FF5733] hover:bg-[#E04524] dark:bg-[#FF6542] dark:hover:bg-[#FF5029] text-white text-sm font-bold border border-[#132224] dark:border-transparent shadow-[3px_3px_0px_#132224] dark:shadow-none transition-all disabled:opacity-60"
            >
              {demoLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Launching Demo...
                </>
              ) : (
                <>
                  Try Live Demo
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <Link
              to="/register"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#FAF4E6] dark:bg-[#152224] hover:bg-white dark:hover:bg-[#1A2B2D] text-[#132224] dark:text-[#F3E9D2] text-sm font-bold border border-[#132224] dark:border-[#24383B] shadow-[3px_3px_0px_#D8CCB2] dark:shadow-none transition-all"
            >
              Create Account
            </Link>
          </div>
        </section>

        {/* 3-Card Feature Strip */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-[#FAF4E6] dark:bg-[#152224] border border-[#D8CCB2] dark:border-[#24383B] hover:border-[#132224] dark:hover:border-[#5FA8A1]/50 shadow-[3px_3px_0px_#D8CCB2] dark:shadow-none transition-all rounded-2xl p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#4A827D]/15 dark:bg-[#5FA8A1]/15 border border-[#4A827D]/30 dark:border-[#5FA8A1]/30 text-[#4A827D] dark:text-[#5FA8A1] flex items-center justify-center">
              <Calculator className="w-5 h-5" />
            </div>
            <h2 className="font-display text-lg font-bold text-[#132224] dark:text-[#F3E9D2]">
              Zero-AI Deterministic Math
            </h2>
            <p className="text-sm text-[#4E6264] dark:text-[#94ABA8] leading-relaxed">
              Exact safe skips, required classes, and Detention Shield projections—zero LLM
              hallucinations.
            </p>
          </div>

          <div className="bg-[#FAF4E6] dark:bg-[#152224] border border-[#D8CCB2] dark:border-[#24383B] hover:border-[#132224] dark:hover:border-[#5FA8A1]/50 shadow-[3px_3px_0px_#D8CCB2] dark:shadow-none transition-all rounded-2xl p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#FF5733]/12 dark:bg-[#FF6542]/15 border border-[#FF5733]/30 dark:border-[#FF6542]/30 text-[#FF5733] dark:text-[#FF6542] flex items-center justify-center">
              <Upload className="w-5 h-5" />
            </div>
            <h2 className="font-display text-lg font-bold text-[#132224] dark:text-[#F3E9D2]">
              Branch-Aware Multi-File Import
            </h2>
            <p className="text-sm text-[#4E6264] dark:text-[#94ABA8] leading-relaxed">
              Upload messy multi-branch timetables and split lab batches (A1/A2), then edit
              visually before saving.
            </p>
          </div>

          <div className="bg-[#FAF4E6] dark:bg-[#152224] border border-[#D8CCB2] dark:border-[#24383B] hover:border-[#132224] dark:hover:border-[#5FA8A1]/50 shadow-[3px_3px_0px_#D8CCB2] dark:shadow-none transition-all rounded-2xl p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#D9822B]/15 dark:bg-[#EAB308]/15 border border-[#D9822B]/30 dark:border-[#EAB308]/30 text-[#D9822B] dark:text-[#EAB308] flex items-center justify-center">
              <Bot className="w-5 h-5" />
            </div>
            <h2 className="font-display text-lg font-bold text-[#132224] dark:text-[#F3E9D2]">
              4 Agents + Approvals Inbox
            </h2>
            <p className="text-sm text-[#4E6264] dark:text-[#94ABA8] leading-relaxed">
              Trip Strategist, Detention Shield, Medical/OD Condonation, and Batch Consensus—all
              gated by your explicit approval.
            </p>
          </div>
        </section>
      </main>

      {/* Compact Footer */}
      <footer className="border-t border-[#D8CCB2] dark:border-[#24383B] py-5 text-center text-xs font-medium text-[#4E6264] dark:text-[#94ABA8]">
        Built for students &bull; React, Express, MongoDB &amp; Gemini.
      </footer>
    </div>
  );
}
