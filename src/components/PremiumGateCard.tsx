import React from 'react';
import { Crown, KeyRound, Lock, ShieldCheck } from 'lucide-react';

interface PremiumGateCardProps {
  title: string;
  description: string;
  isSignedIn: boolean;
  onOpenCodeModal: () => void;
  compact?: boolean;
}

export const PremiumGateCard: React.FC<PremiumGateCardProps> = ({
  title,
  description,
  isSignedIn,
  onOpenCodeModal,
  compact = false,
}) => {
  return (
    <div
      className={`rounded-2xl border border-amber-500/35 bg-gradient-to-br from-slate-900/95 via-slate-900/90 to-amber-950/35 shadow-xl ${
        compact ? 'p-4' : 'p-6 sm:p-8'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center text-amber-300 shrink-0">
          <Crown className="w-6 h-6" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/30 text-[11px] font-bold uppercase tracking-wider text-amber-200 mb-2">
            <Lock className="w-3 h-3" />
            EuroFishHub Premijum
          </div>
          <h3 className="text-base sm:text-lg font-extrabold text-white">{title}</h3>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 leading-relaxed">{description}</p>
          <p className="text-[11px] text-emerald-300/90 mt-2 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            Unos ulovljene ribe, prognoza, vodostaj, mape i javne kamere ostaju uvek besplatni.
          </p>
        </div>
        <div className="shrink-0">
          <button
            type="button"
            onClick={onOpenCodeModal}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs sm:text-sm transition-colors shadow-lg shadow-amber-950/40 cursor-pointer"
          >
            <KeyRound className="w-4 h-4" />
            {isSignedIn ? 'Unesi pristupni kod' : 'Prijavi se sa kodom'}
          </button>
        </div>
      </div>
    </div>
  );
};
