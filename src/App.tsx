import { useState, useEffect } from 'react';
import { 
  KPIDashboard 
} from './components/KPIDashboard';
import { 
  SceneTimeline 
} from './components/SceneTimeline';
import type { 
  Scene 
} from './components/SceneTimeline';
import { 
  WaveformIndicator 
} from './components/WaveformIndicator';
import { 
  AgentLogs 
} from './components/AgentLogs';
import type { 
  AgentLog 
} from './components/AgentLogs';
import { 
  TakeControlPopup 
} from './components/TakeControlPopup';
import { 
  AnimationStudio 
} from './components/AnimationStudio';
import { 
  Film, 
  Image as ImageIcon, 
  Music, 
  Sparkles, 
  Lock, 
  Layers, 
  Bot, 
  Play,
  RotateCcw,
  CheckCircle
} from 'lucide-react';

const initialScenes: Scene[] = [
  { id: 's1', title: 'オープニング挨拶とテーマ発表', type: 'opening', duration: '0:45', start: '0:00', content: '皆さんこんにちは！今日は最新の動画編集技術について...', active: true },
  { id: 's2', title: 'VibeCutの主要機能の紹介', type: 'product', duration: '1:30', start: '0:45', content: 'さて、今回発表されたVibeCutですが、なんとAIがインプレイスで...', active: false },
  { id: 's3', title: '【言い間違い箇所】昨日公開された新機能', type: 'talk', duration: '2:15', start: '2:15', content: '実は、昨日（※言い間違い予定）リリースされたアップデートで...', active: false },
  { id: 's4', title: '沈黙の多い雑談セクション', type: 'talk', duration: '1:10', start: '4:30', content: 'えーっと、次の話ですが...（長い沈黙）...やっぱりこれって...', active: false },
  { id: 's5', title: 'エンディングとまとめ', type: 'ending', duration: '0:50', start: '5:40', content: 'いかがでしたでしょうか？チャンネル登録と高評価を...', active: false },
];

export default function App() {
  // Navigation / Tabs
  const [selectedAsset, setSelectedAsset] = useState<'video' | 'animation'>('video');
  const [exportPreset, setExportPreset] = useState<'youtube' | 'tiktok' | 'podcast'>('youtube');
  const [activeTab, setActiveTab] = useState<'preview' | 'thumbnails' | 'analytics'>('preview');

  // Simulator States
  const [scenes, setScenes] = useState<Scene[]>(initialScenes);
  const [logs, setLogs] = useState<AgentLog[]>([]);
  const [isListening, setIsListening] = useState(false);
  
  // Video simulation states
  const [videoTime, setVideoTime] = useState('0:00');
  const [subtitle, setSubtitle] = useState('皆さんこんにちは！今日は最新の動画編集技術について...');
  const [currentSceneId, setCurrentSceneId] = useState('s1');
  const [isLipSyncCorrected, setIsLipSyncCorrected] = useState(false);
  const [isSilenceCut, setIsSilenceCut] = useState(false);
  const [isPlayingVideo, setIsPlayingVideo] = useState(true);

  // Animation simulation states
  const [isGeneratingAnim, setIsGeneratingAnim] = useState(false);
  const [hairSpeed, setHairSpeed] = useState(2);
  const [cameraPan, setCameraPan] = useState(false);

  // Take Control States
  const [takeControlOpen, setTakeControlOpen] = useState(false);
  const [takeControlData, setTakeControlData] = useState({
    title: '',
    details: '',
    onApprove: () => {},
  });

  // Generated thumbnails for scenario 2
  const [thumbnails, setThumbnails] = useState<{ id: string; src: string; title: string; ctr: string; selected: boolean }[]>([
    { id: 't1', src: '/thumb_one.png', title: 'AI動画編集の未来 (Cyberpunk)', ctr: '9.8% (極めて高い)', selected: true },
    { id: 't2', src: '/thumb_two.png', title: 'VibeCut デモ＆データ可視化', ctr: '8.5% (高い)', selected: false },
    { id: 't3', src: '/thumb_one.png', title: '沈黙カットの劇的ビフォーアフター', ctr: '7.2% (標準)', selected: false },
  ]);

  // Analytics report for scenario 4
  const [analyticsReport, setAnalyticsReport] = useState<{
    retentionPotential: string;
    commentsSummary: string;
    nextIdeaTitle: string;
    nextIdeaPlot: string;
    nextIdeaScript: string;
  } | null>(null);

  // Auto transition of video scenes during preview
  useEffect(() => {
    let interval: any;
    if (selectedAsset === 'video' && isPlayingVideo && activeTab === 'preview') {
      let ticks = 0;
      interval = setInterval(() => {
        ticks = (ticks + 1) % 5;
        const currentScene = scenes[ticks];
        if (currentScene) {
          // Skip cut scenes in preview
          if (currentScene.isCut) return;

          setScenes(prev => prev.map(s => ({ ...s, active: s.id === currentScene.id })));
          setCurrentSceneId(currentScene.id);
          
          // Update simulated subtitle
          if (currentScene.id === 's3') {
            setSubtitle(isLipSyncCorrected 
              ? '実は、先週リリースされたアップデートで... (AIリップシンク適用中)' 
              : '実は、昨日リリースされたアップデートで...'
            );
            setVideoTime('2:15');
          } else if (currentScene.id === 's4') {
            setSubtitle(isSilenceCut 
              ? '(沈黙カット済みセクション - スムーズな接続)' 
              : 'えーっと、次の話ですが...（不自然な沈黙 8秒）...やっぱり...'
            );
            setVideoTime('4:30');
          } else {
            setSubtitle(currentScene.content);
            setVideoTime(currentScene.start);
          }
        }
      }, 5000);
    }
    return () => clearInterval(interval);
  }, [selectedAsset, isPlayingVideo, activeTab, isLipSyncCorrected, isSilenceCut, scenes]);

  const addLog = (message: string, status: AgentLog['status'] = 'info', progress?: number) => {
    const timeString = new Date().toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const newLog: AgentLog = {
      id: Math.random().toString(),
      timestamp: timeString,
      status,
      message,
      progress
    };
    setLogs(prev => [newLog, ...prev]);
  };

  // Main input handler representing Gemini Omni Engine & Managed Agent
  const handleInstruction = (text: string) => {
    addLog(`クリエイターからの指示を受信: "${text}"`, 'info');

    // Scenario 1: Speech & Silence correction
    if (text.includes('昨日') || text.includes('先週') || text.includes('沈黙') || text.includes('カット')) {
      executeScenario1();
    }
    // Scenario 2: Highlight extraction & Thumbnail generation
    else if (text.includes('見どころ') || text.includes('ショート') || text.includes('サムネイル') || text.includes('TikTok')) {
      executeScenario2();
    }
    // Scenario 3: Animation retake
    else if (text.includes('髪') || text.includes('なびき') || text.includes('カメラ') || text.includes('パン') || text.includes('中割')) {
      executeScenario3(text);
    }
    // Scenario 4: Post-upload Analytics & Planning
    else if (text.includes('アナリティクス') || text.includes('巡回') || text.includes('次回企画') || text.includes('構成案')) {
      executeScenario4();
    }
    else {
      // Generic fallback
      addLog("指示を解析中... (Gemini Omni Engine)", "running", 20);
      setTimeout(() => {
        addLog("Gemini Omni Engine: 指示のコンテキストを理解しました。インプレイスで編集を処理します。", "done");
      }, 1500);
    }
  };

  // --- SCENARIO 1:言い間違いと言い換え & 沈黙カット ---
  const executeScenario1 = () => {
    addLog("Gemini Omni: 音声トーンの解析と言い間違い個所の検出を開始...", "running", 20);
    
    setTimeout(() => {
      addLog("Gemini Omni: 『昨日』から『先週』への言い換え音声をトーン同調合成中...", "running", 50);
    }, 1200);

    setTimeout(() => {
      addLog("Gemini Omni: 演者の口元の動き（リップシンク）のピクセル再生成中...", "running", 80);
      addLog("Managed Agent: 不自然な沈黙箇所（セクション4で合計8秒）を検出しました。", "info");
    }, 2400);

    setTimeout(() => {
      // Apply states
      setIsLipSyncCorrected(true);
      setIsSilenceCut(true);
      
      // Update scene timelines
      setScenes(prev => prev.map(s => {
        if (s.id === 's3') {
          return { ...s, title: '【AIリップシンク適用】先週公開された新機能', content: '実は、先週リリースされたアップデートで...' };
        }
        if (s.id === 's4') {
          return { ...s, isCut: true };
        }
        return s;
      }));

      // Instantly play corrected part
      setCurrentSceneId('s3');
      setSubtitle('実は、先週リリースされたアップデートで... (AIリップシンク適用中)');
      setVideoTime('2:15');

      addLog("Gemini Omni: 言い間違い修正完了。音声トーンおよび口の動きが自然に『先週』へ書き換えられました。", "done");
      addLog("Managed Agent: 不自然な沈黙部分をインプレイスでカットし、全体のテンポをアップテンポに調整しました。", "done");
    }, 3800);
  };

  // --- SCENARIO 2: 見どころ抽出とショート動画・サムネイル生成 ---
  const executeScenario2 = () => {
    setSelectedAsset('video');
    setExportPreset('tiktok');
    addLog("Managed Agent: 長尺動画からの見どころ抽出エンジンをバックグラウンドで起動...", "running", 15);

    setTimeout(() => {
      addLog("Managed Agent: 音声の盛り上がり度と表情認識に基づき、最もエンゲージメントの高い1分間（1:30〜2:30）を検知しました。", "info");
      addLog("Managed Agent: 縦型（9:16）へのオートクロップ（話者自動追尾）を実行中...", "running", 60);
    }, 1500);

    setTimeout(() => {
      addLog("Managed Agent: 縦型専用のインパクトのある字幕テロップを合成中...", "running", 85);
      addLog("Managed Agent: CTR予測に基づくサムネイル案を3パターン生成しました。", "info");
    }, 3000);

    setTimeout(() => {
      setActiveTab('thumbnails');
      addLog("Managed Agent: ショート動画およびサムネイルの作成が完了しました。ユーザーの最終確認（Take Control）を待機中...", "warning");
      
      // Open Take Control Popup automatically
      triggerTakeControl(
        "TikTok用ショート動画の公開およびサムネイルの確定",
        "AIが自動抽出したショート動画（盛り上がり区間 1分）と、想定CTR 9.8%のサムネイルをTikTokへ投稿予約します。このアクションを実行しますか？",
        () => {
          addLog("Managed Agent: TikTokへの投稿予約を完了しました。(公開日時: 本日 19:00)", "done");
          setTakeControlOpen(false);
        }
      );
    }, 4500);
  };

  // --- SCENARIO 3: アニメーション中割・彩色・リテイク ---
  const executeScenario3 = (text: string) => {
    setSelectedAsset('animation');
    
    if (text.includes('激しく') || text.includes('カメラ') || text.includes('パン')) {
      // Retake instruction
      addLog("Gemini Omni: 音声リテイク指示を解析完了。「髪のなびき」と「カメラパン」の設定を再構成中...", "running", 40);
      setTimeout(() => {
        if (text.includes('激しく')) {
          setHairSpeed(5);
        }
        if (text.includes('カメラ') || text.includes('パン')) {
          setCameraPan(true);
        }
        addLog("Gemini Omni: アニメーションのリアルタイム再生成およびカメラワークの適用が完了しました。", "done");
      }, 1800);
    } else {
      // First generation
      setIsGeneratingAnim(true);
      addLog("Managed Agent: アニメーション処理サンドボックス環境を起動...", "running", 10);
    }
  };

  // --- SCENARIO 4: アナリティクス巡回と次回企画の提案 ---
  const executeScenario4 = () => {
    addLog("Managed Agent: MCPコネクター経由でYouTube Studio / TikTok Creator Center APIに接続中...", "running", 25);

    setTimeout(() => {
      addLog("Managed Agent: 直近に公開した動画のアナリティクスデータ（視聴者維持率、離脱点、コメント128件）の回収中...", "running", 65);
    }, 1500);

    setTimeout(() => {
      addLog("Managed Agent: 分析完了。冒頭の挨拶部分での離脱率が高く、コメント欄では『AIリップシンクの仕組み』への質問が多い傾向です。", "info");
      addLog("Managed Agent: データをベースにした次回ヒット企画案プロットおよび構成スクリプトを自律作成中...", "running", 90);
    }, 3000);

    setTimeout(() => {
      setAnalyticsReport({
        retentionPotential: "冒頭の挨拶を5秒以内に短縮し、本題に入ることで視聴維持率が約15%改善する余地があります。",
        commentsSummary: "「リップシンクのズレがない」「手書きラフからここまで動くのが凄い」等の好意的なコメントと同時に、技術的な詳細を求める声が全体の42%を占めています。",
        nextIdeaTitle: "【次回ヒット確定企画】『VibeCutでリップシンクと言い間違いを自然に直す全手順』",
        nextIdeaPlot: "クリエイターが抱える「噛んだ」「言い間違えた」という編集の悩みを、AIがいかに一瞬で解決できるかを実際に操作しながら解説する実証型チュートリアル動画。",
        nextIdeaScript: "【0:00〜0:05】「動画で噛みまくってテイクを重ねていませんか？VibeCutなら一瞬です」【0:05〜0:45】実際の言い換え画面（昨日➔先週）をデモし、リップシンクの自然さを見せる。【0:45〜End】コメントの疑問に答えながら、Managed Agentの投稿自動化を紹介。"
      });
      setActiveTab('analytics');
      addLog("Managed Agent: 次回ヒット企画プロットおよびスクリプトの自律生成が完了しました。", "done");
      
      // Offer control pop up for collab draft email
      triggerTakeControl(
        "次回動画企画に伴う外部クリエイターとのコラボ打診メール送信",
        "アナリティクスデータをベースにした次回企画案に合わせ、関連分野の人気クリエイター「@TechReviewer」へのコラボ打診メール（AIによる自動下書き）を送信します。",
        () => {
          addLog("Managed Agent: @TechReviewerへのコラボ打診メールを下書きから送信しました。", "done");
          setTakeControlOpen(false);
        }
      );
    }, 4500);
  };

  const triggerTakeControl = (title: string, details: string, approveCallback: () => void) => {
    setTakeControlData({
      title,
      details,
      onApprove: approveCallback
    });
    setTakeControlOpen(true);
  };

  const handleSceneDragEnd = (draggedId: string, targetId: string) => {
    const draggedIndex = scenes.findIndex(s => s.id === draggedId);
    const targetIndex = scenes.findIndex(s => s.id === targetId);
    if (draggedIndex === -1 || targetIndex === -1) return;

    const newScenes = [...scenes];
    const [draggedScene] = newScenes.splice(draggedIndex, 1);
    newScenes.splice(targetIndex, 0, draggedScene);
    
    // Recalculate start times simply
    let accumulatedTime = 0;
    const updatedScenes = newScenes.map((s) => {
      const startMin = Math.floor(accumulatedTime / 60);
      const startSec = accumulatedTime % 60;
      const startStr = `${startMin}:${startSec < 10 ? '0' : ''}${startSec}`;
      
      const [durMin, durSec] = s.duration.split(':').map(Number);
      accumulatedTime += durMin * 60 + durSec;

      return {
        ...s,
        start: startStr
      };
    });

    setScenes(updatedScenes);
    addLog(`AIコンテキスト: シーン順序を並び替えました (${draggedScene.title} ➔ 新しい位置)`, 'info');
  };

  const handleToggleCutScene = (id: string) => {
    setScenes(prev => prev.map(s => s.id === id ? { ...s, isCut: !s.isCut } : s));
    const scene = scenes.find(s => s.id === id);
    if (scene) {
      addLog(`AIコンテキスト: シーン「${scene.title}」を編集から${scene.isCut ? '復活' : 'カット'}しました。`, 'info');
    }
  };

  return (
    <div className="flex-col w-full h-full min-h-screen">
      {/* Premium Header */}
      <header className="flex-row items-center justify-between px-6 py-4 border-b border-[var(--border-light)] bg-black/20 backdrop-blur-md">
        <div className="flex-row items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[var(--color-primary)] to-[var(--color-secondary)] flex items-center justify-center shadow-lg">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
              VibeCut <span className="text-[10px] py-0.5 px-2 bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-secondary)] text-white rounded-full font-mono font-semibold">STUDIO OMNIFLOW</span>
            </h1>
            <p className="text-[10px] text-[var(--text-muted)]">自律型映像・音声編集 & パブリッシング・エージェント</p>
          </div>
        </div>

        <div className="flex-row items-center gap-4">
          <div className="flex-row items-center gap-2 bg-white/5 border border-white/10 px-3 py-1.5 rounded-lg text-xs text-[var(--text-muted)]">
            <Bot className="w-3.5 h-3.5 text-[var(--color-secondary)]" />
            <span>AIディレクター常時接続中</span>
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse ml-1" />
          </div>
          <button 
            onClick={() => {
              setScenes(initialScenes);
              setLogs([]);
              setIsLipSyncCorrected(false);
              setIsSilenceCut(false);
              setHairSpeed(2);
              setCameraPan(false);
              setIsGeneratingAnim(false);
              setAnalyticsReport(null);
              setActiveTab('preview');
              addLog("システム状態を初期化しました。", "info");
            }}
            className="btn-premium btn-secondary py-2 px-3 text-xs flex items-center gap-1.5"
            data-tooltip="すべてのシミュレーション状態を初期化します"
            data-tooltip-bottom
          >
            <RotateCcw className="w-3.5 h-3.5" />
            状態リセット
          </button>
        </div>
      </header>

      {/* Main Workspace Workspace */}
      <main className="p-5 flex-col flex-1">
        {/* KPI Dashboard Component */}
        <KPIDashboard />

        {/* 3-Pane Layout Grid */}
        <div className="app-grid flex-1">
          
          {/* LEFT PANE: Asset & Media Source */}
          <section className="glass p-5 flex-col gap-5 overflow-y-auto">
            <div>
              <h3 className="text-xs font-semibold tracking-wider text-[var(--text-muted)] uppercase mb-3">
                メディア・ソース素材
              </h3>
              <div className="flex-col gap-3">
                {/* Asset 1: Video */}
                <div 
                  onClick={() => setSelectedAsset('video')}
                  className={`glass p-3 flex-row items-center gap-3 cursor-pointer transition-all ${
                    selectedAsset === 'video' 
                      ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/5' 
                      : 'hover:bg-white/5'
                  }`}
                  data-tooltip="AIによる動画インプレース編集のデモ素材を選択"
                >
                  <div className="w-10 h-10 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
                    <Film className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-bold text-white truncate">長尺動画(ウェビナー素材_A)</h4>
                    <span className="text-[10px] text-[var(--text-dim)]">MP4 • 1.2 GB • 6分30秒</span>
                  </div>
                </div>

                {/* Asset 2: Sketch */}
                <div 
                  onClick={() => {
                    setSelectedAsset('animation');
                    setActiveTab('preview');
                  }}
                  className={`glass p-3 flex-row items-center gap-3 cursor-pointer transition-all ${
                    selectedAsset === 'animation' 
                      ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/5' 
                      : 'hover:bg-white/5'
                  }`}
                  data-tooltip="手書き原画からの中割・彩色アニメーション生成デモ素材を選択"
                >
                  <div className="w-10 h-10 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                    <ImageIcon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-bold text-white truncate">キャラクターラフ原画_01</h4>
                    <span className="text-[10px] text-[var(--text-dim)]">PNG • 手書き線画ラフ</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-white/5 pt-4">
              <h3 className="text-xs font-semibold tracking-wider text-[var(--text-muted)] uppercase mb-3">
                書き出しプリセット (SNS)
              </h3>
              <div className="flex-col gap-2">
                <button
                  onClick={() => setExportPreset('youtube')}
                  className={`flex-row items-center justify-between p-3 rounded-lg text-xs font-medium text-left border transition-all ${
                    exportPreset === 'youtube'
                      ? 'bg-red-500/15 border-red-500/40 text-red-300'
                      : 'bg-white/5 border-white/5 text-[var(--text-muted)] hover:bg-white/10'
                  }`}
                  data-tooltip="YouTube用の16:9横型サイズで書き出します"
                >
                  <span className="flex-row items-center gap-2">
                    <Film className="w-4 h-4 text-red-500" />
                    YouTube (16:9)
                  </span>
                  {exportPreset === 'youtube' && <span className="w-1.5 h-1.5 rounded-full bg-red-500" />}
                </button>

                <button
                  onClick={() => setExportPreset('tiktok')}
                  className={`flex-row items-center justify-between p-3 rounded-lg text-xs font-medium text-left border transition-all ${
                    exportPreset === 'tiktok'
                      ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300'
                      : 'bg-white/5 border-white/5 text-[var(--text-muted)] hover:bg-white/10'
                  }`}
                  data-tooltip="TikTok・Reels向けの9:16縦型オートクロップで書き出します"
                >
                  <span className="flex-row items-center gap-2">
                    <Layers className="w-4 h-4 text-cyan-400" />
                    TikTok (9:16 縦型)
                  </span>
                  {exportPreset === 'tiktok' && <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />}
                </button>

                <button
                  onClick={() => setExportPreset('podcast')}
                  className={`flex-row items-center justify-between p-3 rounded-lg text-xs font-medium text-left border transition-all ${
                    exportPreset === 'podcast'
                      ? 'bg-purple-500/15 border-purple-500/40 text-purple-300'
                      : 'bg-white/5 border-white/5 text-[var(--text-muted)] hover:bg-white/10'
                  }`}
                  data-tooltip="映像を除外し、音声のみをMP3/M4Aで書き出します"
                >
                  <span className="flex-row items-center gap-2">
                    <Music className="w-4 h-4 text-purple-400" />
                    Podcast (音声のみ)
                  </span>
                  {exportPreset === 'podcast' && <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />}
                </button>
              </div>
            </div>

            <div className="border-t border-white/5 pt-4 mt-auto">
              <div className="p-3.5 rounded-xl bg-purple-950/15 border border-purple-500/10 text-xs">
                <div className="flex-row items-center gap-2 text-purple-300 font-bold mb-1">
                  <Lock className="w-3.5 h-3.5" />
                  <span>Sandbox Privacy Guard</span>
                </div>
                <p className="text-[10px] text-[var(--text-dim)] leading-relaxed">
                  独自の音声声質および手書きキャラクター等のアセットデータは、隔離されたLinuxクラウド環境でのみ処理され、外部への学習流出を防ぎます。
                </p>
              </div>
            </div>
          </section>

          {/* CENTER PANE: Omni Studio Canvas */}
          <section className="flex-col gap-4">
            
            {/* Canvas tabs */}
            <div className="flex-row gap-2 border-b border-white/5 pb-1">
              <button 
                onClick={() => setActiveTab('preview')}
                className={`py-2 px-4 text-xs font-semibold border-b-2 transition-all ${
                  activeTab === 'preview'
                    ? 'border-[var(--color-primary)] text-white'
                    : 'border-transparent text-[var(--text-dim)] hover:text-white'
                }`}
              >
                プレビュー・エディタ
              </button>
              <button 
                onClick={() => setActiveTab('thumbnails')}
                className={`py-2 px-4 text-xs font-semibold border-b-2 transition-all flex items-center gap-1.5 ${
                  activeTab === 'thumbnails'
                    ? 'border-[var(--color-primary)] text-white'
                    : 'border-transparent text-[var(--text-dim)] hover:text-white'
                }`}
              >
                見どころ・サムネイル
                {activeTab !== 'thumbnails' && thumbnails.some(t => t.selected) && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-secondary)]" />
                )}
              </button>
              <button 
                onClick={() => setActiveTab('analytics')}
                className={`py-2 px-4 text-xs font-semibold border-b-2 transition-all flex items-center gap-1.5 ${
                  activeTab === 'analytics'
                    ? 'border-[var(--color-primary)] text-white'
                    : 'border-transparent text-[var(--text-dim)] hover:text-white'
                }`}
              >
                反応分析＆次回企画
                {analyticsReport && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)]" />
                )}
              </button>
            </div>

            {/* Canvas Content Rendering */}
            <div className="glass p-4 flex-col flex-1 min-h-[350px] justify-between">
              
              {/* TAB 1: Preview Editor */}
              {activeTab === 'preview' && (
                <div className="flex-col gap-4 h-full justify-between">
                  {selectedAsset === 'video' ? (
                    // Video player mockup
                    <div className="flex-col gap-4 flex-1 justify-between">
                      <div className="relative rounded-xl border border-white/5 overflow-hidden bg-black aspect-video flex items-center justify-center group shadow-2xl">
                        {/* Simulated Auto crop frame when vertical preset selected */}
                        {exportPreset === 'tiktok' && (
                          <div className="absolute inset-y-0 w-[30%] border-2 border-dashed border-[var(--color-secondary)] bg-cyan-500/5 flex flex-col justify-between p-2 pointer-events-none animate-pulse">
                            <span className="text-[8px] bg-cyan-500 text-black px-1 py-0.5 rounded font-mono font-bold self-start">話者追尾枠 9:16</span>
                            <div className="w-2 h-2 rounded-full bg-cyan-400 self-center animate-ping" />
                            <span className="text-[8px] text-cyan-300 self-end font-semibold">AUTOCROP ACTIVE</span>
                          </div>
                        )}

                        {/* Video simulation visuals */}
                        <div className="flex-col items-center justify-center text-center p-6 select-none">
                          <div className="w-16 h-16 rounded-full bg-purple-500/20 border border-purple-500/40 flex items-center justify-center mb-3">
                            <Bot className={`w-8 h-8 text-[var(--color-primary)] ${isPlayingVideo ? 'animate-bounce' : ''}`} />
                          </div>
                          <span className="text-[11px] font-mono text-[var(--text-dim)] uppercase tracking-wider block mb-1">
                            {exportPreset === 'tiktok' ? 'AUTOTRACKING 9:16 CLIPPED' : 'OMNIFLOW PREVIEW'}
                          </span>
                          <span className="text-sm font-bold text-white mb-2 block">
                            {scenes.find(s => s.id === currentSceneId)?.title}
                          </span>
                          
                          {/* Face simulation graphic */}
                          <div className="flex items-center gap-4 mt-2">
                            <div className="flex-col items-center">
                              <div className="w-8 h-8 rounded-full border-2 border-[var(--color-secondary)] flex items-center justify-center">
                                <div className={`w-3 h-3 bg-[var(--color-secondary)] rounded-full ${isPlayingVideo ? 'animate-ping' : ''}`} />
                              </div>
                              <span className="text-[8px] text-[var(--text-muted)] mt-1 font-mono">
                                {isLipSyncCorrected ? 'LIP-SYNC: FIXED' : 'LIP-SYNC: ROUGH'}
                              </span>
                            </div>
                            <div className="flex-col items-center">
                              <span className="text-xs px-2 py-1 bg-white/5 border border-white/10 rounded font-mono text-white">
                                {videoTime}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Subtitle Bar Overlay */}
                        <div className="absolute bottom-4 inset-x-6 bg-black/80 backdrop-blur-sm border border-white/10 p-3 rounded-lg text-center">
                          <p className="text-xs font-semibold text-white tracking-wide">
                            {subtitle}
                          </p>
                        </div>
                      </div>

                      {/* Video Player Mock Controls */}
                      <div className="flex-row items-center justify-between bg-white/5 border border-white/10 px-4 py-2.5 rounded-lg">
                        <button 
                          onClick={() => setIsPlayingVideo(!isPlayingVideo)}
                          className="btn-premium py-1 px-3 text-xs flex items-center gap-1.5"
                          data-tooltip="プレビュー動画の再生・一時停止を切り替えます"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          {isPlayingVideo ? '一時停止' : '再生'}
                        </button>
                        <div className="flex-row items-center gap-2 text-xs text-[var(--text-muted)] font-mono">
                          <span>Timeline Block:</span>
                          <span className="text-white font-bold uppercase">{currentSceneId}</span>
                        </div>
                      </div>

                      {/* Timeline component */}
                      <SceneTimeline
                        scenes={scenes}
                        onSceneSelect={(id) => {
                          const s = scenes.find(x => x.id === id);
                          if (s) {
                            setCurrentSceneId(s.id);
                            setSubtitle(s.content);
                            setVideoTime(s.start);
                          }
                        }}
                        onSceneDragEnd={handleSceneDragEnd}
                        onToggleCutScene={handleToggleCutScene}
                      />
                    </div>
                  ) : (
                    // Animation Studio
                    <AnimationStudio
                      isGenerating={isGeneratingAnim}
                      onGenerationComplete={() => {
                        setIsGeneratingAnim(false);
                        addLog("Managed Agent: アニメーションの中割＆彩色生成が成功しました。高密度60fpsで出力中。", "done");
                      }}
                      hairWavingSpeed={hairSpeed}
                      cameraPan={cameraPan}
                    />
                  )}
                </div>
              )}

              {/* TAB 2: Highlight Extract & Thumbnails */}
              {activeTab === 'thumbnails' && (
                <div className="flex-col gap-4 h-full justify-between">
                  <div className="flex-row items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-white">AI抽出見どころショート & サムネイル自動生成</h3>
                      <p className="text-[11px] text-[var(--text-muted)]">過去のエンゲージメントからCTRが高くなるデザイン案を予測提示します。</p>
                    </div>
                    <button 
                      onClick={() => {
                        triggerTakeControl(
                          "YouTube / TikTokへのショート動画の同時予約公開",
                          "現在選択されているサムネイル（CTR 9.8%予測）とショート動画を投稿予約します。",
                          () => {
                            addLog("Managed Agent: 複数プラットフォームへのマルチ投稿予約を完了しました。", "done");
                            setTakeControlOpen(false);
                          }
                        );
                      }}
                      className="btn-premium text-xs flex items-center gap-1.5"
                      data-tooltip="選択したサムネイルとショート動画の投稿予約プロセスを実行します"
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                      Take Control 投稿確定
                    </button>
                  </div>

                  {/* Generated Thumbnails carousels / grid */}
                  <div className="grid grid-cols-3 gap-4 my-2">
                    {thumbnails.map((t) => (
                      <div 
                        key={t.id}
                        onClick={() => {
                          setThumbnails(prev => prev.map(item => ({ ...item, selected: item.id === t.id })));
                          addLog(`サムネイルを確定案「${t.title}」に切り替えました。`, 'info');
                        }}
                        className={`glass overflow-hidden cursor-pointer transition-all ${
                          t.selected ? 'border-[var(--color-secondary)] bg-[var(--color-secondary)]/5 shadow-[0_0_15px_rgba(6,182,212,0.15)]' : 'hover:bg-white/5'
                        }`}
                      >
                        <div className="aspect-video relative overflow-hidden bg-black">
                          <img 
                            src={t.src} 
                            alt={t.title}
                            className="w-full h-full object-cover" 
                          />
                          <div className="absolute top-2 right-2 bg-black/60 px-1.5 py-0.5 rounded text-[9px] font-mono font-bold text-white border border-white/10">
                            CTR予測: {t.ctr}
                          </div>
                        </div>
                        <div className="p-3">
                          <h4 className="text-xs font-bold text-white truncate">{t.title}</h4>
                          <span className="text-[9px] text-[var(--text-dim)]">CTR改善予測モデル適用済</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* 9:16 Video preview panel */}
                  <div className="glass p-4 bg-black/40 flex-row gap-4 items-center">
                    <div className="w-16 h-24 rounded bg-gradient-to-tr from-cyan-950 to-purple-950 border border-white/10 flex items-center justify-center shrink-0">
                      <Layers className="w-6 h-6 text-[var(--color-secondary)] animate-pulse" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white">縦型(9:16) 見どころ切り出しクリップ</h4>
                      <p className="text-[10px] text-[var(--text-muted)] mb-2">
                        シーン2 (VibeCut機能紹介 1分) を切り出し、話者を検知して自動追尾。ダイナミックテロップが自動追加されています。
                      </p>
                      <span className="badge badge-aqua font-mono text-[9px] font-bold">話者自動追尾クロップ済み</span>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: Analytics Report & Next Idea */}
              {activeTab === 'analytics' && (
                <div className="flex-col gap-4 h-full justify-between">
                  <div className="flex-row items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-white">24時間アナリティクス自動巡回 ＆ 次回企画生成</h3>
                      <p className="text-[11px] text-[var(--text-muted)]">YouTube StudioやTikTok Creator Centerから回収されたデータを基にした自動分析。</p>
                    </div>
                    <button 
                      onClick={() => {
                        triggerTakeControl(
                          "次回企画スクリプトの承認とコラボ打診メール送信",
                          "次回企画「VibeCutでリップシンクと噛み修正を自然に行う手順」の台本スクリプトを確定し、共同制作者へのコラボ打診（下書きメール自動送信）を実行します。",
                          () => {
                            addLog("Managed Agent: コラボ打診メールを自動送信しました。", "done");
                            setTakeControlOpen(false);
                          }
                        );
                      }}
                      className="btn-premium text-xs flex items-center gap-1.5"
                      data-tooltip="次回企画案を承認し、コラボ下書きメールを送信します"
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                      Take Control 企画確定
                    </button>
                  </div>

                  {analyticsReport ? (
                    <div className="flex-col gap-3 overflow-y-auto max-h-[220px] pr-1">
                      {/* Analysis Block */}
                      <div className="grid grid-cols-2 gap-3">
                        <div className="glass p-3.5 bg-black/40">
                          <span className="text-[10px] text-[var(--color-accent)] font-semibold uppercase tracking-wider block mb-1">離脱ポイントと視聴維持率ポテンシャル</span>
                          <p className="text-xs text-white leading-relaxed">{analyticsReport.retentionPotential}</p>
                        </div>
                        <div className="glass p-3.5 bg-black/40">
                          <span className="text-[10px] text-[var(--color-secondary)] font-semibold uppercase tracking-wider block mb-1">コメント傾向のAI分類抽出</span>
                          <p className="text-xs text-white leading-relaxed">{analyticsReport.commentsSummary}</p>
                        </div>
                      </div>

                      {/* Next Proposal Block */}
                      <div className="glass p-4 border-[var(--border-active)] bg-[var(--color-primary)]/5">
                        <div className="flex-row items-center gap-2 mb-2">
                          <span className="text-[10px] bg-[var(--color-primary)]/20 text-[var(--color-primary)] px-2 py-0.5 rounded font-bold font-mono">NEXT IDEA</span>
                          <h4 className="text-xs font-bold text-white">{analyticsReport.nextIdeaTitle}</h4>
                        </div>
                        <div className="flex-col gap-2 mt-1">
                          <div>
                            <span className="text-[10px] text-[var(--text-dim)] uppercase font-semibold">企画のプロット案:</span>
                            <p className="text-xs text-[var(--text-muted)] mt-0.5">{analyticsReport.nextIdeaPlot}</p>
                          </div>
                          <div className="border-t border-white/5 pt-2 mt-1">
                            <span className="text-[10px] text-[var(--text-dim)] uppercase font-semibold">構成スクリプト案:</span>
                            <p className="text-xs font-mono text-[var(--text-muted)] bg-black/30 p-2.5 rounded mt-1 leading-relaxed whitespace-pre-line border border-white/5">
                              {analyticsReport.nextIdeaScript}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex-col items-center justify-center text-center py-20">
                      <Bot className="w-10 h-10 text-[var(--text-dim)] mb-3 animate-pulse" />
                      <h4 className="text-sm font-bold text-white mb-1">巡回データがありません</h4>
                      <p className="text-xs text-[var(--text-muted)] max-w-sm">
                        右ペインのAIディレクターで「アナリティクス巡回＆次回企画」を実行するか、音声で指示を出して巡回をトリガーしてください。
                      </p>
                    </div>
                  )}
                </div>
              )}

            </div>
          </section>

          {/* RIGHT PANE: AI Director & Processing Log */}
          <section className="flex-col gap-4">
            {/* Waveform Input component */}
            <WaveformIndicator
              onSendInstruction={handleInstruction}
              isListening={isListening}
              setIsListening={setIsListening}
            />

            {/* Agent processing log component */}
            <AgentLogs logs={logs} />
          </section>

        </div>
      </main>

      {/* Governance Take Control Popup Component */}
      <TakeControlPopup
        isOpen={takeControlOpen}
        actionTitle={takeControlData.title}
        actionDetails={takeControlData.details}
        onApprove={takeControlData.onApprove}
        onReject={() => {
          addLog("Take Control: アクションはユーザーによって却下されました。", "warning");
          setTakeControlOpen(false);
        }}
      />
    </div>
  );
}
