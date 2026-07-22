/**
 * 图片查看器组件
 */

import { useState, useRef, useEffect, useCallback } from 'react';
import {
  ZoomIn,
  ZoomOut,
  RotateCw,
  Download,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import { cn } from '@/utils';

interface ImageViewerProps {
  src: string;
  alt?: string;
  className?: string;
  onClose?: () => void;
}

export function ImageViewer({ src, alt = 'Image', className, onClose }: ImageViewerProps) {
  const [scale, setScale] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const dragStartPos = useRef({ x: 0, y: 0 });

  // 处理图片加载完成
  const handleImageLoad = () => {
    setImageLoaded(true);
    // 重置状态
    setScale(1);
    setRotation(0);
    setPosition({ x: 0, y: 0 });
  };

  // 处理图片加载失败
  const handleImageError = () => {
    setImageError(true);
    setImageLoaded(false);
  };

  // 缩放
  const handleZoomIn = () => {
    setScale((prev) => Math.min(prev + 0.25, 5));
  };

  const handleZoomOut = () => {
    setScale((prev) => Math.max(prev - 0.25, 0.25));
  };

  const handleZoomReset = () => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
  };

  // 旋转
  const handleRotate = () => {
    setRotation((prev) => (prev + 90) % 360);
  };

  // 全屏切换
  const handleFullscreen = () => {
    if (!containerRef.current) return;

    if (!isFullscreen) {
      containerRef.current.requestFullscreen?.();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.();
      setIsFullscreen(false);
    }
  };

  // 监听全屏变化
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  // 拖拽处理
  const handleMouseDown = (e: React.MouseEvent) => {
    if (scale > 1) {
      setIsDragging(true);
      dragStartPos.current = {
        x: e.clientX - position.x,
        y: e.clientY - position.y,
      };
    }
  };

  const handleMouseMove = useCallback(
    (e: React.MouseEvent | MouseEvent) => {
      if (isDragging && scale > 1) {
        setPosition({
          x: e.clientX - dragStartPos.current.x,
          y: e.clientY - dragStartPos.current.y,
        });
      }
    },
    [isDragging, scale]
  );

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // 键盘快捷键
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && onClose) {
        onClose();
      } else if (e.key === '+' || e.key === '=') {
        handleZoomIn();
      } else if (e.key === '-' || e.key === '_') {
        handleZoomOut();
      } else if (e.key === 'r') {
        handleRotate();
      } else if (e.key === '0') {
        handleZoomReset();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // 滚轮缩放
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    setScale((prev) => Math.max(0.25, Math.min(5, prev + delta)));
  };

  // 下载图片
  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = src;
    link.download = alt || 'image';
    link.click();
  };

  if (imageError) {
    return (
      <div className={cn('flex items-center justify-center bg-gray-100', className)}>
        <div className="text-center text-gray-500">
          <svg className="h-12 w-12 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
          <p>图片加载失败</p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={cn('relative overflow-hidden bg-gray-900', className)}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      {/* 图片容器 */}
      <div
        className="flex items-center justify-center w-full h-full overflow-hidden"
        onWheel={handleWheel}
      >
        <img
          ref={imageRef}
          src={src}
          alt={alt}
          className={cn(
            'max-w-full max-h-full object-contain transition-transform select-none',
            isDragging && 'cursor-grabbing',
            !isDragging && scale > 1 && 'cursor-grab',
            scale === 1 && 'cursor-default'
          )}
          style={{
            transform: `scale(${scale}) rotate(${rotation}deg) translate(${position.x / scale}px, ${position.y / scale}px)`,
          }}
          onLoad={handleImageLoad}
          onError={handleImageError}
          onMouseDown={handleMouseDown}
          draggable={false}
        />
      </div>

      {/* 加载状态 */}
      {!imageLoaded && !imageError && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-900/50">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-blue-600" />
        </div>
      )}

      {/* 工具栏 */}
      {imageLoaded && (
        <>
          {/* 缩放指示 */}
          <div className="absolute top-4 left-4 bg-black/50 backdrop-blur-sm text-white text-sm px-3 py-1.5 rounded-md">
            {Math.round(scale * 100)}%
          </div>

          {/* 工具按钮 */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-black/50 backdrop-blur-sm rounded-lg px-2 py-2">
            <button
              onClick={handleZoomOut}
              className="p-2 text-white hover:bg-white/10 rounded-md transition-colors"
              title="缩小"
            >
              <ZoomOut className="h-5 w-5" />
            </button>
            <button
              onClick={handleZoomReset}
              className="p-2 text-white hover:bg-white/10 rounded-md transition-colors"
              title="重置"
            >
              <span className="text-sm font-medium">1:1</span>
            </button>
            <button
              onClick={handleZoomIn}
              className="p-2 text-white hover:bg-white/10 rounded-md transition-colors"
              title="放大"
            >
              <ZoomIn className="h-5 w-5" />
            </button>
            <div className="w-px h-6 bg-white/20" />
            <button
              onClick={handleRotate}
              className="p-2 text-white hover:bg-white/10 rounded-md transition-colors"
              title="旋转"
            >
              <RotateCw className="h-5 w-5" />
            </button>
            <button
              onClick={handleFullscreen}
              className="p-2 text-white hover:bg-white/10 rounded-md transition-colors"
              title={isFullscreen ? '退出全屏' : '全屏'}
            >
              {isFullscreen ? (
                <Minimize2 className="h-5 w-5" />
              ) : (
                <Maximize2 className="h-5 w-5" />
              )}
            </button>
            <button
              onClick={handleDownload}
              className="p-2 text-white hover:bg-white/10 rounded-md transition-colors"
              title="下载"
            >
              <Download className="h-5 w-5" />
            </button>
          </div>

          {/* 关闭按钮 */}
          {onClose && (
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 bg-black/50 backdrop-blur-sm text-white hover:bg-white/10 rounded-md transition-colors"
              title="关闭 (ESC)"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}

          {/* 快捷键提示 */}
          <div className="absolute top-4 right-16 bg-black/50 backdrop-blur-sm text-white text-xs px-3 py-1.5 rounded-md">
            滚轮缩放 • 拖拽移动 • R旋转
          </div>
        </>
      )}
    </div>
  );
}
