import React, { useState } from 'react';
import { Play, GripVertical, VolumeX, EyeOff } from 'lucide-react';

export interface Scene {
  id: string;
  title: string;
  type: 'opening' | 'product' | 'talk' | 'ending';
  duration: string;
  start: string;
  content: string;
  active: boolean;
  isCut?: boolean;
}

interface SceneTimelineProps {
  scenes: Scene[];
  onSceneSelect: (id: string) => void;
  onSceneDragEnd: (draggedId: string, targetId: string) => void;
  onToggleCutScene: (id: string) => void;
}

export const SceneTimeline: React.FC<SceneTimelineProps> = ({
  scenes,
  onSceneSelect,
  onSceneDragEnd,
  onToggleCutScene,
}) => {
  const [draggedId, setDraggedId] = useState<string | null>(null);

  const handleDragStart = (e: React.DragEvent, id: string) => {
    setDraggedId(id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    if (draggedId && draggedId !== targetId) {
      onSceneDragEnd(draggedId, targetId);
    }
    setDraggedId(null);
  };

  const getTypeBadgeColor = (type: Scene['type']) => {
    switch (type) {
      case 'opening': return 'badge-purple';
      case 'product': return 'badge-aqua';
      case 'talk': return 'badge-rose';
      case 'ending': return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
    }
  };

  const getTypeLabel = (type: Scene['type']) => {
    switch (type) {
      case 'opening': return 'オープニング';
      case 'product': return '商品紹介';
      case 'talk': return '雑談・解説';
      case 'ending': return 'エンディング';
    }
  };

  return (
    <div className="flex flex-col gap-3 h-full">
      <div className="flex items-center justify-between px-1">
        <h3 className="text-sm font-semibold tracking-wide text-[var(--text-muted)] uppercase">
          AIコンテキスト・シーンブロック
        </h3>
        <span className="text-xs text-[var(--text-dim)]">ドラッグで順序変更 / クリックで再生</span>
      </div>

      <div className="flex flex-col gap-3 overflow-y-auto pr-1 max-h-[140px]">
        {scenes.map((scene) => (
          <div
            key={scene.id}
            draggable={!scene.isCut}
            onDragStart={(e) => handleDragStart(e, scene.id)}
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, scene.id)}
            onClick={() => !scene.isCut && onSceneSelect(scene.id)}
            className={`scene-block ${scene.type} ${scene.active ? 'active glow-active' : ''} ${
              scene.isCut ? 'opacity-30 border-dashed border-red-500/30 scale-95 origin-center pointer-events-none' : ''
            } transition-all duration-300 flex items-center justify-between p-4 cursor-pointer`}
            style={{
              maxHeight: scene.isCut ? '50px' : '150px',
              margin: scene.isCut ? '2px 0' : '',
            }}
          >
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <div className="cursor-grab text-[var(--text-dim)] hover:text-white transition-colors">
                <GripVertical className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                  <span className={`badge ${getTypeBadgeColor(scene.type)}`}>
                    {getTypeLabel(scene.type)}
                  </span>
                  <span className="text-[11px] font-mono text-[var(--text-dim)]">
                    {scene.start} ({scene.duration})
                  </span>
                  {scene.isCut && (
                    <span className="text-[10px] bg-red-500/20 text-red-400 px-1.5 py-0.5 rounded border border-red-500/30 flex items-center gap-1 font-semibold">
                      <VolumeX className="w-3 h-3" /> 沈黙カット済
                    </span>
                  )}
                </div>
                <h4 className="text-sm font-semibold truncate text-[var(--text-main)] mb-1">
                  {scene.title}
                </h4>
                {!scene.isCut && (
                  <p className="text-xs text-[var(--text-muted)] line-clamp-1 italic">
                    "{scene.content}"
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 ml-3">
              {scene.active && !scene.isCut && (
                <div className="w-6 h-6 rounded-full bg-[var(--color-secondary)]/20 border border-[var(--color-secondary)] flex items-center justify-center text-[var(--color-secondary)]">
                  <Play className="w-3 h-3 fill-current" />
                </div>
              )}
              {!scene.isCut && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleCutScene(scene.id);
                  }}
                  className="p-1.5 rounded bg-white/5 border border-white/10 text-[var(--text-muted)] hover:text-red-400 hover:border-red-500/30 transition-all"
                  data-tooltip="このシーンを動画からカットします"
                >
                  <EyeOff className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
