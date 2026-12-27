import { useState, type ReactNode } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  BookOpen,
  CalendarDays,
  Code2,
  Cpu,
  Database,
  LayoutDashboard,
  Menu,
  MessageSquareCode,
  Network,
  PlayCircle,
  Search,
  ShieldCheck,
  Sun,
  Moon,
  X,
} from "lucide-react";
import { ALL_CURRICULUM_TOPICS } from "../../data/curriculumData";

interface AppShellProps {
  children: ReactNode;
}

const NAVIGATION_ITEMS = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/learn", label: "Curriculum", icon: BookOpen },
  { to: "/visualizations", label: "Visual Engine", icon: PlayCircle },
  { to: "/system-design", label: "System Design", icon: Network },
  { to: "/databases", label: "Database Studio", icon: Database },
  { to: "/security", label: "Security Lab", icon: ShieldCheck },
  { to: "/interview", label: "Interview Sim", icon: MessageSquareCode },
  { to: "/explain", label: "Explain It Yourself", icon: Cpu },
  { to: "/roadmap", label: "30-Day Roadmap", icon: CalendarDays },
  { to: "/code-explorer", label: "How This App Works", icon: Code2 },
];

/**
 * Main Application Shell (Sidebar + Top Search Bar + Responsive Drawer).
 */
export function AppShell({ children }: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isDark, setIsDark] = useState(true);
  const navigate = useNavigate();

  const matchingTopics =
    searchQuery.trim().length > 1
      ? ALL_CURRICULUM_TOPICS.filter((topic) => {
          const query = searchQuery.toLowerCase();
          return (
            topic.title.toLowerCase().includes(query) ||
            topic.category.toLowerCase().includes(query) ||
            topic.whatIsIt.toLowerCase().includes(query)
          );
        }).slice(0, 6)
      : [];

  function toggleTheme() {
    const htmlElement = document.documentElement;
    if (isDark) {
      htmlElement.classList.remove("dark");
      setIsDark(false);
    } else {
      htmlElement.classList.add("dark");
      setIsDark(true);
    }
  }

  return (
    <div
      className={`min-h-screen flex ${
        isDark ? "bg-zinc-950 text-zinc-100" : "bg-slate-50 text-slate-900"
      }`}
    >
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r ${
          isDark
            ? "border-zinc-800/80 bg-zinc-950"
            : "border-slate-200 bg-white"
        }`}
      >
        <div className="px-5 py-5 border-b border-zinc-800/70">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400 font-bold text-sm">
              EM
            </div>
            <div>
              <div className="text-sm font-semibold tracking-tight">
                Engineering Mastery
              </div>
              <div className="text-[11px] text-zinc-400">
                1-Month Interview Lab
              </div>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAVIGATION_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-indigo-500/15 text-indigo-400 border border-indigo-500/25"
                      : isDark
                      ? "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-zinc-800/70 text-[11px] text-zinc-500">
          Understand. See. Write. Explain.
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-64 max-w-full bg-zinc-950 border-r border-zinc-800 p-4 flex flex-col z-10">
            <div className="flex items-center justify-between mb-4">
              <span className="font-semibold text-sm">Engineering Mastery</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1 text-zinc-400 hover:text-zinc-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="space-y-1">
              {NAVIGATION_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === "/"}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium ${
                        isActive
                          ? "bg-indigo-500/15 text-indigo-400"
                          : "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900"
                      }`
                    }
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header
          className={`sticky top-0 z-30 border-b backdrop-blur-md px-4 sm:px-6 py-3 flex items-center justify-between gap-4 ${
            isDark
              ? "border-zinc-800/80 bg-zinc-950/85"
              : "border-slate-200 bg-white/85"
          }`}
        >
          <div className="flex items-center gap-3 flex-1 max-w-xl relative">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-zinc-800 text-zinc-300"
              aria-label="Open navigation menu"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="relative flex-1">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search any technology (Redis, Java, JWT, Docker, B-Tree...)"
                className={`w-full pl-9 pr-4 py-1.5 text-sm rounded-lg border focus:outline-none focus:ring-2 focus:ring-indigo-500/50 ${
                  isDark
                    ? "bg-zinc-900 border-zinc-800 text-zinc-100 placeholder:text-zinc-500"
                    : "bg-slate-100 border-slate-200 text-slate-900 placeholder:text-slate-400"
                }`}
              />
              {matchingTopics.length > 0 && (
                <div className="absolute left-0 right-0 mt-2 rounded-xl border border-zinc-800 bg-zinc-900 shadow-2xl overflow-hidden z-50">
                  {matchingTopics.map((topic) => (
                    <button
                      key={topic.id}
                      type="button"
                      onClick={() => {
                        setSearchQuery("");
                        navigate(`/learn/${topic.id}`);
                      }}
                      className="w-full text-left px-4 py-2.5 hover:bg-zinc-800 border-b border-zinc-800/60 last:border-b-0 flex items-center justify-between"
                    >
                      <div>
                        <div className="text-sm font-medium text-zinc-100">
                          {topic.title}
                        </div>
                        <div className="text-xs text-zinc-400">
                          {topic.category}
                        </div>
                      </div>
                      <span className="text-[11px] text-indigo-400">
                        Open Lesson →
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-lg border border-zinc-800 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900 transition-colors"
            title={isDark ? "Switch to Light Theme" : "Switch to Dark Theme"}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
