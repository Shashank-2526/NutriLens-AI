import { useEffect, useState } from 'react';
import { Calendar, RefreshCw } from 'lucide-react';
import api from '../services/api';

export default function MealPlannerPage() {
  const [plans, setPlans] = useState([]);
  const [durationDays, setDurationDays] = useState(1);
  const [loading, setLoading] = useState(false);

  const loadPlans = () => api.get('/meal-plans').then((r) => setPlans(r.data.plans || []));
  useEffect(() => {
    loadPlans();
  }, []);

  const generate = async () => {
    setLoading(true);
    try {
      await api.post('/meal-plans/generate', { durationDays });
      await loadPlans();
    } finally {
      setLoading(false);
    }
  };

  const activePlan = plans[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-bold">Personalized AI Meal Planner</h2>
        <div className="flex items-center gap-3">
          <select className="input-field w-auto" value={durationDays} onChange={(e) => setDurationDays(Number(e.target.value))}>
            <option value={1}>1-Day Plan</option>
            <option value={7}>7-Day Plan</option>
          </select>
          <button onClick={generate} disabled={loading} className="btn-primary inline-flex items-center gap-2">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Generate Plan
          </button>
        </div>
      </div>

      {activePlan ? (
        <div className="space-y-4">
          {activePlan.days?.map((day) => (
            <div key={day.dayNumber} className="card p-6 space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-bold flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-emerald-600" /> {day.dayLabel}
                </h3>
                <span className="text-sm text-stone-500">
                  Total: {day.dailyTotals?.calories} kcal • P {day.dailyTotals?.proteinG}g
                </span>
              </div>
              <div className="grid md:grid-cols-2 gap-3">
                {day.meals?.map((meal, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-stone-50 dark:bg-stone-800/60">
                    <p className="text-xs uppercase font-semibold text-emerald-600">{meal.mealType}</p>
                    <p className="font-semibold mt-0.5">{meal.name}</p>
                    <p className="text-xs text-stone-500 mt-1">
                      {meal.nutrition?.calories} kcal • P {meal.nutrition?.proteinG}g • C {meal.nutrition?.carbsG}g • F {meal.nutrition?.fatG}g
                    </p>
                    {meal.substitutions?.length > 0 && (
                      <p className="text-xs text-stone-400 mt-2">Sub: {meal.substitutions[0]}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card p-8 text-center text-stone-500">
          Click &ldquo;Generate Plan&rdquo; to create an allergy-safe meal plan tailored to your calorie and macro targets.
        </div>
      )}
    </div>
  );
}
