import { useEffect, useState } from 'react';
import { Save, Trash2 } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function SettingsPage() {
  const { user, profile, refreshProfile } = useAuth();
  const [weightKg, setWeightKg] = useState(profile?.weightKg || 68);
  const [heightCm, setHeightCm] = useState(profile?.heightCm || 170);
  const [fitnessGoal, setFitnessGoal] = useState(profile?.fitnessGoal || 'maintain');
  const [preferredLanguage, setPreferredLanguage] = useState(user?.preferredLanguage || 'en');
  const [memories, setMemories] = useState([]);
  const [newKey, setNewKey] = useState('');
  const [newValue, setNewValue] = useState('');
  const [savedMsg, setSavedMsg] = useState('');

  const loadMemories = () => api.get('/users/memory').then((r) => setMemories(r.data.memories || []));

  useEffect(() => {
    loadMemories();
  }, []);

  const saveProfile = async (e) => {
    e.preventDefault();
    await api.put('/users/profile', {
      weightKg: Number(weightKg),
      heightCm: Number(heightCm),
      fitnessGoal,
      preferredLanguage,
    });
    await refreshProfile();
    setSavedMsg('Profile and targets updated!');
    setTimeout(() => setSavedMsg(''), 3000);
  };

  const addMemory = async (e) => {
    e.preventDefault();
    if (!newKey || !newValue) return;
    await api.post('/users/memory', { category: 'preference', key: newKey, value: newValue });
    setNewKey('');
    setNewValue('');
    loadMemories();
  };

  const deleteMemory = async (id) => {
    await api.delete(`/users/memory/${id}`);
    loadMemories();
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">User Profile, Goals & AI Memory</h2>

      <form onSubmit={saveProfile} className="card p-6 space-y-4">
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Weight (kg)</label>
            <input type="number" className="input-field" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Height (cm)</label>
            <input type="number" className="input-field" value={heightCm} onChange={(e) => setHeightCm(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Fitness Goal</label>
            <select className="input-field" value={fitnessGoal} onChange={(e) => setFitnessGoal(e.target.value)}>
              <option value="lose_weight">Lose Weight</option>
              <option value="maintain">Maintain</option>
              <option value="gain_muscle">Gain Muscle</option>
              <option value="improve_metabolic_health">Improve Metabolic Health</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Preferred Language</label>
            <select className="input-field" value={preferredLanguage} onChange={(e) => setPreferredLanguage(e.target.value)}>
              <option value="en">English</option>
              <option value="hi">Hindi (हिंदी)</option>
              <option value="kn">Kannada (ಕನ್ನಡ)</option>
            </select>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button type="submit" className="btn-primary inline-flex items-center gap-2">
            <Save className="w-4 h-4" /> Save Settings
          </button>
          {savedMsg && <span className="text-sm text-emerald-600">{savedMsg}</span>}
        </div>
      </form>

      <div className="card p-6 space-y-4">
        <h3 className="font-semibold">Stored AI Memory & Preferences</h3>
        <form onSubmit={addMemory} className="flex flex-wrap gap-3">
          <input className="input-field flex-1" value={newKey} onChange={(e) => setNewKey(e.target.value)} placeholder="Preference key (e.g. breakfast_style)" />
          <input className="input-field flex-1" value={newValue} onChange={(e) => setNewValue(e.target.value)} placeholder="Value (e.g. Prefers South Indian millet breakfast)" />
          <button type="submit" className="btn-secondary">Add Memory</button>
        </form>
        <div className="space-y-2">
          {memories.map((m) => (
            <div key={m._id} className="flex items-center justify-between p-3 rounded-xl bg-stone-50 dark:bg-stone-800/50 text-sm">
              <div>
                <span className="font-medium">{m.key}:</span> {m.value}
              </div>
              <button onClick={() => deleteMemory(m._id)} className="p-1.5 text-stone-400 hover:text-red-500">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
          {!memories.length && <p className="text-sm text-stone-500">No stored memories yet.</p>}
        </div>
      </div>
    </div>
  );
}
