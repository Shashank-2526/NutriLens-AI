import { useEffect, useState } from 'react';
import { Plus, Search, Trash2 } from 'lucide-react';
import api from '../services/api';

export default function FoodLogPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [daily, setDaily] = useState({ totals: {}, logs: [] });
  const [mealType, setMealType] = useState('lunch');
  const [weightG, setWeightG] = useState(100);

  const loadDaily = () => api.get('/food-logs/daily').then((r) => setDaily(r.data));

  useEffect(() => {
    api.get('/foods/search?q=').then((r) => setResults(r.data.foods || []));
    loadDaily();
  }, []);

  const search = async (e) => {
    e.preventDefault();
    const { data } = await api.get(`/foods/search?q=${encodeURIComponent(query)}`);
    setResults(data.foods || []);
  };

  const logFood = async (food) => {
    await api.post('/food-logs', {
      mealType,
      inputMethod: 'search',
      items: [
        {
          foodItemId: food._id,
          name: food.name,
          quantity: 1,
          unit: food.servingDescription || `${weightG}g`,
          weightG: Number(weightG || food.servingWeightG || 100),
        },
      ],
    });
    loadDaily();
  };

  const deleteLog = async (id) => {
    await api.delete(`/food-logs/${id}`);
    loadDaily();
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Food Logging & Nutrition Search</h2>

      <div className="card p-6 space-y-4">
        <form onSubmit={search} className="flex flex-wrap gap-3">
          <input
            className="input-field flex-1 min-w-[200px]"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search verified foods (idli, sambar, oats, paneer, egg...)"
          />
          <select className="input-field w-auto" value={mealType} onChange={(e) => setMealType(e.target.value)}>
            <option value="breakfast">Breakfast</option>
            <option value="lunch">Lunch</option>
            <option value="dinner">Dinner</option>
            <option value="snack">Snack</option>
          </select>
          <input
            type="number"
            className="input-field w-28"
            value={weightG}
            onChange={(e) => setWeightG(e.target.value)}
            min={1}
            title="Weight in grams"
          />
          <button type="submit" className="btn-primary inline-flex items-center gap-2">
            <Search className="w-4 h-4" /> Search
          </button>
        </form>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {results.map((f) => (
            <div key={f._id} className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 flex flex-col justify-between gap-3">
              <div>
                <p className="font-semibold text-sm">{f.name}</p>
                <p className="text-xs text-stone-500">
                  Per 100g: {f.nutrientsPer100g?.calories} kcal • P {f.nutrientsPer100g?.proteinG}g • C {f.nutrientsPer100g?.carbsG}g • F {f.nutrientsPer100g?.fatG}g
                </p>
                <p className="text-[11px] text-emerald-600 mt-1">{f.source?.name}</p>
              </div>
              <button onClick={() => logFood(f)} className="btn-secondary text-xs inline-flex items-center justify-center gap-1">
                <Plus className="w-3.5 h-3.5" /> Add ({weightG}g)
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="card p-6">
        <h3 className="font-semibold mb-3">Today&apos;s Logged Entries ({daily.totals?.calories || 0} kcal)</h3>
        <div className="space-y-2.5">
          {daily.logs?.map((log) => (
            <div key={log._id} className="flex items-center justify-between p-3 rounded-xl bg-stone-50 dark:bg-stone-800/60">
              <div>
                <p className="font-medium text-sm capitalize">{log.mealType} — {log.items.map((i) => i.name).join(', ')}</p>
                <p className="text-xs text-stone-500">
                  {log.totals?.calories} kcal • Protein {log.totals?.proteinG}g • Carbs {log.totals?.carbsG}g • Fat {log.totals?.fatG}g
                </p>
              </div>
              <button onClick={() => deleteLog(log._id)} className="p-2 text-stone-400 hover:text-red-500">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
          {!daily.logs?.length && <p className="text-sm text-stone-500">No meals logged today.</p>}
        </div>
      </div>
    </div>
  );
}
