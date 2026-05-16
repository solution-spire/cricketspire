export default function Footer() {
  return (
    <footer className="bg-bgDark mt-12 border-t border-white/5">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🏏</span>
            <div>
              <div className="text-white font-black">CricketSpire</div>
              <div className="text-white/30 text-xs">
                Gully Cricket Team Maker
              </div>
            </div>
          </div>
          <div className="text-white/20 text-xs text-center">
            A product by{" "}
            <a
              href="https://solutionspire.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:text-primary/80 font-bold transition-colors"
            >
              SolutionSpire
            </a>{" "}
            · Building digital solutions that inspire
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-2">
              <div className="w-5 h-5 bg-primary rounded-md flex items-center justify-center">
                <span className="text-white text-[9px] font-black">SS</span>
              </div>
              <a
                href="https://solutionspire.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white/50 text-xs font-bold hover:text-white transition-colors"
              >
                solutionspire.com
              </a>
            </div>
          </div>
        </div>
        <div className="mt-6 pt-6 border-t border-white/5 flex flex-wrap items-center justify-center gap-4 text-[10px] text-white/20 font-bold uppercase tracking-wider">
          {[
            "Squad Builder",
            "Team Departments",
            "Player Rating System",
            "Team Sheet Generator",
          ].map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
        <p className="text-center text-white/10 text-[10px] mt-4">
          © 2025 SolutionSpire · CricketSpire · All rights reserved
        </p>
      </div>
    </footer>
  );
}
