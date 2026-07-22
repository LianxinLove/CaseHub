/**
 * 标注映射组件
 * 用于在 2D 和 3D 视图之间同步标注位置
 */

import { useState, useCallback, useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { cn } from '@/utils';
import {
  Point2D,
  Point3D,
  MappingConfig,
  map2DTo3D,
  map3DTo2D,
  project3DToScreen,
  distance2D,
  distance3D,
  isPointInBounds,
} from './coordinateMapping';
import type { Annotation } from '@/components/annotation/AnnotationTools';

interface AnnotationMapperProps {
  // 标注数据
  annotations: Annotation[];
  // 映射配置
  mappingConfig: MappingConfig;
  // 标注更新回调
  onAnnotationsChange?: (annotations: Annotation[]) => void;
  // 当前选中的标注
  selectedId?: string;
  // 标注选择回调
  onSelect?: (id: string) => void;
  // 标注创建回调
  onCreate?: (position: Point2D | Point3D, type: '2d' | '3d') => void;
  // 是否启用映射
  enabled?: boolean;
  className?: string;
}

/**
 * 转换标注类型
 */
interface MappedAnnotation extends Annotation {
  originalPosition: Point2D | Point3D;
  mappedPosition2D?: Point2D;
  mappedPosition3D?: Point3D;
  isValid: boolean;
}

/**
 * 标注映射 Hook
 */
function useAnnotationMapping(
  annotations: Annotation[],
  config: MappingConfig,
  enabled: boolean = true
) {
  const [mappedAnnotations, setMappedAnnotations] = useState<MappedAnnotation[]>([]);

  useEffect(() => {
    if (!enabled) {
      setMappedAnnotations(
        annotations.map((ann) => ({
          ...ann,
          originalPosition: ann.position,
          isValid: true,
        }))
      );
      return;
    }

    const mapped: MappedAnnotation[] = annotations.map((ann) => {
      let mapped2D: Point2D | null = null;
      let mapped3D: Point3D | null = null;
      let isValid = true;

      // 尝试将当前坐标映射到另一个空间
      if ('z' in ann.position) {
        // 3D 标注，映射到 2D
        mapped2D = map3DTo2D(ann.position as Point3D, config);
        mapped3D = ann.position as Point3D;
        isValid = mapped2D !== null;
      } else {
        // 2D 标注，映射到 3D
        mapped3D = map2DTo3D(ann.position as Point2D, config);
        mapped2D = ann.position as Point2D;
        isValid = isPointInBounds(mapped3D, config.modelBounds);
      }

      return {
        ...ann,
        originalPosition: ann.position,
        mappedPosition2D: mapped2D || undefined,
        mappedPosition3D: mapped3D || undefined,
        isValid,
      };
    });

    setMappedAnnotations(mapped);
  }, [annotations, config, enabled]);

  return mappedAnnotations;
}

/**
 * 2D 视图中的标注叠加层
 */
interface AnnotationOverlay2DProps {
  annotations: MappedAnnotation[];
  selectedId?: string;
  onSelect?: (id: string) => void;
  onCreate?: (position: Point2D) => void;
  enabled?: boolean;
}

function AnnotationOverlay2D({
  annotations,
  selectedId,
  onSelect,
  onCreate,
  enabled = true,
}: AnnotationOverlay2DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!enabled || !onCreate) return;

      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;

      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      // 检查是否点击了现有标注
      const clickedAnnotation = annotations.find((ann) => {
        if (!ann.mappedPosition2D) return false;
        const dist = distance2D({ x, y }, ann.mappedPosition2D);
        return dist < 15; // 点击容差
      });

      if (clickedAnnotation) {
        onSelect?.(clickedAnnotation.id);
      } else {
        onCreate({ x, y });
      }
    },
    [annotations, enabled, onCreate, onSelect]
  );

  return (
    <div
      ref={containerRef}
      className={cn(
        'absolute inset-0 pointer-events-none',
        enabled && 'pointer-events-auto'
      )}
      onClick={handleClick}
    >
      {annotations.map((annotation) => {
        if (!annotation.mappedPosition2D || !annotation.isValid) return null;

        const isHovered = hoveredId === annotation.id;
        const isSelected = selectedId === annotation.id;
        const color = annotation.color || '#ef4444';

        return (
          <div
            key={annotation.id}
            className="absolute"
            style={{
              left: `${annotation.mappedPosition2D.x}px`,
              top: `${annotation.mappedPosition2D.y}px`,
              transform: 'translate(-50%, -50%)',
            }}
            onMouseEnter={() => setHoveredId(annotation.id)}
            onMouseLeave={() => setHoveredId(null)}
          >
            {/* 标注点 */}
            <div
              className={cn(
                'w-4 h-4 rounded-full transition-transform',
                isHovered && 'scale-125'
              )}
              style={{
                backgroundColor: color,
                boxShadow: `0 0 0 ${isSelected ? 3 : isHovered ? 2 : 1.5}px ${color}40`,
                opacity: annotation.isValid ? 1 : 0.5,
              }}
            />

            {/* 标签 */}
            {(isHovered || isSelected) && annotation.content && (
              <div className="absolute left-1/2 top-full mt-1 -translate-x-1/2 bg-black/90 text-white px-2 py-1 rounded text-xs whitespace-nowrap">
                {annotation.content}
              </div>
            )}

            {/* 无效指示 */}
            {!annotation.isValid && (
              <div className="absolute left-full ml-1 top-1/2 -translate-y-1/2">
                <div className="w-2 h-2 bg-yellow-500 rounded-full" title="标注不在模型范围内" />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/**
 * 3D 视图中的标注指示器
 */
interface AnnotationIndicators3DProps {
  annotations: MappedAnnotation[];
  selectedId?: string;
}

function AnnotationIndicators3D({
  annotations,
  selectedId,
}: AnnotationIndicators3DProps) {
  const { camera, size } = useThree();
  const [screenPositions, setScreenPositions] = useState<Record<string, Point2D | null>>({});

  // 更新屏幕位置
  useEffect(() => {
    const positions: Record<string, Point2D | null> = {};

    annotations.forEach((ann) => {
      if (ann.mappedPosition3D) {
        positions[ann.id] = project3DToScreen(
          ann.mappedPosition3D,
          camera,
          size.width,
          size.height
        );
      }
    });

    setScreenPositions(positions);
  }, [annotations, camera, size]);

  return (
    <div className="absolute inset-0 pointer-events-none">
      {annotations.map((annotation) => {
        if (!annotation.mappedPosition3D) return null;

        const screenPos = screenPositions[annotation.id];
        if (!screenPos) return null;

        const isSelected = selectedId === annotation.id;
        const color = annotation.color || '#ef4444';
        const isValid = annotation.isValid;

        return (
          <div
            key={annotation.id}
            className="absolute"
            style={{
              left: `${screenPos.x}px`,
              top: `${screenPos.y}px`,
              transform: 'translate(-50%, -50%)',
            }}
          >
            {/* 3D 标注在 2D 屏幕上的指示器 */}
            <div
              className={cn(
                'w-3 h-3 rounded-full border-2 border-white',
                isValid ? 'bg-green-500' : 'bg-yellow-500',
                isSelected && 'ring-2 ring-offset-1 ring-blue-500'
              )}
            />

            {/* 标签 */}
            {isSelected && annotation.content && (
              <div className="absolute left-1/2 top-full mt-1 -translate-x-1/2 bg-black/90 text-white px-2 py-1 rounded text-xs whitespace-nowrap">
                {annotation.content}
                {!isValid && <span className="text-yellow-400 ml-1">(超出范围)</span>}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/**
 * 标注映射控制面板
 */
interface MappingControlsProps {
  enabled: boolean;
  onEnabledChange: (enabled: boolean) => void;
  syncMode: 'bidirectional' | 'twoDtoThreeD' | 'threeDtoTwoD';
  onSyncModeChange: (mode: 'bidirectional' | 'twoDtoThreeD' | 'threeDtoTwoD') => void;
  validationEnabled: boolean;
  onValidationChange: (enabled: boolean) => void;
  annotationCount: number;
  validCount: number;
}

function MappingControls({
  enabled,
  onEnabledChange,
  syncMode,
  onSyncModeChange,
  validationEnabled,
  onValidationChange,
  annotationCount,
  validCount,
}: MappingControlsProps) {
  return (
    <div className="bg-white/95 backdrop-blur-sm rounded-lg shadow-lg p-4 w-64">
      <h3 className="text-sm font-semibold text-gray-900 mb-3">标注映射</h3>

      {/* 启用开关 */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm text-gray-700">启用映射</span>
        <button
          onClick={() => onEnabledChange(!enabled)}
          className={cn(
            'w-10 h-5 rounded-full transition-colors relative',
            enabled ? 'bg-blue-600' : 'bg-gray-300'
          )}
        >
          <div
            className={cn(
              'absolute top-0.5 bottom-0.5 w-4 bg-white rounded-full transition-transform',
              enabled ? 'translate-x-5' : 'translate-x-0.5'
            )}
          />
        </button>
      </div>

      {/* 同步模式 */}
      <div className="space-y-2 mb-3">
        <span className="text-xs text-gray-500">同步模式</span>
        <select
          value={syncMode}
          onChange={(e) =>
            onSyncModeChange(e.target.value as typeof syncMode)
          }
          disabled={!enabled}
          className={cn(
            'w-full h-8 px-2 rounded border text-sm',
            !enabled && 'opacity-50 cursor-not-allowed'
          )}
        >
          <option value="bidirectional">双向同步</option>
          <option value="twoDtoThreeD">2D → 3D</option>
          <option value="threeDtoTwoD">3D → 2D</option>
        </select>
      </div>

      {/* 验证开关 */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm text-gray-700">范围验证</span>
        <button
          onClick={() => onValidationChange(!validationEnabled)}
          className={cn(
            'w-10 h-5 rounded-full transition-colors relative',
            validationEnabled ? 'bg-blue-600' : 'bg-gray-300'
          )}
        >
          <div
            className={cn(
              'absolute top-0.5 bottom-0.5 w-4 bg-white rounded-full transition-transform',
              validationEnabled ? 'translate-x-5' : 'translate-x-0.5'
            )}
          />
        </button>
      </div>

      {/* 统计信息 */}
      <div className="pt-3 border-t border-gray-200">
        <div className="flex items-center justify-between text-xs">
          <span className="text-gray-500">标注总数</span>
          <span className="font-medium text-gray-900">{annotationCount}</span>
        </div>
        <div className="flex items-center justify-between text-xs mt-1">
          <span className="text-gray-500">有效标注</span>
          <span className={cn(
            'font-medium',
            validCount === annotationCount ? 'text-green-600' : 'text-yellow-600'
          )}>
            {validCount}
          </span>
        </div>
        {validCount < annotationCount && (
          <div className="flex items-center justify-between text-xs mt-1">
            <span className="text-gray-500">无效标注</span>
            <span className="font-medium text-red-600">
              {annotationCount - validCount}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export function AnnotationMapper({
  annotations,
  mappingConfig,
  onAnnotationsChange,
  selectedId,
  onSelect,
  onCreate,
  enabled = true,
  className,
}: AnnotationMapperProps) {
  const [mappingEnabled, setMappingEnabled] = useState(enabled);
  const [syncMode, setSyncMode] = useState<'bidirectional' | 'twoDtoThreeD' | 'threeDtoTwoD'>('bidirectional');
  const [validationEnabled, setValidationEnabled] = useState(true);

  const mappedAnnotations = useAnnotationMapping(annotations, mappingConfig, mappingEnabled);

  const validCount = mappedAnnotations.filter((ann) => ann.isValid).length;

  const handleCreate2D = useCallback(
    (position: Point2D) => {
      if (syncMode === 'threeDtoTwoD') return;

      // 映射到 3D
      const position3D = map2DTo3D(position, mappingConfig);
      onCreate?.(position3D, '3d');
    },
    [syncMode, mappingConfig, onCreate]
  );

  const handleCreate3D = useCallback(
    (position: Point3D) => {
      if (syncMode === 'twoDtoThreeD') return;

      // 映射到 2D
      const position2D = map3DTo2D(position, mappingConfig);
      if (position2D) {
        onCreate?.(position2D, '2d');
      }
    },
    [syncMode, mappingConfig, onCreate]
  );

  return (
    <div className={cn('relative', className)}>
      {/* 2D 视图标注叠加层 */}
      <AnnotationOverlay2D
        annotations={mappedAnnotations}
        selectedId={selectedId}
        onSelect={onSelect}
        onCreate={handleCreate2D}
        enabled={mappingEnabled}
      />

      {/* 3D 视图标注指示器 */}
      {mappingEnabled && (
        <AnnotationIndicators3D
          annotations={mappedAnnotations}
          selectedId={selectedId}
        />
      )}

      {/* 控制面板 */}
      <div className="absolute bottom-4 right-4">
        <MappingControls
          enabled={mappingEnabled}
          onEnabledChange={setMappingEnabled}
          syncMode={syncMode}
          onSyncModeChange={setSyncMode}
          validationEnabled={validationEnabled}
          onValidationChange={setValidationEnabled}
          annotationCount={mappedAnnotations.length}
          validCount={validCount}
        />
      </div>
    </div>
  );
}

export default AnnotationMapper;
