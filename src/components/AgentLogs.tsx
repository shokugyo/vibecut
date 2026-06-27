import React from 'react';
import { Terminal, Shield, CheckCircle, AlertCircle, Loader } from 'lucide-react';

export interface AgentLog {
  id: string;
  timestamp: string;
  status: 'running' | 'done' | 'info' | 'warning';
  message: string;
  progress?: number;
}

interface AgentLogsProps {
  logs: AgentLog[];
}

export const AgentLogs: React.FC<AgentLogsProps> = ({ logs }) => {
  const getStatusIcon = (status: AgentLog['status']) => {
    switch (status) {
      case 'running':
        return <Loader className="w-3.5 h-3.5 text-[var(--color-secondary)] animate-spin" />;
      case 'done':
        return <CheckCircle className="w-3.5 h-3.5 text-[var(--color-success)]" />;
      case 'warning':
        return <AlertCircle className="w-3.5 h-3.5 text-[var(--color-warning)]" />;
      case 'info':
      default:
        return <Shield className="w-3.5 h-3.5 text-[var(--color-primary)]" />;
    }
  };

  return (
    <div className="glass p-5 flex flex-col gap-4 flex-1 min-h-[300px]">
      <div className="flex items-center justify-between border-b border-white/5 pb-2">
        <h3 className="text-sm font-semibold tracking-wide text-[var(--text-muted)] uppercase flex items-center gap-2">
          <Terminal className="w-4 h-4 text-[var(--color-secondary)]" />
          Managed Agents プロセシングログ
        </h3>
        <span className="text-[10px] bg-[var(--color-secondary)]/10 text-[var(--color-secondary)] border border-[var(--color-secondary)]/20 px-2 py-0.5 rounded-full font-mono">
          Linux Sandbox Active
        </span>
      </div>

      <div className="flex flex-col gap-3 overflow-y-auto max-h-[200px] flex-1 pr-1 font-mono text-xs">
        {logs.length === 0 ? (
          <div className="text-[var(--text-dim)] text-center py-10 italic">
            待機中... 指示を入力するとエージェントが起動します
          </div>
        ) : (
          logs.map((log) => (
            <div
              key={log.id}
              className={`p-3 rounded-lg border transition-all duration-300 ${
                log.status === 'running' 
                  ? 'bg-[var(--color-secondary)]/5 border-[var(--color-secondary)]/20 shadow-[0_0_10px_rgba(6,182,212,0.05)]' 
                  : log.status === 'warning'
                  ? 'bg-[var(--color-warning)]/5 border-[var(--color-warning)]/20'
                  : 'bg-white/5 border-white/5'
              }`}
            >
              <div className="flex items-start justify-between gap-3 mb-1.5">
                <span className="text-[10px] text-[var(--text-dim)]">{log.timestamp}</span>
                <div className="flex items-center gap-1.5">
                  {getStatusIcon(log.status)}
                  <span className={`text-[10px] font-semibold uppercase ${
                    log.status === 'running' ? 'text-[var(--color-secondary)]' :
                    log.status === 'done' ? 'text-[var(--color-success)]' :
                    log.status === 'warning' ? 'text-[var(--color-warning)]' : 'text-[var(--color-primary)]'
                  }`}>
                    {log.status === 'running' ? 'PROCESSSING' :
                     log.status === 'done' ? 'SUCCESS' :
                     log.status === 'warning' ? 'ALERT' : 'INFO'}
                  </span>
                </div>
              </div>
              <p className="text-white leading-relaxed text-[11px]">{log.message}</p>
              
              {log.progress !== undefined && log.status === 'running' && (
                <div className="mt-2.5">
                  <div className="flex justify-between text-[10px] text-[var(--text-muted)] mb-1">
                    <span>進捗状況</span>
                    <span>{log.progress}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/5">
                    <div 
                      className="h-full bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-secondary)] rounded-full transition-all duration-300"
                      style={{ width: `${log.progress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
