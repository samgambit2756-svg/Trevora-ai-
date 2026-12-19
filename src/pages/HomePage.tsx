import { ArrowRight, ArrowUpRight } from 'lucide-react';
import type { ChatMode, PageId } from '../types';
import { ASSETS, BUSINESS_MODEL_PILLARS, DIVISIONS } from '../data/trevoraData';
import { SafeImage } from '../components/SafeImage';

interface HomePageProps {
  onNavigate: (page: PageId, chatMode?: ChatMode) => void;
}

export function HomePage({ onNavigate }: HomePageProps) {
  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-12 pb-16 lg:pt-20 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-sm font-medium text-blue-400 mb-4">
              Independent AI Research Initiative
            </p>
            <h1 className="font-display text-[clamp(2.25rem,4vw,3.75rem)] font-bold tracking-[-0.03em] leading-[1.08] text-white max-w-xl">
              Researching useful artificial intelligence{' '}
              <span className="trevora-gradient-text">in the open.</span>
            </h1>
            <p className="mt-6 text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
              TREVORA AI is building an independent research organization focused on compact language
              models, transparent evaluation, developer tools, and safe conversational software —
              bootstrapped from first principles on accessible hardware.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => onNavigate('chat', 'general')}
                className="inline-flex items-center gap-2 rounded-lg px-5 py-3 text-sm font-medium text-white trevora-btn-primary whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              >
                <span>Start a Conversation</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('roadmap')}
                className="text-sm font-medium text-slate-300 hover:text-white border-b border-slate-600 hover:border-blue-400 pb-0.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Read Development Roadmap
              </button>
            </div>

            <p className="mt-6 text-xs text-slate-500 max-w-lg leading-relaxed">
              Prototype disclosure: TREVORA Chat connects to a server-side hosted model gateway
              (gemini-helium) while original TREVORA small language models remain in research.
            </p>
          </div>

          <div className="lg:col-span-6">
            <SafeImage
              src={ASSETS.heroCompute}
              alt="Dark obsidian glass optical prism refracting subtle blue and violet light inside a midnight navy laboratory"
              fallbackTitle="TREVORA Research"
              loading="eager"
              containerClassName="w-full h-full min-h-[260px] sm:min-h-[340px] lg:min-h-[420px] rounded-xl border border-[#1F2E4D]"
              className="w-full h-full object-cover object-center"
            />
          </div>
        </div>

        {/* Adjacent 4-column grounding strip */}
        <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 border-t border-b border-[#1F2E4D] divide-y lg:divide-y-0 lg:divide-x divide-[#1F2E4D]">
          <div className="py-5 pr-4 lg:px-6 lg:first:pl-0">
            <p className="text-xl font-display font-semibold text-white tabular-nums">₹0</p>
            <p className="mt-1 text-xs text-slate-400">Initial prototype hardware &amp; hosting budget</p>
          </div>
          <div className="py-5 pl-4 lg:px-6">
            <p className="text-xl font-display font-semibold text-white">7 Divisions</p>
            <p className="mt-1 text-xs text-slate-400">Structured roadmap across research and product</p>
          </div>
          <div className="py-5 pr-4 lg:px-6">
            <p className="text-xl font-display font-semibold text-white">Android Ready</p>
            <p className="mt-1 text-xs text-slate-400">Full Termux Python and Node.js starter workflow</p>
          </div>
          <div className="py-5 pl-4 lg:px-6 lg:last:pr-0">
            <p className="text-xl font-display font-semibold text-white">Open Evaluation</p>
            <p className="mt-1 text-xs text-slate-400">Zero fabricated benchmarks or inflated model claims</p>
          </div>
        </div>
      </section>

      {/* Company Divisions — Asymmetric Bento Layout */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 border-t border-[#1F2E4D]/60">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Seven Company Divisions
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-slate-400 leading-relaxed">
              Each unit owns a distinct discipline — clearly labeled by whether it operates as a live
              prototype today or sits on the long-term research schedule.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('models')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-400 hover:text-blue-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>View Model Directory</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {DIVISIONS.map((division, idx) => {
            const isWide = idx === 0 || idx === 2;
            return (
              <button
                key={division.index}
                type="button"
                onClick={() => onNavigate(division.targetPage, division.chatMode)}
                className={`group text-left rounded-xl border border-[#1F2E4D] bg-[#0C1322] hover:bg-[#10192D] hover:border-blue-500/50 transition-colors p-6 flex flex-col justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                  isWide ? 'lg:col-span-2' : 'lg:col-span-1'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-400 mb-3">
                    <span>
                      {division.index}. {division.shortName}
                    </span>
                    <span className="text-slate-400">· {division.stage}</span>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-white group-hover:text-blue-300 transition-colors">
                    {division.name}
                  </h3>
                  <p className="mt-2.5 text-sm text-slate-400 leading-relaxed max-w-2xl">
                    {division.summary}
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-[#1F2E4D]/70 flex items-center justify-between gap-4 text-xs">
                  <span className="text-slate-500 truncate">{division.scope}</span>
                  <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-blue-400 transition-transform group-hover:translate-x-0.5 shrink-0" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Research & Safety Editorial Pair */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 border-t border-[#1F2E4D]/60">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="rounded-xl border border-[#1F2E4D] bg-[#0C1322] overflow-hidden flex flex-col">
            <SafeImage
              src={ASSETS.neuralLattice}
              alt="Isometric smoked-glass geometric planes representing transformer attention layers"
              fallbackTitle="Model Architecture"
              containerClassName="aspect-[16/10] w-full border-b border-[#1F2E4D]"
            />
            <div className="p-6 flex-1 flex flex-col justify-between">
              <div>
                <p className="text-xs text-blue-400 mb-2">Model Development</p>
                <h3 className="font-display text-xl font-semibold text-white">
                  Start small, publish every loss curve
                </h3>
                <p className="mt-2.5 text-sm text-slate-400 leading-relaxed">
                  Rather than claiming frontier parity, TREVORA begins with transparent 12M to 125M
                  parameter architectures trained on legally open datasets using free-tier GPU
                  notebooks, accompanied by reproducible evaluation scripts.
                </p>
              </div>
              <div className="mt-6">
                <button
                  type="button"
                  onClick={() => onNavigate('models')}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-white hover:text-blue-300 transition-colors cursor-pointer"
                >
                  <span>Inspect model cards</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#1F2E4D] bg-[#0C1322] overflow-hidden flex flex-col">
            <SafeImage
              src={ASSETS.safetyPrism}
              alt="Precision optical calibration lenses on dark navy aluminum representing evaluation rigor"
              fallbackTitle="TREVORA Safety"
              containerClassName="aspect-[16/10] w-full border-b border-[#1F2E4D]"
            />
            <div className="p-6 flex-1 flex flex-col justify-between">
              <div>
                <p className="text-xs text-violet-400 mb-2">Developer &amp; Mobile First</p>
                <h3 className="font-display text-xl font-semibold text-white">
                  Built to run from Android &amp; Termux
                </h3>
                <p className="mt-2.5 text-sm text-slate-400 leading-relaxed">
                  Every API route, Python baseline, and deployment guide is documented for
                  constrained devices — keeping server secrets off the client and stating free-tier
                  RAM, quota, and latency limits plainly.
                </p>
              </div>
              <div className="mt-6">
                <button
                  type="button"
                  onClick={() => onNavigate('developers')}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-white hover:text-blue-300 transition-colors cursor-pointer"
                >
                  <span>Read Termux &amp; API guide</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sustainable Business Model Distinction */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 border-t border-[#1F2E4D]/60">
        <div className="max-w-2xl mb-10">
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Sustainable Business Model
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-slate-400 leading-relaxed">
            Long-term research requires clear financial discipline. TREVORA explicitly separates
            gross revenue, operating profit, and hypothetical company valuation.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {BUSINESS_MODEL_PILLARS.map((pillar) => (
            <div
              key={pillar.term}
              className="rounded-xl border border-[#1F2E4D] bg-[#0C1322] p-6 flex flex-col justify-between"
            >
              <div>
                <h3 className="font-display text-lg font-semibold text-white">{pillar.term}</h3>
                <p className="mt-2 text-sm text-slate-300 leading-relaxed">{pillar.definition}</p>
                <ul className="mt-4 space-y-1.5 text-sm text-slate-400">
                  {pillar.examples.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="text-blue-400 mt-0.5" aria-hidden="true">·</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <p className="mt-5 pt-4 border-t border-[#1F2E4D]/70 text-xs text-slate-500 leading-relaxed">
                {pillar.note}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#1F2E4D] bg-[#0C1322] p-6">
          <div>
            <h3 className="font-display text-lg font-semibold text-white">
              Ready to test the working prototype?
            </h3>
            <p className="mt-1 text-sm text-slate-400">
              Try live streaming conversations, document review, code assistance, and multilingual prompts.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="text-sm font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Contact Team
            </button>
            <button
              type="button"
              onClick={() => onNavigate('chat', 'general')}
              className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-white trevora-btn-primary whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Open TREVORA Chat</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
