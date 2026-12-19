import { useState } from 'react';
import { Activity, Check, Copy, Smartphone } from 'lucide-react';
import {
  API_CURL_EXAMPLE,
  API_JS_EXAMPLE,
  API_PYTHON_EXAMPLE,
  PYTHON_MINI_TRANSFORMER,
  TERMUX_SETUP_COMMANDS,
} from '../data/trevoraData';

function CopyableBlock({ title, code }: { title: string; code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div className="rounded-xl border border-[#1F2E4D] bg-[#060A14] overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#1F2E4D] bg-[#0C1322]">
        <span className="text-xs font-mono text-slate-300">{title}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white transition-colors cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-blue-400" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto text-[13px] leading-relaxed font-mono text-slate-200">
        <code>{code}</code>
      </pre>
    </div>
  );
}

const DEPLOY_OPTIONS = [
  {
    name: 'GitHub Pages / Cloudflare Pages',
    useFor: 'Static frontend (HTML/CSS/JS build)',
    cost: '₹0',
    note: 'Ideal for hosting the public company website without keeping your phone online 24/7.',
  },
  {
    name: 'Render / Koyeb / Railway Free Tier',
    useFor: 'Express Node.js server + /api/chat proxy',
    cost: '₹0 (sleep limits)',
    note: 'Keeps server-side GEMINI_API_KEY out of the browser. Expect cold starts after idle periods.',
  },
  {
    name: 'Hugging Face Spaces',
    useFor: 'Python ML demos & Gradio / Streamlit prototypes',
    cost: '₹0 (basic CPU)',
    note: 'Best place to publish future TREVORA-Nano PyTorch interactive experiments.',
  },
];

export function DevelopersPage() {
  const [langTab, setLangTab] = useState<'curl' | 'python' | 'js'>('curl');
  const [healthResult, setHealthResult] = useState<string | null>(null);
  const [healthLatency, setHealthLatency] = useState<number | null>(null);
  const [checking, setChecking] = useState(false);

  const handleTestHealth = async () => {
    setChecking(true);
    setHealthResult(null);
    const start = performance.now();
    try {
      const resp = await fetch('/api/health');
      const data = await resp.json();
      setHealthLatency(Math.round(performance.now() - start));
      setHealthResult(JSON.stringify(data, null, 2));
    } catch {
      setHealthLatency(null);
      setHealthResult(JSON.stringify({ ok: false, error: 'Unable to reach /api/health' }, null, 2));
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-16">
      <div className="max-w-3xl">
        <p className="text-sm font-medium text-blue-400 mb-3">Developer Documentation</p>
        <h1 className="font-display text-[clamp(2rem,3.4vw,2.9rem)] font-bold tracking-[-0.025em] text-white">
          API Reference &amp; Android Termux Guide
        </h1>
        <p className="mt-3 text-base text-slate-400 leading-relaxed">
          Everything required to test the live TREVORA API gateway, run the project locally on an
          Android phone using Termux, and experiment with Python language-model baselines at ₹0 cost.
        </p>
      </div>

      {/* Live Endpoint Tester */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-blue-400" />
            <h2 className="font-display text-2xl font-bold text-white">Test Live Gateway</h2>
          </div>
          <p className="text-sm text-slate-400 leading-relaxed">
            Run a real request against <code className="font-mono text-slate-200">GET /api/health</code>{' '}
            to verify server responsiveness, active model gateway name, and whether credentials are
            present (without ever exposing secrets).
          </p>
          <div className="space-y-2 pt-2 text-sm">
            <div className="flex items-center justify-between py-2 border-b border-[#1F2E4D]/70">
              <span className="font-mono text-xs text-blue-300">GET /api/health</span>
              <span className="text-xs text-slate-400">Gateway diagnostics</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-[#1F2E4D]/70">
              <span className="font-mono text-xs text-blue-300">POST /api/chat</span>
              <span className="text-xs text-slate-400">SSE streaming chat</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-[#1F2E4D]/70">
              <span className="font-mono text-xs text-blue-300">POST /api/contact</span>
              <span className="text-xs text-slate-400">Validated inquiry log</span>
            </div>
          </div>
          <button
            type="button"
            onClick={handleTestHealth}
            disabled={checking}
            className="mt-2 inline-flex items-center justify-center rounded-lg px-4 py-2.5 text-sm font-medium text-white trevora-btn-primary disabled:opacity-60 cursor-pointer"
          >
            {checking ? 'Testing /api/health…' : 'Run Health Check'}
          </button>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-xl border border-[#1F2E4D] bg-[#060A14] overflow-hidden h-full flex flex-col">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#1F2E4D] bg-[#0C1322] text-xs">
              <span className="font-mono text-slate-300">Live Response</span>
              {healthLatency !== null && (
                <span className="font-mono text-blue-300 tabular-nums">{healthLatency} ms</span>
              )}
            </div>
            <pre className="p-4 text-[13px] leading-relaxed font-mono text-slate-200 overflow-x-auto flex-1">
              <code>
                {healthResult ??
                  '{\n  "hint": "Click \\"Run Health Check\\" to inspect live response from /api/health."\n}'}
              </code>
            </pre>
          </div>
        </div>
      </section>

      {/* Streaming API Code Examples */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-white">
              Streaming Chat Endpoint Examples
            </h2>
            <p className="mt-1.5 text-sm text-slate-400">
              All examples read SSE <code className="font-mono text-slate-200">data:</code> frames from{' '}
              <code className="font-mono text-slate-200">POST /api/chat</code>.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#0C1322] border border-[#1F2E4D] self-start">
            {(
              [
                ['curl', 'cURL'],
                ['python', 'Python'],
                ['js', 'JavaScript'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setLangTab(key)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  langTab === key ? 'bg-[#16213B] text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {langTab === 'curl' && <CopyableBlock title="bash · curl" code={API_CURL_EXAMPLE} />}
        {langTab === 'python' && <CopyableBlock title="python · requests" code={API_PYTHON_EXAMPLE} />}
        {langTab === 'js' && <CopyableBlock title="javascript · fetch" code={API_JS_EXAMPLE} />}
      </section>

      {/* Android + Termux Deployment Guide */}
      <section className="space-y-6 border-t border-[#1F2E4D]/60 pt-14">
        <div className="flex items-center gap-2.5">
          <Smartphone className="w-5 h-5 text-violet-400" />
          <h2 className="font-display text-2xl font-bold text-white">
            Deploy Using Android &amp; Termux (₹0 Budget)
          </h2>
        </div>
        <p className="text-sm sm:text-base text-slate-400 max-w-3xl leading-relaxed">
          Install Termux from F-Droid (avoid outdated Play Store builds), then run the commands
          below to clone, configure secrets securely on-device, and launch TREVORA AI locally on
          port 3000.
        </p>

        <CopyableBlock title="termux · bash setup" code={TERMUX_SETUP_COMMANDS} />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          {DEPLOY_OPTIONS.map((opt) => (
            <div key={opt.name} className="rounded-xl border border-[#1F2E4D] bg-[#0C1322] p-5">
              <div className="flex items-center justify-between gap-2 text-xs text-slate-400 mb-2">
                <span>{opt.useFor}</span>
              </div>
              <h3 className="font-display text-base font-semibold text-white">{opt.name}</h3>
              <p className="mt-1 font-mono text-xs text-blue-300 tabular-nums">{opt.cost}</p>
              <p className="mt-2.5 text-sm text-slate-400 leading-relaxed">{opt.note}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Python Starter Baseline */}
      <section className="space-y-4 border-t border-[#1F2E4D]/60 pt-14">
        <h2 className="font-display text-2xl font-bold text-white">
          Python Baseline Experiment (Runs Offline in Termux)
        </h2>
        <p className="text-sm sm:text-base text-slate-400 max-w-3xl leading-relaxed">
          Before training your first PyTorch Transformer on Google Colab or Kaggle free GPUs,
          benchmark a statistical character model locally with zero dependencies. Future neural
          checkpoints must beat this baseline negative log-likelihood honestly.
        </p>
        <CopyableBlock title="python · trevora_nano_starter.py" code={PYTHON_MINI_TRANSFORMER} />
        <p className="text-xs text-slate-500">
          Run on Android Termux: <code className="font-mono text-slate-300">python trevora_nano_starter.py</code>
        </p>
      </section>
    </div>
  );
}
