import { useEffect, useState } from 'react';
import { ExternalLink, Search } from 'lucide-react';
import api from '../services/api';

export default function HistoryPage() {
  const [weekly, setWeekly] = useState([]);
  const [query, setQuery] = useState('');
  const [products, setProducts] = useState([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    api.get('/food-logs/weekly').then((r) => setWeekly(r.data.days || []));
  }, []);

  const searchProducts = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearching(true);
    try {
      const { data } = await api.get(`/products/search?q=${encodeURIComponent(query)}`);
      setProducts(data.products || []);
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Nutrition History & Smart Product Recommendations</h2>

      <div className="card p-6">
        <h3 className="font-semibold mb-3">7-Day Nutrition Breakdown</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs uppercase text-stone-400 border-b border-stone-200 dark:border-stone-800">
              <tr>
                <th className="py-2 pr-4">Date</th>
                <th className="py-2 pr-4">Calories</th>
                <th className="py-2 pr-4">Protein</th>
                <th className="py-2 pr-4">Carbs</th>
                <th className="py-2 pr-4">Fat</th>
                <th className="py-2">Fiber</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
              {weekly.map((d) => (
                <tr key={d.date}>
                  <td className="py-2 pr-4 font-medium">{d.date}</td>
                  <td className="py-2 pr-4">{d.calories} kcal</td>
                  <td className="py-2 pr-4">{d.proteinG}g</td>
                  <td className="py-2 pr-4">{d.carbsG}g</td>
                  <td className="py-2 pr-4">{d.fatG}g</td>
                  <td className="py-2">{d.fiberG}g</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card p-6 space-y-4">
        <h3 className="font-semibold">Open Food Facts Product Comparison</h3>
        <form onSubmit={searchProducts} className="flex gap-3">
          <input
            className="input-field flex-1"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search packaged foods (e.g. rolled oats, Greek yogurt, dark chocolate)"
          />
          <button type="submit" disabled={searching} className="btn-primary inline-flex items-center gap-2">
            <Search className="w-4 h-4" /> {searching ? 'Searching...' : 'Compare'}
          </button>
        </form>

        <div className="grid md:grid-cols-2 gap-4">
          {products.map((p, idx) => (
            <div key={p.barcode || idx} className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 flex justify-between gap-3">
              <div>
                <p className="font-semibold text-sm">{p.name}</p>
                <p className="text-xs text-stone-500">{p.brand || 'Open Food Facts'}</p>
                <p className="text-xs mt-1">
                  Per 100g: {p.nutritionPer100g?.calories ?? '—'} kcal • Sugar {p.nutritionPer100g?.sugarG ?? '—'}g • Protein {p.nutritionPer100g?.proteinG ?? '—'}g
                </p>
                {p.url && (
                  <a href={p.url} target="_blank" rel="noreferrer" className="text-xs text-emerald-600 inline-flex items-center gap-1 mt-2 hover:underline">
                    View Product <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
              <div className="px-3 py-1.5 h-fit rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold text-sm">
                {p.score?.grade} ({p.score?.total})
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
