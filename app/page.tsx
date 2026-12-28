import { BadgeGenerator } from "./components/BadgeGenerator";
import { ThemeToggle } from "./components/ThemeToggle";

export default function Home() {
  return (
    <main className="min-h-screen px-4 py-8 md:py-12 max-w-6xl mx-auto">
      <header className="mb-8 flex flex-col items-center justify-between gap-4 md:flex-row md:items-start">
        <div className="flex flex-col items-center gap-3 md:flex-row md:items-center text-center md:text-left">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/icon.svg"
            alt="Visits Counter logo"
            width={40}
            height={40}
            className="w-10 h-10 shrink-0 rounded-xl"
          />
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Visits Counter Badge Generator</h1>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-0.5">
              Create clean, live SVG badges for READMEs and websites with total, unique, daily, or active visitor counts.
            </p>
          </div>
        </div>
        <ThemeToggle />
      </header>

      <BadgeGenerator />
    </main>
  );
}
