"use client";

export default function Header({
  activeSection,
  setActiveSection,
  setShowSheet,
}) {
  return (
    <header className="bg-bgDark sticky top-0 z-40 shadow-2xl">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-white/5 rounded-xl px-3 py-2 border border-white/10">
              <span className="text-xl">🏏</span>
              <div>
                <div className="text-white font-black text-sm leading-none tracking-tight">
                  CricketSpire
                </div>
                <div className="text-white/30 text-[9px] font-semibold tracking-wider uppercase leading-none">
                  by SolutionSpire
                </div>
              </div>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-1 bg-white/5 rounded-full px-1.5 py-1.5 border border-white/10">
            {[
              { label: "Squad Builder", section: "squad" },
              { label: "Departments", section: "dept" },
              { label: "Team Sheet", section: null },
            ].map(({ label, section }) => (
              <button
                key={label}
                onClick={() => {
                  if (section === null) setShowSheet?.(true);
                  else setActiveSection?.(section);
                }}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                  activeSection === section && section !== null
                    ? "bg-primary text-white shadow-lg shadow-primary/30"
                    : "text-white/40 hover:text-white"
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          <a
            href="https://solutionspire.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 bg-white/5 rounded-xl px-3 py-2 border border-white/10 hover:bg-white/10 transition-all group"
          >
            <div className="w-6 h-6 bg-primary rounded-lg flex items-center justify-center shadow-sm">
              <span className="text-white text-[10px] font-black">SS</span>
            </div>
            <div className="hidden sm:block">
              <div className="text-white text-xs font-bold leading-none group-hover:text-primary transition-colors">
                SolutionSpire
              </div>
              <div className="text-white/30 text-[9px] font-semibold">
                solutionspire.com
              </div>
            </div>
          </a>
        </div>
      </div>
    </header>
  );
}
