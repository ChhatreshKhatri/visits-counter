import { BadgeGenerator } from "./components/BadgeGenerator";
import { ThemeToggle } from "./components/ThemeToggle";

export default function Home() {
  return (
    <main className="min-h-screen px-4 py-8 md:py-12 max-w-6xl mx-auto">
      <header className="mb-8 flex flex-col items-center justify-between gap-4 md:flex-row md:items-start">
        <div className="text-center md:text-left">
          <h1 className="text-3xl font-bold tracking-tight">Visits Counter Badge Generator</h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
            Create clean, live SVG badges for READMEs and websites with total, unique, daily, or active visitor counts.
          </p>
        </div>
        <ThemeToggle />
      </header>

      <BadgeGenerator />
    </main>
  );
}
