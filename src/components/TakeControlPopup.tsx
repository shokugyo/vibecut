import React from 'react';
import { ShieldAlert, Check, X, RefreshCw } from 'lucide-react';

interface TakeControlPopupProps {
  isOpen: boolean;
  actionTitle: string;
  actionDetails: string;
  onApprove: () => void;
  onReject: () => void;
}

export const TakeControlPopup: React.FC<TakeControlPopupProps> = ({
  isOpen,
  actionTitle,
  actionDetails,
  onApprove,
  onReject,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop with blur */}
      <div 
        className="absolute inset-0 bg-black/70 backdrop-blur-md transition-opacity duration-300"
        onClick={onReject}
      />

      {/* Modal Dialog */}
      <div className="glass max-w-md w-full p-6 relative z-10 border border-purple-500/30 shadow-[0_0_50px_rgba(168,85,247,0.3)] animate-in fade-in zoom-in-95 duration-200">
        {/* Neon decorative background glow */}
        <div className="absolute -top-12 -left-12 w-32 h-32 bg-[var(--color-primary)]/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-12 -right-12 w-32 h-32 bg-[var(--color-secondary)]/10 rounded-full blur-2xl pointer-events-none" />

        <div className="flex items-start gap-4">
          <div className="p-3 rounded-2xl bg-purple-500/10 border border-purple-500/30 text-purple-400 shrink-0">
            <ShieldAlert className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-mono tracking-widest text-[var(--color-primary)] font-bold mb-1 block">
              Governance - Human Final Control
            </span>
            <h2 className="text-xl font-bold text-white tracking-tight font-display mb-2">
              Take Control 承認要求
            </h2>
          </div>
        </div>

        <div className="my-5 p-4 rounded-xl bg-black/40 border border-white/5">
          <h3 className="text-sm font-semibold text-white mb-1.5 flex items-center gap-2">
            <RefreshCw className="w-3.5 h-3.5 text-[var(--color-secondary)]" />
            {actionTitle}
          </h3>
          <p className="text-xs text-[var(--text-muted)] leading-relaxed">
            {actionDetails}
          </p>
        </div>

        <p className="text-[11px] text-[var(--text-dim)] mb-6">
          ※本アクションはLinuxサンドボックス環境内で準備完了状態にあります。クリエイターが承認（1クリック）するまで、外部（YouTube Studio等）に送信または公開されることはありません。
        </p>

        <div className="flex items-center gap-3">
          <button
            onClick={onApprove}
            className="flex-1 btn-premium flex items-center justify-center gap-2 py-3 shadow-[0_0_20px_rgba(168,85,247,0.3)]"
          >
            <Check className="w-4 h-4" />
            承認して実行
          </button>
          <button
            onClick={onReject}
            className="btn-premium btn-secondary px-5 py-3 flex items-center justify-center gap-2"
          >
            <X className="w-4 h-4" />
            却下
          </button>
        </div>
      </div>
    </div>
  );
};
