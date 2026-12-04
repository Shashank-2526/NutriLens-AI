import { NavLink, Outlet } from 'react-router-dom';
import {
  Activity,
  Bot,
  Calendar,
  FileSpreadsheet,
  History,
  LogOut,
  Moon,
  ScanBarcode,
  Settings,
  Sun,
  Utensils,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: Activity },
  { to: '/chat', label: 'AI Voice Chat', icon: Bot },
  { to: '/food-log', label: 'Food Log', icon: Utensils },
  { to: '/label-scanner', label: 'Label Scanner', icon: ScanBarcode },
  { to: '/meal-planner', label: 'Meal Planner', icon: Calendar },
  { to: '/lab-reports', label: 'Lab Analyzer', icon: FileSpreadsheet },
  { to: '/history', label: 'History & Products', icon: History },
  { to: '/settings', label: 'Profile & Settings', icon: Settings },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const { dark, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-stone-50 dark:bg-stone-950">
      <aside className="w-full md:w-64 bg-white dark:bg-stone-900 border-b md:border-b-0 md:border-r border-stone-200 dark:border-stone-800 p-4 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-6 px-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold">
                NV
              </div>
              <div>
                <h1 className="font-bold text-lg leading-none">NutriVoice</h1>
                <p className="text-xs text-stone-500 dark:text-stone-400">AI Dietitian</p>
              </div>
            </div>
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800"
              title="Toggle theme"
            >
              {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>

          <nav className="grid grid-cols-2 md:grid-cols-1 gap-1.5">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                      : 'text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="mt-6 pt-4 border-t border-stone-200 dark:border-stone-800 flex items-center justify-between px-2">
          <div className="min-w-0">
            <p className="text-sm font-medium truncate">{user?.name}</p>
            <p className="text-xs text-stone-500 truncate">{user?.email}</p>
          </div>
          <button
            onClick={logout}
            className="p-2 rounded-xl text-stone-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
            title="Sign out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
        <div className="max-w-6xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
