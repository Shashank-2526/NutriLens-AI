import { useEffect, useState } from 'react';
import { AlertTriangle, Upload } from 'lucide-react';
import api from '../services/api';

export default function LabelScannerPage() {
  const [productName, setProductName] = useState('');
  const [file, setFile] = useState(null);
  const [rawText, setRawText] = useState('');
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadHistory = () => api.get('/labels').then((r) => setHistory(r.data.analyses || []));
  useEffect(() => {
    loadHistory();
  }, []);

  const analyze = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const formData = new FormData();
      if (productName) formData.append('productName', productName);
      if (file) formData.append('image', file);
      if (rawText) formData.append('rawText', rawText);
      const { data } = await api.post('/labels/analyze', formData);
      setResult(data.analysis);
      loadHistory();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">AI Packaged Food Label Analyzer</h2>

      <form onSubmit={analyze} className="card p-6 space-y-4">
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Product Name</label>
            <input className="input-field" value={productName} onChange={(e) => setProductName(e.target.value)} placeholder="e.g. Protein Granola Bar" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Upload Label Image (PNG/JPG)</label>
            <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} className="input-field" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Or Paste Label Text</label>
          <textarea
            rows={3}
            className="input-field"
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder="Energy: 410 kcal, Protein: 12g, Sugars: 14g, Sodium: 320mg, Ingredients: Oats, Sugar, Palm Oil..."
          />
        </div>
        <button type="submit" disabled={loading} className="btn-primary inline-flex items-center gap-2">
          <Upload className="w-4 h-4" /> {loading ? 'Analyzing OCR...' : 'Analyze Nutrition Label'}
        </button>
      </form>

      {result && (
        <div className="card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-lg">{result.productName}</h3>
              <p className="text-sm text-stone-500">{result.aiExplanation}</p>
            </div>
            <div className="px-4 py-2 rounded-2xl bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold text-xl">
              {result.score?.grade} ({result.score?.total}/100)
            </div>
          </div>

          {result.uncertainFields?.length > 0 && (
            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>Uncertain / missing OCR fields (never invented): {result.uncertainFields.join(', ')}</span>
            </div>
          )}

          {result.allergensDetected?.length > 0 && (
            <p className="text-sm text-rose-600 font-medium">Allergens detected: {result.allergensDetected.join(', ')}</p>
          )}
        </div>
      )}

      {history.length > 0 && (
        <div className="card p-6">
          <h3 className="font-semibold mb-3">Recent Scans</h3>
          <div className="space-y-2">
            {history.map((h) => (
              <div key={h._id} className="flex justify-between text-sm p-3 rounded-xl bg-stone-50 dark:bg-stone-800/50">
                <span>{h.productName}</span>
                <span className="font-semibold">Grade {h.score?.grade} ({h.score?.total}/100)</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
