import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Flame, Mic, Plus, Utensils } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function DashboardPage() {
  const { profile } = useAuth();
  const [daily, setDaily] = useState({ totals: { calories: 0, proteinG: 0, carbsG: 0, fatG: 0, fiberG: 0 }, logs: [] });
  const [weekly, setWeekly] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/food-logs/daily'), api.get('/food-logs/weekly')])
      .then(([dRes, wRes]) => {
        setDaily(dRes.data);
        setWeekly(wRes.data.days || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const targets = profile?.dailyTargets || { calories: 2000, proteinG: 80, carbsG: 250, fatG: 65 };

  const progressBar = (label, current, target, unit, color) => {
    const pct = Math.min(100, Math.round(((current || 0) / Math.max(target || 1, 1)) * 100));
    return (
      <div className="card p-5">
        <div className="flex justify-between text-sm mb-2">
          <span className="font-medium">{label}</span>
          <span className="text-stone-500">
            {current || 0} / {target} {unit}
          </span>
        </div>
        <div className="w-full h-2.5 bg-stone-100 dark:bg-stone-800 rounded-full overflow-hidden">
          <div className={`h-full ${color} rounded-full transition-all`} style={{ width: `${pct}%` }} />
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Nutrition Dashboard</h2>
          <p className="text-sm text-stone-500">
            BMI: {profile?.bmi ?? '—'} ({profile?.bmiCategory ?? 'pending'}) • Goal: {profile?.fitnessGoal?.replace('_', ' ') || 'maintain'}
          </p>
        </div>
        <div className="flex gap-3">
          <Link to="/chat" className="btn-primary inline-flex items-center gap-2">
            <Mic className="w-4 h-4" /> Voice Assistant
          </Link>
          <Link to="/food-log" className="btn-secondary inline-flex items-center gap-2">
            <Plus className="w-4 h-4" /> Log Food
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {progressBar('Daily Calories', daily.totals?.calories, targets.calories, 'kcal', 'bg-emerald-600')}
        {progressBar('Protein', daily.totals?.proteinG, targets.proteinG, 'g', 'bg-blue-500')}
        {progressBar('Carbohydrates', daily.totals?.carbsG, targets.carbsG, 'g', 'bg-amber-500')}
        {progressBar('Total Fat', daily.totals?.fatG, targets.fatG, 'g', 'bg-rose-500')}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card p-6 lg:col-span-2">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <Flame className="w-4 h-4 text-emerald-600" /> Weekly Calorie Trend
          </h3>
          {loading ? (
            <p className="text-sm text-stone-500">Loading chart...</p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weekly}>
                  <XAxis dataKey="date" tickFormatter={(d) => d.slice(5)} fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="calories" fill="#059669" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="card p-6">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <Utensils className="w-4 h-4 text-emerald-600" /> Today&apos;s Meals
          </h3>
          {daily.logs?.length ? (
            <div className="space-y-3">
              {daily.logs.map((log) => (
                <div key={log._id} className="p-3 rounded-xl bg-stone-50 dark:bg-stone-800/60 text-sm">
                  <div className="flex justify-between font-medium capitalize">
                    <span>{log.mealType}</span>
                    <span>{log.totals?.calories || 0} kcal</span>
                  </div>
                  <p className="text-xs text-stone-500 mt-1">
                    {log.items.map((i) => `${i.name} (${i.weightG}g)`).join(', ')}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-stone-500">No meals logged today yet. Try saying &ldquo;I ate two idlis and one bowl of sambar&rdquo; in Voice Chat!</p>
          )}
        </div>
      </div>
    </div>
  );
}
