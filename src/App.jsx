import { useEffect } from "react";
import logo from "./assets/logo.png";
import { Outlet, Link } from "react-router-dom";
import { Coffee } from "@phosphor-icons/react";
import { apiFetch } from "@/lib/api";
import "./globals.css";

function App() {
  useEffect(() => {
    // Prevent accidental browser navigation when a file is dropped outside active dropzones
    const preventDefaults = (e) => {
      e.preventDefault();
    };
    window.addEventListener("dragover", preventDefaults);
    window.addEventListener("drop", preventDefaults);

    // Keep Render backend awake every 10 minutes while app tab is open
    const keepAliveId = setInterval(() => {
      apiFetch("/health").catch(() => {});
    }, 10 * 60 * 1000);

    return () => {
      window.removeEventListener("dragover", preventDefaults);
      window.removeEventListener("drop", preventDefaults);
      clearInterval(keepAliveId);
    };
  }, []);

  return (
    <div className="relative min-h-screen flex flex-col">
      <header className="sticky top-0 z-20 border-b border-white/10 backdrop-blur supports-[backdrop-filter]:bg-black">
        <div className="container-narrow h-14 md:h-16 flex items-center justify-between">
          <Link to="/" className="text-xl md:text-2xl font-bold tracking-tight flex items-center">
            <div>
              <img src={logo} className="inline w-max h-8 mr-2 mb-1" alt="ScanX Logo" />
            </div>
            <h1 className="sm:mt-2 md:mt-0">ScanX</h1>
          </Link>

          <a
            href="https://www.buymeacoffee.com/rajank18"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Buy me a coffee"
            className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-xl border border-white/15 hover:border-emerald-500/50 hover:shadow-emerald-500/20 shadow-lg text-white font-semibold text-xs sm:text-sm transition-all duration-300 hover:-translate-y-0.5 active:scale-95"
            style={{ backgroundColor: "#000000" }}
          >
            <Coffee size={18} weight="duotone" className="text-emerald-400 shrink-0" />
            <span>Buy me a coffee</span>
          </a>
        </div>
      </header>

      <main className="flex-1">
        <div className="container-narrow py-8 md:py-12">
          <Outlet />
        </div>
      </main>

      <footer className="border-t border-white/10 text-center text-xs text-white/50 py-4 z-1000">
        <div className="container-narrow font-extrabold">Made By <a href="https://github.com/rajank18">RAJAN❤︎</a></div>
      </footer>
    </div>
  );
}

export default App;
