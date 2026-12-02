import React, { useState } from 'react';
import { X, ArrowRight, Check } from 'lucide-react';

export type ModalMode = 'trial' | 'membership' | null;

interface AstoActionModalProps {
  mode: ModalMode;
  onClose: () => void;
}

export const AstoActionModal: React.FC<AstoActionModalProps> = ({ mode, onClose }) => {
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [selectedTier, setSelectedTier] = useState<'studio' | 'black'>('black');

  if (!mode) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const resetAndClose = () => {
    setSubmitted(false);
    setName('');
    setEmail('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#0A0A0B]/75 backdrop-blur-md animate-fadeIn"
      onClick={resetAndClose}
    >
      <div
        className="liquid-glass-card w-full max-w-md rounded-2xl p-6 sm:p-8 text-[#F8FAFC] pointer-events-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#D90429] font-semibold mb-1.5">
              ASTO FITNESS
            </p>
            <h3 className="font-editorial italic text-3xl sm:text-4xl font-semibold tracking-tight leading-none text-[#F8FAFC]">
              {mode === 'trial' ? 'Claim Your 7-Day Pass' : 'Private Membership'}
            </h3>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Close modal"
            className="p-2 rounded-full border border-white/10 text-[#F8FAFC]/70 hover:text-[#F8FAFC] hover:border-white/25 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {submitted ? (
          <div className="py-6 text-center space-y-4">
            <div className="mx-auto w-11 h-11 rounded-full bg-[#D90429]/20 border border-[#D90429]/50 flex items-center justify-center">
              <Check className="w-5 h-5 text-[#F8FAFC]" />
            </div>
            <p className="font-editorial italic text-2xl text-[#F8FAFC]">
              Access Reserved
            </p>
            <p className="text-sm text-[#F8FAFC]/70 leading-relaxed max-w-xs mx-auto">
              Our concierge will send your private entry credentials to{' '}
              <span className="text-[#F8FAFC]">{email || 'your inbox'}</span> shortly.
            </p>
            <button
              type="button"
              onClick={resetAndClose}
              className="btn-crisp-white mt-2 inline-flex items-center justify-center gap-2 rounded-full px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em]"
            >
              Return to Scene
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'membership' && (
              <div className="grid grid-cols-2 gap-3 mb-2">
                <button
                  type="button"
                  onClick={() => setSelectedTier('studio')}
                  className={`text-left p-3.5 rounded-xl border transition-all ${
                    selectedTier === 'studio'
                      ? 'border-[#D90429] bg-[#D90429]/12'
                      : 'border-white/10 bg-white/[0.02] hover:border-white/25'
                  }`}
                >
                  <div className="text-xs uppercase tracking-[0.14em] text-[#F8FAFC]/60">
                    Studio
                  </div>
                  <div className="text-lg font-semibold mt-1">$240/mo</div>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedTier('black')}
                  className={`text-left p-3.5 rounded-xl border transition-all ${
                    selectedTier === 'black'
                      ? 'border-[#D90429] bg-[#D90429]/12'
                      : 'border-white/10 bg-white/[0.02] hover:border-white/25'
                  }`}
                >
                  <div className="text-xs uppercase tracking-[0.14em] text-[#D90429]">
                    All-Access
                  </div>
                  <div className="text-lg font-semibold mt-1">$360/mo</div>
                </button>
              </div>
            )}

            <div className="space-y-3">
              <input
                type="text"
                required
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl bg-white/[0.04] border border-white/12 px-4 py-3 text-sm text-[#F8FAFC] placeholder:text-[#F8FAFC]/40 focus:outline-none focus:border-[#D90429]/70 transition-colors"
              />
              <input
                type="email"
                required
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl bg-white/[0.04] border border-white/12 px-4 py-3 text-sm text-[#F8FAFC] placeholder:text-[#F8FAFC]/40 focus:outline-none focus:border-[#D90429]/70 transition-colors"
              />
            </div>

            <button
              type="submit"
              className="btn-crimson-glass group w-full inline-flex items-center justify-center gap-2.5 rounded-full px-6 py-3.5 text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] text-[#F8FAFC] hover:-translate-y-0.5 hover:scale-[1.01] active:scale-[0.98]"
            >
              <span>
                {mode === 'trial' ? 'Activate 7-Day Trial' : 'Request Membership'}
              </span>
              <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
