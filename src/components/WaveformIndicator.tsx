import React, { useState, useEffect } from 'react';
import { Mic, MicOff, Send, MessageSquare } from 'lucide-react';

interface WaveformIndicatorProps {
  onSendInstruction: (text: string) => void;
  isListening: boolean;
  setIsListening: (val: boolean) => void;
}

export const WaveformIndicator: React.FC<WaveformIndicatorProps> = ({
  onSendInstruction,
  isListening,
  setIsListening,
}) => {
  const [inputText, setInputText] = useState('');
  const [recognizedText, setRecognizedText] = useState('');
  const [bars, setBars] = useState<number[]>(Array(24).fill(20));

  const presets = [
    { label: "言い間違い＆沈黙カット", text: "3分付近の『昨日』って言い間違いを『先週』に直して。あと、不自然な沈黙は全部カットして。" },
    { label: "ショート動画＆サムネイル", text: "この長尺動画から一番盛り上がっている1分間を抽出して、TikTok向けの縦型ショート動画とサムネイルを3パターン作って。" },
    { label: "アニメーション髪＆カメラ", text: "キャラの髪のなびきをもう少し激しく、カメラを左から右へパンするように中割アニメーションを再生成して。" },
    { label: "アナリティクス巡回＆次回企画", text: "投稿した動画のアナリティクスを巡回回収して、視聴者維持率の分析と次回の企画プロットを作って。" }
  ];

  // Animate bars when listening
  useEffect(() => {
    let interval: any;
    if (isListening) {
      interval = setInterval(() => {
        setBars(Array(24).fill(0).map(() => Math.floor(Math.random() * 70) + 15));
      }, 100);
    } else {
      setBars(Array(24).fill(20));
    }
    return () => clearInterval(interval);
  }, [isListening]);

  const handleMicToggle = () => {
    if (!isListening) {
      setIsListening(true);
      setRecognizedText('音声入力を聞き取り中...');
      // Simulate speech recognition after 3 seconds
      setTimeout(() => {
        const randomPreset = presets[Math.floor(Math.random() * presets.length)];
        setRecognizedText(randomPreset.text);
        setInputText(randomPreset.text);
        setIsListening(false);
      }, 3500);
    } else {
      setIsListening(false);
      setRecognizedText('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    onSendInstruction(inputText);
    setInputText('');
    setRecognizedText('');
  };

  const handlePresetClick = (text: string) => {
    setInputText(text);
    setRecognizedText(`音声指示プリセット: "${text}"`);
    onSendInstruction(text);
  };

  return (
    <div className="glass p-5 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold tracking-wide text-[var(--text-muted)] uppercase flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-[var(--color-primary)]" />
          AIディレクター (音声・テキスト指示)
        </h3>
        <span className="text-xs text-[var(--text-dim)]">Gemini Omni Engine</span>
      </div>

      {/* Waveform Visualization */}
      <div className={`p-4 rounded-xl bg-black/30 border border-white/5 flex flex-col items-center justify-center min-h-[110px] relative transition-all duration-300 ${isListening ? 'border-[var(--color-primary)] shadow-[0_0_15px_rgba(168,85,247,0.15)]' : ''}`}>
        {isListening ? (
          <div className="flex items-center gap-[4px] h-12 mb-3">
            {bars.map((height, idx) => (
              <div
                key={idx}
                className="w-[3px] bg-gradient-to-t from-[var(--color-primary)] to-[var(--color-secondary)] rounded-full transition-all duration-100"
                style={{ height: `${height}%` }}
              />
            ))}
          </div>
        ) : (
          <div className="flex items-center gap-[4px] h-6 mb-3 opacity-30">
            {bars.map((height, idx) => (
              <div
                key={idx}
                className="w-[3px] bg-[var(--text-dim)] rounded-full"
                style={{ height: `${height}%` }}
              />
            ))}
          </div>
        )}
        
        <button
          onClick={handleMicToggle}
          className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 ${
            isListening 
              ? 'bg-red-500 text-white animate-pulse' 
              : 'bg-white/5 border border-white/10 text-[var(--text-muted)] hover:bg-white/10 hover:text-white'
          }`}
          data-tooltip={isListening ? "音声聞き取りを停止" : "音声でAIに編集リテイク指示を出す"}
        >
          {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
        </button>

        {recognizedText && (
          <div className="text-xs text-[var(--text-muted)] text-center mt-3 animate-pulse border-t border-white/5 pt-2 w-full truncate max-w-xs">
            {recognizedText}
          </div>
        )}
      </div>

      {/* Preset Fast Actions */}
      <div className="flex flex-col gap-2">
        <span className="text-[11px] text-[var(--text-dim)] uppercase tracking-wider font-semibold">
          クイック指示シミュレータ
        </span>
        <div className="grid grid-cols-2 gap-2">
          {presets.map((preset, index) => (
            <button
              key={index}
              onClick={() => handlePresetClick(preset.text)}
              className="text-left text-xs p-2.5 rounded bg-white/5 border border-white/5 hover:border-[var(--color-primary)] hover:bg-white/10 text-[var(--text-muted)] hover:text-white transition-all line-clamp-2"
              data-tooltip="クリックしてこの指示をAIに送る（デモ用）"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Text Input Option */}
      <form onSubmit={handleSubmit} className="flex gap-2 border-t border-white/5 pt-3">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="AIへの指示をテキストで入力..."
          className="flex-1 bg-black/40 border border-white/10 rounded px-3 py-2 text-xs text-white placeholder-white/20 focus:outline-none focus:border-[var(--color-primary)] transition-all"
        />
        <button
          type="submit"
          className="p-2 rounded bg-[var(--color-primary)] text-white hover:bg-opacity-80 transition-all flex items-center justify-center"
          data-tooltip="テキスト指示を送信します"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
