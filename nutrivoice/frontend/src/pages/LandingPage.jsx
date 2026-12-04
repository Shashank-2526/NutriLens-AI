import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Bot, FileSpreadsheet, Mic, ScanBarcode, ShieldCheck } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-stone-50 dark:bg-stone-950 text-stone-900 dark:text-stone-100">
      <header className="max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold">NV</div>
          <span className="font-bold text-xl">NutriVoice</span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/auth" className="btn-secondary text-sm">Sign In</Link>
          <Link to="/auth?mode=register" className="btn-primary text-sm">Get Started</Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 pt-12 pb-24">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-3xl mx-auto"
        >
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-xs font-semibold mb-5">
            <Mic className="w-3.5 h-3.5" /> English • हिंदी • ಕನ್ನಡ Voice Dietitian
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-5">
            Your Multilingual, Evidence-Grounded AI Nutrition Agent
          </h1>
          <p className="text-lg text-stone-600 dark:text-stone-400 mb-8">
            Log meals by voice, analyze packaged food labels, interpret laboratory reports with authoritative clinical references, and generate personalized meal plans.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/auth?mode=register" className="btn-primary inline-flex items-center gap-2 px-6 py-3">
              Start Free <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/auth" className="btn-secondary px-6 py-3">
              Sign In to Dashboard
            </Link>
          </div>
        </motion.div>

        <div className="grid md:grid-cols-4 gap-5 mt-16">
          {[
            { icon: Bot, title: 'Multilingual Voice AI', desc: 'Speak or type in English, Hindi, or Kannada with RAG-grounded answers.' },
            { icon: ScanBarcode, title: 'Food Label OCR', desc: 'Scan nutrition labels for transparent A–E scoring and allergen checks.' },
            { icon: FileSpreadsheet, title: 'Lab Report Analyzer', desc: 'Extract biomarkers from PDFs or images with MedlinePlus & NIH references.' },
            { icon: ShieldCheck, title: 'Deterministic Math', desc: 'Calories, macros, and BMI calculated in backend services—never guessed.' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="card p-6">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 flex items-center justify-center mb-4">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="font-semibold mb-1.5">{title}</h3>
              <p className="text-sm text-stone-600 dark:text-stone-400">{desc}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
