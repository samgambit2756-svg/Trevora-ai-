import { ArrowRight } from 'lucide-react';
import type { PageId } from '../types';
import { ASSETS } from '../data/trevoraData';
import { SafeImage } from '../components/SafeImage';

interface AboutPageProps {
  onNavigate: (page: PageId) => void;
}

const PRINCIPLES = [
  {
    index: '01',
    title: 'Honest Capabilities',
    description:
      'Small language models built on limited compute cannot match frontier labs overnight. We document exact dataset sizes, parameter counts, and failures openly.',
  },
  {
    index: '02',
    title: 'Zero Fake Responses',
    description:
      'Every interactive surface calls real server code or displays real client state. If an upstream free-tier limit or API error occurs, the interface reports it clearly.',
  },
  {
    index: '03',
    title: 'Accessibility Without Gatekeeping',
    description:
      'Our starting environment is deliberately constrained: an Android phone, Termux, Python, Node.js, GitHub, and ₹0 initial budget.',
  },
  {
    index: '04',
    title: 'Safety Before Scale',
    description:
      'License provenance, privacy defaults (stateless server calls), refusal testing, and credential isolation are engineered from the very first commit.',
  },
];

export function AboutPage({ onNavigate }: AboutPageProps) {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <div className="max-w-3xl">
        <p className="text-sm font-medium text-blue-400 mb-3">About TREVORA AI</p>
        <h1 className="font-display text-[clamp(2rem,3.6vw,3.1rem)] font-bold tracking-[-0.025em] leading-[1.12] text-white">
          An independent path toward trustworthy artificial intelligence.
        </h1>
        <p className="mt-5 text-base sm:text-lg text-slate-300 leading-relaxed">
          TREVORA AI exists to research, build, and share practical AI systems for humanity —
          starting with disciplined engineering, open datasets, and complete transparency about what
          runs today versus what remains ahead.
        </p>
      </div>

      <div className="mt-10 rounded-xl border border-[#1F2E4D] overflow-hidden">
        <SafeImage
          src={ASSETS.researchLab}
          alt="Minimalist architectural AI research workspace with dark slate walls and subtle twilight lighting"
          fallbackTitle="TREVORA Institute Vision"
          containerClassName="aspect-[21/9] min-h-[220px] w-full"
        />
      </div>

      <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-4">
          <h2 className="font-display text-2xl font-bold text-white">Long-Term Vision</h2>
          <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
            Great research organizations are built over years of compounding technical work, not
            launch-day marketing. TREVORA AI starts as a lean, zero-budget prototype focused on
            learning Transformer foundations, shipping reliable developer tools, and earning trust
            through verifiable software.
          </p>
          <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
            As the platform matures, sustainable revenue from optional subscriptions, developer API
            usage, enterprise tooling, and product licensing will fund larger compute clusters,
            multilingual open research, and deeper safety audits.
          </p>
        </div>

        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {PRINCIPLES.map((item) => (
            <div
              key={item.index}
              className="rounded-xl border border-[#1F2E4D] bg-[#0C1322] p-5 flex flex-col justify-between"
            >
              <div>
                <span className="text-xs font-mono text-blue-400 tabular-nums">{item.index}.</span>
                <h3 className="mt-2 font-display text-base font-semibold text-white">{item.title}</h3>
                <p className="mt-2 text-sm text-slate-400 leading-relaxed">{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-14 rounded-xl border border-[#1F2E4D] bg-[#0C1322] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="max-w-2xl">
          <h2 className="font-display text-xl font-semibold text-white">
            What Exists Today vs. What Is Next
          </h2>
          <p className="mt-2 text-sm text-slate-400 leading-relaxed">
            Today: a responsive web platform, live server-proxied TREVORA Chat (via gemini-helium),
            honest model directory, Android Termux setup guide, Python starter baseline, and
            validated contact flow. Next: custom tokenizer benchmarks and the first 12M parameter
            PyTorch training run on free GPU notebooks.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-4 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('developers')}
            className="text-sm font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap cursor-pointer"
          >
            Developer Guide
          </button>
          <button
            type="button"
            onClick={() => onNavigate('chat')}
            className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-white trevora-btn-primary whitespace-nowrap cursor-pointer"
          >
            <span>Try TREVORA Chat</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
