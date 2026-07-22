/**
 * 3D 标注点渲染组件
 * 在 Three.js 场景中渲染标注点
 */

import { useRef, useEffect, useState } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { X, Edit3 } from 'lucide-react';
import { cn } from '@/utils';
import type { Annotation } from './AnnotationTools';

interface AnnotationMarkerProps {
  annotation: Annotation;
  onDelete?: (id: string) => void;
  onEdit?: (id: string, content: string) => void;
  selected?: boolean;
  onSelect?: (id: string) => void;
}

function AnnotationMarker({
  annotation,
  onDelete,
  onEdit,
  selected = false,
  onSelect,
}: AnnotationMarkerProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const [editing, setEditing] = useState(false);
  const [content, setContent] = useState(annotation.content || '');

  const color = annotation.color || '#ef4444';

  // 脉冲动画
  useFrame(({ clock }) => {
    if (meshRef.current) {
      const scale = 1 + Math.sin(clock.getElapsedTime() * 3) * 0.1;
      meshRef.current.scale.setScalar(scale);
    }
  });

  const handleSave = () => {
    if (onEdit) {
      onEdit(annotation.id, content);
    }
    setEditing(false);
  };

  return (
    <group position={[annotation.position.x, annotation.position.y, annotation.position.z || 0]}>
      {/* 标注点 */}
      <mesh
        ref={meshRef}
        onClick={(e) => {
          e.stopPropagation();
          onSelect?.(annotation.id);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
      >
        <sphereGeometry args={[0.15, 16, 16]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={hovered || selected ? 0.8 : 0.4}
        />
      </mesh>

      {/* 光晕环 */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.2, 0.25, 32]} />
        <meshBasicMaterial color={color} transparent opacity={0.5} side={THREE.DoubleSide} />
      </mesh>

      {/* 标签 */}
      <Html
        position={[0, 0.3, 0]}
        center
        distanceFactor={8}
        style={{
          transition: 'all 0.2s',
          transform: `scale(${hovered || selected ? 1.1 : 1})`,
        }}
      >
        <div
          className={cn(
            'bg-black/80 backdrop-blur-sm text-white px-3 py-2 rounded-lg shadow-xl min-w-[140px]',
            'border-2 transition-colors',
            selected ? 'border-blue-500' : hovered ? 'border-gray-400' : 'border-transparent'
          )}
          onClick={(e) => e.stopPropagation()}
        >
          {editing ? (
            <div className="space-y-2">
              <input
                type="text"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="添加标注内容..."
                className="w-full px-2 py-1 bg-gray-800 border border-gray-600 rounded text-xs text-white placeholder-gray-400"
                autoFocus
              />
              <div className="flex items-center gap-2 justify-end">
                <button
                  onClick={handleSave}
                  className="p-1 bg-green-600 text-white rounded hover:bg-green-700"
                >
                  <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </button>
                <button
                  onClick={() => setEditing(false)}
                  className="p-1 bg-gray-600 text-white rounded hover:bg-gray-500"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 mb-1">
                    <div
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: color }}
                    />
                    <span className="text-xs font-medium">
                      {annotation.type === 'point' && '标注点'}
                      {annotation.type === 'line' && '测量线'}
                      {annotation.type === 'area' && '区域'}
                    </span>
                  </div>
                  {annotation.content && (
                    <p className="text-xs text-gray-300 line-clamp-2">{annotation.content}</p>
                  )}
                </div>
                <div className="flex items-center gap-0.5">
                  <button
                    onClick={() => setEditing(true)}
                    className="p-1 text-gray-400 hover:text-white hover:bg-white/10 rounded transition-colors"
                  >
                    <Edit3 className="h-3 w-3" />
                  </button>
                  {onDelete && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(annotation.id);
                      }}
                      className="p-1 text-gray-400 hover:text-red-400 hover:bg-white/10 rounded transition-colors"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </Html>
    </group>
  );
}

interface AnnotationMarkersProps {
  annotations: Annotation[];
  onDelete?: (id: string) => void;
  onEdit?: (id: string, content: string) => void;
  selectedId?: string;
  onSelect?: (id: string) => void;
}

export function AnnotationMarkers({
  annotations,
  onDelete,
  onEdit,
  selectedId,
  onSelect,
}: AnnotationMarkersProps) {
  const { scene, camera } = useThree();

  // 点击空白处取消选择
  useEffect(() => {
    const handleClick = () => {
      // 由父组件处理
    };

    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, []);

  return (
    <group>
      {annotations.map((annotation) => (
        <AnnotationMarker
          key={annotation.id}
          annotation={annotation}
          onDelete={onDelete}
          onEdit={onEdit}
          selected={selectedId === annotation.id}
          onSelect={onSelect}
        />
      ))}
    </group>
  );
}

// 2D 图片标注点组件（用于图片查看器）
interface ImageAnnotationMarkerProps {
  annotation: Annotation;
  onDelete?: (id: string) => void;
  onEdit?: (id: string, content: string) => void;
  selected?: boolean;
  onSelect?: (id: string) => void;
}

export function ImageAnnotationMarker({
  annotation,
  onDelete,
  onEdit,
  selected = false,
  onSelect,
}: ImageAnnotationMarkerProps) {
  const [hovered, setHovered] = useState(false);
  const [editing, setEditing] = useState(false);
  const [content, setContent] = useState(annotation.content || '');

  const color = annotation.color || '#ef4444';

  const handleSave = () => {
    if (onEdit) {
      onEdit(annotation.id, content);
    }
    setEditing(false);
  };

  return (
    <div
      className="absolute"
      style={{
        left: `${annotation.position.x}px`,
        top: `${annotation.position.y}px`,
        transform: 'translate(-50%, -50%)',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* 标注点 */}
      <div
        className={cn(
          'w-6 h-6 rounded-full cursor-pointer transition-transform',
          hovered && 'scale-110'
        )}
        style={{
          backgroundColor: color,
          boxShadow: `0 0 0 ${selected ? 4 : hovered ? 3 : 2}px ${color}40`,
        }}
        onClick={() => onSelect?.(annotation.id)}
      >
        {/* 脉冲动画 */}
        <span className="absolute inset-0 rounded-full animate-ping opacity-75" style={{ backgroundColor: color }} />
      </div>

      {/* 标签 */}
      {(hovered || selected || editing) && (
        <div
          className={cn(
            'absolute left-1/2 top-full mt-2 -translate-x-1/2',
            'bg-black/90 backdrop-blur-sm text-white px-3 py-2 rounded-lg shadow-xl min-w-[140px]',
            'border-2 transition-colors z-10',
            selected ? 'border-blue-500' : 'border-gray-600'
          )}
        >
          {editing ? (
            <div className="space-y-2" onClick={(e) => e.stopPropagation()}>
              <input
                type="text"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="添加标注内容..."
                className="w-full px-2 py-1 bg-gray-800 border border-gray-600 rounded text-xs text-white placeholder-gray-400"
                autoFocus
              />
              <div className="flex items-center gap-2 justify-end">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSave();
                  }}
                  className="p-1 bg-green-600 text-white rounded hover:bg-green-700"
                >
                  <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setEditing(false);
                  }}
                  className="p-1 bg-gray-600 text-white rounded hover:bg-gray-500"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 mb-1">
                    <div
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: color }}
                    />
                    <span className="text-xs font-medium">
                      {annotation.type === 'point' && '标注点'}
                      {annotation.type === 'line' && '测量线'}
                      {annotation.type === 'area' && '区域'}
                    </span>
                  </div>
                  {annotation.content && (
                    <p className="text-xs text-gray-300">{annotation.content}</p>
                  )}
                </div>
                <div className="flex items-center gap-0.5">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditing(true);
                    }}
                    className="p-1 text-gray-400 hover:text-white hover:bg-white/10 rounded transition-colors"
                  >
                    <Edit3 className="h-3 w-3" />
                  </button>
                  {onDelete && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(annotation.id);
                      }}
                      className="p-1 text-gray-400 hover:text-red-400 hover:bg-white/10 rounded transition-colors"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

interface ImageAnnotationMarkersProps {
  annotations: Annotation[];
  onDelete?: (id: string) => void;
  onEdit?: (id: string, content: string) => void;
  selectedId?: string;
  onSelect?: (id: string) => void;
}

export function ImageAnnotationMarkers({
  annotations,
  onDelete,
  onEdit,
  selectedId,
  onSelect,
}: ImageAnnotationMarkersProps) {
  return (
    <>
      {annotations.map((annotation) => (
        <ImageAnnotationMarker
          key={annotation.id}
          annotation={annotation}
          onDelete={onDelete}
          onEdit={onEdit}
          selected={selectedId === annotation.id}
          onSelect={onSelect}
        />
      ))}
    </>
  );
}
