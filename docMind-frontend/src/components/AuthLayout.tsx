import type { ReactNode } from "react";
import { Logo } from "./Logo";

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-orange-500 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgb(42_33_27/0.13)_1px,transparent_1.2px)] [background-size:22px_22px]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-orange-600/40"
          aria-hidden="true"
        />

        <Logo onOrange className="relative text-ink" />

        <div className="relative max-w-lg">
          <h2 className="font-display text-5xl font-extrabold leading-[1.05] text-ink">
            Ask your PDFs. Check every answer.
          </h2>
          <p className="mt-4 max-w-md text-lg leading-relaxed text-ink/80">
            DocMind answers only from the pages you upload, and shows you the exact passage
            behind each answer.
          </p>

          <div className="relative mt-10" aria-hidden="true">
            <div className="-rotate-1 rounded-2xl bg-white p-6 shadow-[0_24px_48px_-20px_rgb(42_33_27/0.55)]">
              <p className="text-xs font-semibold text-ink-soft">heat-plan.pdf, page 2</p>
              <div className="mt-4 space-y-2.5">
                <div className="h-2 w-11/12 rounded-full bg-line" />
                <div className="h-2 w-full rounded-full bg-line" />
                <p className="pt-1 text-[15px] leading-7 text-ink">
                  <span className="marker marker-sweep">
                    Eastbank Community Hall has a listed maximum occupancy of 120.
                  </span>
                </p>
                <div className="h-2 w-10/12 rounded-full bg-line" />
              </div>
            </div>

            <div className="relative -mt-5 ml-10 rotate-1 rounded-2xl border border-orange-200 bg-cream p-4 shadow-[0_18px_36px_-18px_rgb(42_33_27/0.5)]">
              <p className="text-xs font-semibold text-ink-soft">You asked</p>
              <p className="text-sm font-semibold text-ink">How many people fit in Eastbank Hall?</p>
              <p className="mt-3 text-sm text-ink">
                Up to 120 visitors.
                <span className="ml-1 inline-flex min-w-5 items-center justify-center rounded-md bg-orange-500 px-1.5 text-xs font-bold text-ink">
                  1
                </span>
              </p>
            </div>
          </div>
        </div>

        <p className="relative text-sm text-ink/70">Built for students, researchers and anyone with a long PDF to get through.</p>
      </aside>

      <main className="flex items-center justify-center px-5 py-10">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          <h1 className="font-display text-3xl font-bold">{title}</h1>
          <p className="mt-1.5 text-sm text-ink-soft">{subtitle}</p>
          <div className="mt-7 rounded-2xl border border-line bg-white p-6 shadow-[0_20px_40px_-24px_rgb(194_65_12/0.35)]">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
