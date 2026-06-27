import React from 'react';
import { Clock, Scissors, TrendingUp, BarChart2, Share2 } from 'lucide-react';

interface KPICardProps {
  title: string;
  value: string;
  subtext: string;
  icon: React.ReactNode;
  trend?: string;
  glowColor: 'primary' | 'secondary' | 'accent';
}

const KPICard: React.FC<KPICardProps> = ({ title, value, subtext, icon, trend, glowColor }) => {
  const glowClass = {
    primary: 'card-glow-primary',
    secondary: 'card-glow-secondary',
    accent: 'card-glow-accent',
  }[glowColor];

  return (
    <div className={`glass p-5 flex flex-col justify-between transition-all duration-300 ${glowClass} relative overflow-hidden group`}>
      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-white/5 to-transparent rounded-bl-full pointer-events-none" />
      <div className="flex items-start justify-between mb-4">
        <div>
          <span className="text-xs font-medium text-[var(--text-muted)] tracking-wider uppercase">{title}</span>
          <h3 className="text-2xl font-bold mt-1 tracking-tight font-display text-[var(--text-main)]">{value}</h3>
        </div>
        <div className={`p-2.5 rounded-xl bg-white/5 border border-white/10 text-white group-hover:scale-110 transition-transform duration-300`}>
          {icon}
        </div>
      </div>
      <div className="flex items-center justify-between text-xs">
        <span className="text-[var(--text-dim)]">{subtext}</span>
        {trend && (
          <span className={`font-semibold ${trend.startsWith('+') || trend.startsWith('-') && trend.includes('コスト') ? 'text-[var(--color-success)]' : 'text-[var(--color-accent)]'}`}>
            {trend}
          </span>
        )}
      </div>
    </div>
  );
};

export const KPIDashboard: React.FC = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
      <KPICard
        title="動画編集時間（削減タイム）"
        value="12時間 ➔ 15分"
        subtext="カット・テロップ・色調の自動化"
        trend="97.9% 削減"
        icon={<Clock className="w-5 h-5 text-[var(--color-primary)]" />}
        glowColor="primary"
      />
      <KPICard
        title="ショート動画自動生成本数"
        value="24 本"
        subtext="長尺動画から自律切り出し"
        trend="+8本 (今週)"
        icon={<Scissors className="w-5 h-5 text-[var(--color-secondary)]" />}
        glowColor="secondary"
      />
      <KPICard
        title="想定CTR改善予測"
        value="+5.8 %"
        subtext="CTR最適化サムネイル効果"
        trend="過去アナリティクス比較"
        icon={<TrendingUp className="w-5 h-5 text-[var(--color-accent)]" />}
        glowColor="accent"
      />
      <KPICard
        title="視聴維持率（改善ポテンシャル）"
        value="68.2 %"
        subtext="沈黙・言い間違いカットによる向上"
        trend="+14.5% 向上"
        icon={<BarChart2 className="w-5 h-5 text-[var(--color-success)]" />}
        glowColor="secondary"
      />
      <KPICard
        title="投稿管理コスト"
        value="-85 %"
        subtext="マルチ投稿・メタデータ自動生成"
        trend="エージェント代行"
        icon={<Share2 className="w-5 h-5 text-[var(--color-primary)]" />}
        glowColor="primary"
      />
    </div>
  );
};
