import { useEffect, useState } from 'react';
import { FileUp, ShieldAlert } from 'lucide-react';
import api from '../services/api';

export default function LabReportsPage() {
  const [title, setTitle] = useState('Complete Blood & Metabolic Panel');
  const [file, setFile] = useState(null);
  const [rawText, setRawText] = useState('');
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadReports = () => api.get('/lab-reports').then((r) => setReports(r.data.reports || []));
  useEffect(() => {
    loadReports();
  }, []);

  const uploadReport = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('title', title);
      if (file) formData.append('report', file);
      if (rawText) formData.append('rawText', rawText);
      await api.post('/lab-reports/upload', formData);
      setFile(null);
      setRawText('');
      await loadReports();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Laboratory Report Analyzer</h2>

      <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-200 flex items-center gap-2.5">
        <ShieldAlert className="w-4 h-4 shrink-0" />
        <span>Educational interpretation only. NutriVoice does not diagnose conditions or prescribe treatments. Always review results with a qualified clinician.</span>
      </div>

      <form onSubmit={uploadReport} className="card p-6 space-y-4">
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Report Title</label>
            <input className="input-field" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Upload PDF or Image</label>
            <input type="file" accept="application/pdf,image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} className="input-field" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Or Paste Lab Values</label>
          <textarea
            rows={3}
            className="input-field"
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder="Hemoglobin: 11.4 g/dL&#10;Fasting Glucose: 105 mg/dL&#10;Vitamin D: 18 ng/mL"
          />
        </div>
        <button type="submit" disabled={loading} className="btn-primary inline-flex items-center gap-2">
          <FileUp className="w-4 h-4" /> {loading ? 'Extracting Biomarkers...' : 'Analyze Lab Report'}
        </button>
      </form>

      {reports.map((rep) => (
        <div key={rep._id} className="card p-6 space-y-4">
          <div>
            <h3 className="font-bold text-lg">{rep.title}</h3>
            <p className="text-sm text-stone-500">{rep.aiEducationalSummary}</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase text-stone-400 border-b border-stone-200 dark:border-stone-800">
                <tr>
                  <th className="py-2 pr-4">Parameter</th>
                  <th className="py-2 pr-4">Value</th>
                  <th className="py-2 pr-4">Flag</th>
                  <th className="py-2">Nutritional Relevance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                {rep.parameters?.map((p, idx) => (
                  <tr key={idx}>
                    <td className="py-2.5 pr-4 font-medium">{p.name}</td>
                    <td className="py-2.5 pr-4">{p.value ?? '—'} {p.unit}</td>
                    <td className="py-2.5 pr-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                          p.flag === 'normal'
                            ? 'bg-emerald-100 text-emerald-700'
                            : p.flag === 'unknown'
                            ? 'bg-stone-100 text-stone-600'
                            : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {p.flag}
                      </span>
                    </td>
                    <td className="py-2.5 text-xs text-stone-600 dark:text-stone-400">{p.nutritionalRelevance}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
}
