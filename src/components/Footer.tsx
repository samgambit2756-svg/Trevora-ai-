import type { PageId } from '../types';
import { TrevoraLogo } from './TrevoraLogo';

interface FooterProps {
  onNavigate: (page: PageId) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-[#1F2E4D] bg-[#060A14]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-[#1F2E4D]/70">
          <div className="md:col-span-5 space-y-3">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="inline-flex items-center gap-2.5 text-base font-display font-bold tracking-tight text-white cursor-pointer"
            >
              <TrevoraLogo size={22} />
              <span>TREVORA AI</span>
            </button>
            <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
              Independent artificial intelligence research and software engineering, designed for transparent
              evaluation, accessibility, and zero-budget reproducibility.
            </p>
          </div>

          <div className="md:col-span-2 space-y-2.5">
            <h3 className="text-sm font-semibold text-white">Platform</h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <button type="button" onClick={() => onNavigate('chat')} className="hover:text-white transition-colors cursor-pointer">
                  TREVORA Chat
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('models')} className="hover:text-white transition-colors cursor-pointer">
                  Model Directory
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('developers')} className="hover:text-white transition-colors cursor-pointer">
                  Developer Docs
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-2.5">
            <h3 className="text-sm font-semibold text-white">Company</h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <button type="button" onClick={() => onNavigate('roadmap')} className="hover:text-white transition-colors cursor-pointer">
                  Roadmap
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('about')} className="hover:text-white transition-colors cursor-pointer">
                  About
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('contact')} className="hover:text-white transition-colors cursor-pointer">
                  Contact
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <h3 className="text-sm font-semibold text-white">Transparency</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              TREVORA Chat currently routes through a server-side hosted model gateway while original small
              language model checkpoints remain in active research.
            </p>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} TREVORA AI. Built with open principles.</p>
          <p>Research prototype · Android &amp; Termux compatible</p>
        </div>
      </div>
    </footer>
  );
}
