'use client'

import {
  Menu,
  X,
  ArrowRight,
  ArrowUpRight,
  Wallet,
  TrendingUp,
  ScanLine,
  Sparkles,
  ShieldCheck,
  ChartNoAxesCombined,
  CircleDollarSign,
  Receipt,
  Target,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useSession, signOut } from "next-auth/react";

const features = [
  {
    icon: Receipt,
    title: "Smart Expense Tracking",
    description:
      "Track your daily expenses and understand exactly where your money goes.",
  },
  {
    icon: ScanLine,
    title: "AI Receipt Scanner",
    description:
      "Scan your receipts with AI and automatically extract expense details.",
  },
  {
    icon: TrendingUp,
    title: "Inflation Insights",
    description:
      "Understand how rising prices affect your monthly spending and budget.",
  },
  {
    icon: Sparkles,
    title: "AI Saving Tips",
    description:
      "Get personalized suggestions to improve your spending habits and save more.",
  },
];

export default function Home() {

  const { data: session, status } = useSession();

  const isLoggedIn = status === "authenticated";

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);



  return (
    <main className="min-h-screen overflow-hidden bg-[#F8F7FC] text-[#202033]">
      {/* Navbar */}


      <header className="sticky top-0 z-50 border-b border-[#E9E5F0] bg-white/90 backdrop-blur-xl">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">

          {/* Logo */}
          <a href="/" className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7047D7] text-white">
              <Wallet size={22} />
            </div>
            <span className="text-xl font-bold tracking-tight">
              SpendWise<span className="text-[#7047D7]"> AI</span>
            </span>
          </a>

          {/* Desktop Navigation */}
          <div className="hidden items-center gap-8 text-sm font-medium text-[#777386] md:flex">
            <a href="#features" className="transition hover:text-[#7047D7]">
              Features
            </a>
            <a href="#how-it-works" className="transition hover:text-[#7047D7]">
              How it works
            </a>
            <a href="#about" className="transition hover:text-[#7047D7]">
              About
            </a>
          </div>

          {/* Mobile Menu */}
          <div ref={menuRef} className="relative md:hidden">
            <button
              type="button"
              onClick={() => setIsMenuOpen((prev) => !prev)}
              aria-label={isMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={isMenuOpen}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E9E5F0] text-[#51349E] transition hover:bg-purple-50"
            >
              {isMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>

            {isMenuOpen && (
              <div className="absolute right-0 top-14 z-50 w-56 rounded-2xl border border-[#E9E5F0] bg-white p-3 shadow-xl">
                <div className="flex flex-col gap-1 text-sm font-medium text-[#777386]">

                  <a
                    href="#features"
                    onClick={() => setIsMenuOpen(false)}
                    className="rounded-xl px-4 py-3 transition hover:bg-purple-50 hover:text-[#7047D7]"
                  >
                    Features
                  </a>

                  <a
                    href="#how-it-works"
                    onClick={() => setIsMenuOpen(false)}
                    className="rounded-xl px-4 py-3 transition hover:bg-purple-50 hover:text-[#7047D7]"
                  >
                    How it works
                  </a>

                  <a
                    href="#about"
                    onClick={() => setIsMenuOpen(false)}
                    className="rounded-xl px-4 py-3 transition hover:bg-purple-50 hover:text-[#7047D7]"
                  >
                    About
                  </a>

                  {status === "authenticated" ? (
                    <>
                      <a
                        href="/dashboard"
                        onClick={() => setIsMenuOpen(false)}
                        className="rounded-xl px-4 py-3 transition hover:bg-purple-50 hover:text-[#7047D7]"
                      >
                        Dashboard
                      </a>

                      <button
                        type="button"
                        onClick={() => {
                          setIsMenuOpen(false);
                          signOut({ redirectTo: "/" });
                        }}
                        className="rounded-xl px-4 py-3 text-left transition hover:bg-purple-50 hover:text-[#7047D7]"
                      >
                        Logout
                      </button>
                    </>
                  ) : status === "unauthenticated" ? (
                    <a
                      href="/account/login"
                      onClick={() => setIsMenuOpen(false)}
                      className="rounded-xl px-4 py-3 transition hover:bg-purple-50 hover:text-[#7047D7]"
                    >
                      Log in
                    </a>
                  ) : null}

                </div>
              </div>
            )}
          </div>

          {/* Right Side Buttons */}
          <div className="flex items-center gap-2 sm:gap-3">

            {status === "loading" ? null : status === "authenticated" ? (
              <>
                <a
                  href="/dashboard"
                  className="flex items-center gap-2 rounded-xl bg-[#7047D7] px-3 py-2.5 text-sm font-semibold text-white shadow-lg shadow-purple-200 transition hover:bg-[#5D37C0] sm:px-4"
                >
                  Dashboard <ArrowRight size={16} />
                </a>

                <button
                  type="button"
                  onClick={() => signOut({ redirectTo: "/" })}
                  className="hidden rounded-xl px-4 py-2.5 text-sm font-semibold text-[#51349E] transition hover:bg-[#F3EFFD] sm:block"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <a
                  href="/account/login"
                  className="hidden rounded-xl px-4 py-2.5 text-sm font-semibold text-[#51349E] transition hover:bg-[#F3EFFD] sm:block"
                >
                  Log in
                </a>

                <a
                  href="/account/signup"
                  className="flex items-center gap-2 rounded-xl bg-[#7047D7] px-3 py-2.5 text-sm font-semibold text-white shadow-lg shadow-purple-200 transition hover:bg-[#5D37C0] sm:px-4"
                >
                  Get Started <ArrowRight size={16} />
                </a>
              </>
            )}

          </div>

        </nav>
      </header>



      {/* Hero Section */}
      <section className="relative px-6 pb-20 pt-20 lg:px-8 lg:pb-28 lg:pt-28">
        <div className="pointer-events-none absolute -left-40 top-10 h-80 w-80 rounded-full bg-purple-200/40 blur-[100px]" />
        <div className="pointer-events-none absolute -right-32 top-40 h-80 w-80 rounded-full bg-indigo-200/40 blur-[100px]" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-16 lg:grid-cols-2">
          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-purple-100 bg-white px-4 py-2 text-sm font-medium text-[#7047D7] shadow-sm">
              <Sparkles size={16} />
              Your AI-powered finance companion
            </div>

            <h1 className="max-w-2xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Take Control of Your Money with{" "}
              <span className="text-[#7047D7]">AI Intelligence.</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-[#777386] sm:text-lg">
              Track expenses, manage your budget, understand inflation and
              discover smarter ways to save — all in one place.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <a
                href="/account/signup"
                className="flex items-center gap-2 rounded-xl bg-[#7047D7] px-6 py-3.5 font-semibold text-white shadow-xl shadow-purple-200 transition hover:-translate-y-0.5 hover:bg-[#5D37C0]"
              >
                Start Managing Money <ArrowRight size={18} />
              </a>
              <a
                href="#features"
                className="rounded-xl border border-[#E5DFF0] bg-white px-6 py-3.5 font-semibold text-[#51349E] transition hover:bg-purple-50"
              >
                Explore Features
              </a>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-5 text-sm text-[#777386]">
              <span className="flex items-center gap-2">
                <ShieldCheck size={18} className="text-[#42A88B]" />
                Secure tracking
              </span>
              <span className="flex items-center gap-2">
                <Sparkles size={18} className="text-[#7047D7]" />
                AI-powered insights
              </span>
            </div>
          </div>

          {/* Dashboard Preview */}
          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -inset-5 rounded-[2rem] bg-purple-200/40 blur-2xl" />

            <div className="relative rounded-3xl border border-[#E9E5F0] bg-white p-5 shadow-2xl shadow-purple-100 sm:p-7">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-[#777386]">
                    Total Balance
                  </p>
                  <h2 className="mt-2 text-3xl font-bold">₹48,500</h2>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-50 text-[#7047D7]">
                  <Wallet size={24} />
                </div>
              </div>

              <div className="mt-6 flex items-center gap-2 rounded-xl bg-[#F0FAF6] px-4 py-3 text-sm text-[#299575]">
                <TrendingUp size={18} />
                <span className="font-semibold">12.8%</span>
                <span className="text-[#638F80]">
                  Better savings this month
                </span>
              </div>

              <div className="mt-7">
                <div className="flex items-center justify-between">
                  <p className="font-semibold">Monthly Budget</p>
                  <span className="text-sm text-[#777386]">December</span>
                </div>

                <div className="mt-4 flex items-end justify-between">
                  <div>
                    <h3 className="text-2xl font-bold">₹18,500</h3>
                    <p className="mt-1 text-xs text-[#777386]">Spent so far</p>
                  </div>
                  <p className="text-sm font-semibold text-[#7047D7]">
                    ₹30,000 budget
                  </p>
                </div>

                <div className="mt-4 h-3 overflow-hidden rounded-full bg-[#F0EEF5]">
                  <div className="h-full w-[62%] rounded-full bg-[#7047D7]" />
                </div>
                <p className="mt-2 text-xs text-[#777386]">
                  62% of your monthly budget used
                </p>
              </div>

              <div className="mt-8 grid grid-cols-2 gap-4">
                <div className="rounded-2xl bg-[#F8F7FC] p-4">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-100 text-[#7047D7]">
                    <CircleDollarSign size={19} />
                  </div>
                  <p className="mt-3 text-xs text-[#777386]">Total Savings</p>
                  <h3 className="mt-1 text-xl font-bold">₹12,400</h3>
                </div>

                <div className="rounded-2xl bg-[#F8F7FC] p-4">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-green-100 text-[#299575]">
                    <ChartNoAxesCombined size={19} />
                  </div>
                  <p className="mt-3 text-xs text-[#777386]">Monthly Growth</p>
                  <h3 className="mt-1 text-xl font-bold">+8.4%</h3>
                </div>
              </div>

              <div className="mt-5 flex items-center gap-3 rounded-2xl border border-purple-100 bg-purple-50/70 p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#7047D7]">
                  <Sparkles size={20} />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#51349E]">
                    AI Smart Insight
                  </p>
                  <p className="mt-1 text-xs leading-5 text-[#777386]">
                    You could save more by reviewing your food expenses.
                  </p>
                </div>
                <ArrowUpRight size={18} className="ml-auto shrink-0 text-[#7047D7]" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="bg-white px-6 py-20 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-sm font-bold uppercase tracking-widest text-[#7047D7]">
              Powerful Features
            </span>
            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              Everything you need to manage your money
            </h2>
            <p className="mt-4 leading-7 text-[#777386]">
              Smart tools that make personal finance simpler, clearer and
              more effective.
            </p>
          </div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-[#E9E5F0] bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-purple-200 hover:shadow-xl hover:shadow-purple-100/60"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F0EBFC] text-[#7047D7]">
                    <Icon size={23} />
                  </div>
                  <h3 className="mt-5 text-lg font-bold">{feature.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-[#777386]">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="px-6 py-20 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <span className="text-sm font-bold uppercase tracking-widest text-[#7047D7]">
                Simple Process
              </span>
              <h2 className="mt-4 text-3xl font-bold leading-tight sm:text-4xl">
                Your financial journey, made smarter.
              </h2>
              <p className="mt-5 leading-8 text-[#777386]">
                SpendWise AI helps you build better financial habits with
                simple tracking, meaningful insights and intelligent
                recommendations.
              </p>
            </div>

            <div className="space-y-5">
              <div className="flex gap-4 rounded-2xl border border-[#E9E5F0] bg-white p-5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-purple-100 font-bold text-[#7047D7]">
                  01
                </div>
                <div>
                  <h3 className="font-bold">Track your expenses</h3>
                  <p className="mt-2 text-sm leading-6 text-[#777386]">
                    Add your daily spending and organize it by category.
                  </p>
                </div>
              </div>

              <div className="flex gap-4 rounded-2xl border border-[#E9E5F0] bg-white p-5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-purple-100 font-bold text-[#7047D7]">
                  02
                </div>
                <div>
                  <h3 className="font-bold">Understand your finances</h3>
                  <p className="mt-2 text-sm leading-6 text-[#777386]">
                    Analyze your budget, spending patterns and inflation impact.
                  </p>
                </div>
              </div>

              <div className="flex gap-4 rounded-2xl border border-[#E9E5F0] bg-white p-5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-purple-100 font-bold text-[#7047D7]">
                  03
                </div>
                <div>
                  <h3 className="font-bold">Save smarter with AI</h3>
                  <p className="mt-2 text-sm leading-6 text-[#777386]">
                    Get personalized insights to make better money decisions.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section id="get-started" className="px-6 pb-20 lg:px-8">
        <div
          id="about"
          className="mx-auto max-w-7xl overflow-hidden rounded-3xl bg-[#7047D7] px-7 py-14 text-center text-white sm:px-12"
        >
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15">
            <Target size={28} />
          </div>
          <h2 className="mx-auto mt-6 max-w-2xl text-3xl font-bold sm:text-4xl">
            Ready to make your money work smarter?
          </h2>
          <p className="mx-auto mt-4 max-w-xl leading-7 text-purple-100">
            Start building healthier financial habits with SpendWise AI.
            Your smarter financial future starts here.
          </p>
          <a
            href="/account/signup"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 font-semibold text-[#7047D7] transition hover:bg-purple-50"
          >
            Create Free Account <ArrowRight size={18} />
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#E9E5F0] bg-white px-6 py-7 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-2 font-bold">
            <Wallet size={20} className="text-[#7047D7]" />
            SpendWise <span className="text-[#7047D7]">AI</span>
          </div>
          <p className="text-center text-sm text-[#777386]">
            © 2026 SpendWise AI. Smart money decisions start here.
          </p>
        </div>
      </footer>
    </main>
  );
}
