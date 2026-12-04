import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function OnboardingPage() {
  const { refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    age: 26,
    gender: 'other',
    heightCm: 170,
    weightKg: 68,
    activityLevel: 'moderate',
    fitnessGoal: 'maintain',
    dietaryPreferences: 'vegetarian',
    allergies: '',
    regionalPreferences: 'South Indian',
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/users/profile', {
        age: Number(form.age),
        gender: form.gender,
        heightCm: Number(form.heightCm),
        weightKg: Number(form.weightKg),
        activityLevel: form.activityLevel,
        fitnessGoal: form.fitnessGoal,
        dietaryPreferences: form.dietaryPreferences.split(',').map((s) => s.trim()).filter(Boolean),
        allergies: form.allergies.split(',').map((s) => s.trim()).filter(Boolean),
        regionalPreferences: form.regionalPreferences.split(',').map((s) => s.trim()).filter(Boolean),
        onboardingCompleted: true,
      });
      await refreshProfile();
      navigate('/dashboard');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-stone-50 dark:bg-stone-950">
      <div className="card w-full max-w-xl p-8">
        <h1 className="text-2xl font-bold mb-2">Personalize Your Nutrition Profile</h1>
        <p className="text-sm text-stone-500 mb-6">We calculate your BMI and daily calorie & macro targets using validated formulas.</p>

        <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Age</label>
            <input type="number" className="input-field" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Gender</label>
            <select className="input-field" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Height (cm)</label>
            <input type="number" className="input-field" value={form.heightCm} onChange={(e) => setForm({ ...form, heightCm: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Weight (kg)</label>
            <input type="number" className="input-field" value={form.weightKg} onChange={(e) => setForm({ ...form, weightKg: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Activity Level</label>
            <select className="input-field" value={form.activityLevel} onChange={(e) => setForm({ ...form, activityLevel: e.target.value })}>
              <option value="sedentary">Sedentary</option>
              <option value="light">Lightly Active</option>
              <option value="moderate">Moderately Active</option>
              <option value="active">Active</option>
              <option value="very_active">Very Active</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Fitness Goal</label>
            <select className="input-field" value={form.fitnessGoal} onChange={(e) => setForm({ ...form, fitnessGoal: e.target.value })}>
              <option value="lose_weight">Lose Weight</option>
              <option value="maintain">Maintain Weight</option>
              <option value="gain_muscle">Gain Muscle</option>
              <option value="improve_metabolic_health">Improve Metabolic Health</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-1">Dietary Preferences (comma separated)</label>
            <input className="input-field" value={form.dietaryPreferences} onChange={(e) => setForm({ ...form, dietaryPreferences: e.target.value })} placeholder="vegetarian, high-protein" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-1">Allergies / Intolerances (comma separated)</label>
            <input className="input-field" value={form.allergies} onChange={(e) => setForm({ ...form, allergies: e.target.value })} placeholder="peanuts, dairy" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-1">Regional Food Preferences</label>
            <input className="input-field" value={form.regionalPreferences} onChange={(e) => setForm({ ...form, regionalPreferences: e.target.value })} placeholder="South Indian, North Indian" />
          </div>
          <div className="md:col-span-2 pt-2">
            <button type="submit" disabled={saving} className="btn-primary w-full">
              {saving ? 'Calculating targets...' : 'Save & Go to Dashboard'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
