/**
 * 图片对比组件
 * 支持双图对比、叠加模式、多图网格
 */

import { useState, useRef, useCallback, useEffect } from 'react';
import {
  Columns,
  Layers,
  Grid3x3,
  ZoomIn,
  ZoomOut,
  RotateCw,
  Download,
  Maximize2,
  Minimize2,
  Settings,
  ChevronDown,
  SlidersHorizontal,
} from 'lucide-react';
import { cn } from '@/utils';

export type CompareMode = 'side-by-side' | 'overlay' | 'grid';

export interface ImageSource {
  id: string;
  url: string;
  label?: string;
}

interface ImageCompareProps {
  images: ImageSource[];
  mode?: CompareMode;
  className?: string;
  onClose?: () => void;
}

interface ZoomState {
  scale: number;
  position: { x: number; y: number };
}

// 双图对比组件
function SideBySideCompare({ images, zoom, onZoomChange }: {
  images: ImageSource[];
  zoom: { left: ZoomState; right: ZoomState };
  onZoomChange: (side: 'left' | 'right', state: ZoomState) => void;
}) {
  const [syncZoom, setSyncZoom] = useState(true);

  const handleZoom = (side: 'left' | 'right', delta: number) => {
    const newScale = Math.max(0.25, Math.min(5, zoom[side].scale + delta));
    onZoomChange(side, { ...zoom[side], scale: newScale });

    if (syncZoom) {
      const otherSide = side === 'left' ? 'right' : 'left';
      onZoomChange(otherSide, { ...zoom[otherSide], scale: newScale });
    }
  };

  return (
    <div className="flex h-full">
      {images.slice(0, 2).map((img, idx) => (
        <div key={img.id} className="flex-1 relative border-r border-white/10 last:border-r-0">
          <ImageView
            src={img.url}
            label={img.label}
            scale={zoom[idx === 0 ? 'left' : 'right'].scale}
            position={zoom[idx === 0 ? 'left' : 'right'].position}
            onPositionChange={(pos) => onZoomChange(idx === 0 ? 'left' : 'right', {
              ...zoom[idx === 0 ? 'left' : 'right'],
              position: pos
            })}
            onZoom={(delta) => handleZoom(idx === 0 ? 'left' : 'right', delta)}
          />
        </div>
      ))}
    </div>
  );
}

// 叠加对比组件
function OverlayCompare({ images, zoom, onZoomChange }: {
  images: ImageSource[];
  zoom: ZoomState;
  onZoomChange: (state: ZoomState) => void;
}) {
  const [opacity, setOpacity] = useState(50);
  const [sliderPosition, setSliderPosition] = useState(50);

  return (
    <div className="relative h-full">
      {/* 底图 */}
      <div className="absolute inset-0">
        <ImageView
          src={images[0]?.url || ''}
          label={images[0]?.label}
          scale={zoom.scale}
          position={zoom.position}
          onPositionChange={(pos) => onZoomChange({ ...zoom, position: pos })}
          onZoom={(delta) => onZoomChange({ ...zoom, scale: Math.max(0.25, Math.min(5, zoom.scale + delta)) })}
        />
      </div>

      {/* 叠加图 */}
      <div
        className="absolute inset-0"
        style={{ clipPath: `inset(0 0 0 ${sliderPosition}%)` }}
      >
        <ImageView
          src={images[1]?.url || ''}
          label={images[1]?.label}
          scale={zoom.scale}
          position={zoom.position}
          showLabel={false}
          onPositionChange={(pos) => onZoomChange({ ...zoom, position: pos })}
          onZoom={(delta) => onZoomChange({ ...zoom, scale: Math.max(0.25, Math.min(5, zoom.scale + delta)) })}
        />
      </div>

      {/* 滑块控制 */}
      <div
        className="absolute top-0 bottom-0 w-1 bg-white cursor-ew-resize z-10"
        style={{ left: `${sliderPosition}%` }}
        onMouseMove={(e) => {
          const rect = e.currentTarget.parentElement?.getBoundingClientRect();
          if (rect) {
            const pos = ((e.clientX - rect.left) / rect.width) * 100;
            setSliderPosition(Math.max(0, Math.min(100, pos)));
          }
        }}
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-white rounded-full shadow-lg flex items-center justify-center">
          <Columns className="h-4 w-4 text-gray-700" />
        </div>
      </div>
    </div>
  );
}

// 网格对比组件
function GridCompare({ images, zoom, onZoomChange }: {
  images: ImageSource[];
  zoom: ZoomState;
  onZoomChange: (state: ZoomState) => void;
}) {
  const gridSize = images.length <= 4 ? 2 : images.length <= 9 ? 3 : 4;

  return (
    <div
      className="h-full grid gap-0"
      style={{
        gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
        gridTemplateRows: `repeat(${Math.ceil(images.length / gridSize)}, 1fr)`
      }}
    >
      {images.map((img) => (
        <div key={img.id} className="relative border border-white/10 overflow-hidden">
          <ImageView
            src={img.url}
            label={img.label}
            scale={zoom.scale}
            position={zoom.position}
            onPositionChange={(pos) => onZoomChange({ ...zoom, position: pos })}
            onZoom={(delta) => onZoomChange({ ...zoom, scale: Math.max(0.25, Math.min(5, zoom.scale + delta)) })}
          />
        </div>
      ))}
    </div>
  );
}

// 单图查看组件
interface ImageViewProps {
  src: string;
  label?: string;
  scale: number;
  position: { x: number; y: number };
  showLabel?: boolean;
  onPositionChange: (position: { x: number; y: number }) => void;
  onZoom: (delta: number) => void;
}

function ImageView({ src, label, scale, position, showLabel = true, onPositionChange, onZoom }: ImageViewProps) {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartPos = useRef({ x: 0, y: 0 });

  const handleMouseDown = (e: React.MouseEvent) => {
    if (scale > 1) {
      setIsDragging(true);
      dragStartPos.current = {
        x: e.clientX - position.x,
        y: e.clientY - position.y,
      };
    }
  };

  const handleMouseMove = useCallback((e: React.MouseEvent | MouseEvent) => {
    if (isDragging && scale > 1) {
      onPositionChange({
        x: e.clientX - dragStartPos.current.x,
        y: e.clientY - dragStartPos.current.y,
      });
    }
  }, [isDragging, scale, position, onPositionChange]);

  const handleMouseUp = () => setIsDragging(false);

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    onZoom(delta);
  };

  if (error) {
    return (
      <div className="flex items-center justify-center h-full bg-gray-800">
        <p className="text-gray-400">图片加载失败</p>
      </div>
    );
  }

  return (
    <div
      className="relative w-full h-full bg-gray-900 overflow-hidden"
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onWheel={handleWheel}
    >
      <img
        src={src}
        alt={label || 'Compare image'}
        className={cn(
          'max-w-full max-h-full object-contain transition-transform select-none',
          isDragging && 'cursor-grabbing',
          !isDragging && scale > 1 && 'cursor-grab',
          scale === 1 && 'cursor-default'
        )}
        style={{
          transform: `scale(${scale}) translate(${position.x / scale}px, ${position.y / scale}px)`,
        }}
        onLoad={() => setLoaded(true)}
        onError={() => setError(true)}
        onMouseDown={handleMouseDown}
        draggable={false}
      />

      {!loaded && !error && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-900/50">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-blue-600" />
        </div>
      )}

      {showLabel && label && loaded && (
        <div className="absolute top-4 left-4 bg-black/50 backdrop-blur-sm text-white text-sm px-3 py-1.5 rounded-md">
          {label}
        </div>
      )}
    </div>
  );
}

// 模式选择下拉菜单
function ModeSelector({ mode, onChange }: { mode: CompareMode; onChange: (mode: CompareMode) => void }) {
  const [isOpen, setIsOpen] = useState(false);

  const modes: { value: CompareMode; label: string; icon: React.ElementType }[] = [
    { value: 'side-by-side', label: '双图对比', icon: Columns },
    { value: 'overlay', label: '叠加对比', icon: Layers },
    { value: 'grid', label: '网格对比', icon: Grid3x3 },
  ];

  const currentMode = modes.find((m) => m.value === mode);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 bg-black/50 backdrop-blur-sm text-white rounded-md hover:bg-white/10 transition-colors"
      >
        {currentMode && <currentMode.icon className="h-4 w-4" />}
        <span className="text-sm">{currentMode?.label}</span>
        <ChevronDown className={cn('h-4 w-4 transition-transform', isOpen && 'rotate-180')} />
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0" onClick={() => setIsOpen(false)} />
          <div className="absolute bottom-full left-0 mb-2 bg-gray-800 rounded-lg shadow-xl py-1 min-w-[150px] z-50">
            {modes.map((m) => (
              <button
                key={m.value}
                onClick={() => {
                  onChange(m.value);
                  setIsOpen(false);
                }}
                className={cn(
                  'w-full flex items-center gap-2 px-4 py-2 text-sm transition-colors',
                  mode === m.value ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-white/10'
                )}
              >
                <m.icon className="h-4 w-4" />
                {m.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// 主组件
export function ImageCompare({ images, mode = 'side-by-side', className, onClose }: ImageCompareProps) {
  const [compareMode, setCompareMode] = useState<CompareMode>(mode);
  const [sideBySideZoom, setSideBySideZoom] = useState({
    left: { scale: 1, position: { x: 0, y: 0 } },
    right: { scale: 1, position: { x: 0, y: 0 } },
  });
  const [overlayZoom, setOverlayZoom] = useState({ scale: 1, position: { x: 0, y: 0 } });
  const [gridZoom, setGridZoom] = useState({ scale: 1, position: { x: 0, y: 0 } });

  // 重置缩放
  const handleResetZoom = () => {
    setSideBySideZoom({
      left: { scale: 1, position: { x: 0, y: 0 } },
      right: { scale: 1, position: { x: 0, y: 0 } },
    });
    setOverlayZoom({ scale: 1, position: { x: 0, y: 0 } });
    setGridZoom({ scale: 1, position: { x: 0, y: 0 } });
  };

  // 根据模式渲染
  const renderContent = () => {
    switch (compareMode) {
      case 'side-by-side':
        return images.length >= 2 ? (
          <SideBySideCompare images={images} zoom={sideBySideZoom} onZoomChange={(side, state) =>
            setSideBySideZoom((prev) => ({ ...prev, [side]: state }))
          } />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-400">
            需要至少2张图片才能进行双图对比
          </div>
        );

      case 'overlay':
        return images.length >= 2 ? (
          <OverlayCompare images={images} zoom={overlayZoom} onZoomChange={setOverlayZoom} />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-400">
            需要至少2张图片才能进行叠加对比
          </div>
        );

      case 'grid':
        return images.length >= 2 ? (
          <GridCompare images={images} zoom={gridZoom} onZoomChange={setGridZoom} />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-400">
            需要至少2张图片才能进行网格对比
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className={cn('relative h-full bg-gray-900', className)}>
      {/* 内容区域 */}
      {renderContent()}

      {/* 顶部工具栏 */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-3 bg-black/50 backdrop-blur-sm rounded-lg px-3 py-2">
        <ModeSelector mode={compareMode} onChange={setCompareMode} />

        <div className="w-px h-6 bg-white/20" />

        <button
          onClick={handleResetZoom}
          className="p-2 text-white hover:bg-white/10 rounded-md transition-colors"
          title="重置视图"
        >
          <span className="text-sm font-medium">1:1</span>
        </button>

        <div className="w-px h-6 bg-white/20" />

        <div className="text-white text-sm">
          {images.length} 张图片
        </div>
      </div>

      {/* 关闭按钮 */}
      {onClose && (
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 bg-black/50 backdrop-blur-sm text-white hover:bg-white/10 rounded-md transition-colors"
          title="关闭"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  );
}

// 快捷方式导出单图查看器
export function SingleImageCompare({ images, onClose }: { images: ImageSource[]; onClose?: () => void }) {
  return <ImageCompare images={images} mode="side-by-side" onClose={onClose} />;
}
