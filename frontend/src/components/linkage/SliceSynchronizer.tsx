/**
 * 切片同步组件
 * 用于同步 2D 影像切片位置和 3D 模型视图
 */

import { useRef, useEffect, useState, useCallback } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import { Camera } from 'three';
import { cn } from '@/utils';
import {
  Point2D,
  Point3D,
  SlicePosition,
  MappingConfig,
  map2DTo3D,
  map3DTo2D,
  createDefaultMappingConfig,
} from './coordinateMapping';

interface SliceSynchronizerProps {
  // 2D 切片位置状态
  slicePosition: SlicePosition;
  onSlicePositionChange?: (position: SlicePosition) => void;
  // 映射配置
  mappingConfig?: MappingConfig;
  // 同步模式
  syncMode?: 'bidirectional' | 'twoDtoThreeD' | 'threeDtoTwoD';
  // 是否启用同步
  enabled?: boolean;
  className?: string;
}

interface SliceIndicatorProps {
  position: Point3D;
  axis: 'x' | 'y' | 'z';
  size: { x: number; y: number; z: number };
  color?: string;
}

/**
 * 3D 场景中的切片指示器
 */
function SliceIndicator({ position, axis, size, color = '#3b82f6' }: SliceIndicatorProps) {
  // 根据轴创建不同的几何体
  const getGeometry = () => {
    switch (axis) {
      case 'x':
        // YZ 平面
        return <boxGeometry args={[0.02, size.y, size.z]} />;
      case 'y':
        // XZ 平面
        return <boxGeometry args={[size.x, 0.02, size.z]} />;
      case 'z':
        // XY 平面
        return <boxGeometry args={[size.x, size.y, 0.02]} />;
      default:
        return <boxGeometry args={[size.x, size.y, 0.02]} />;
    }
  };

  return (
    <mesh position={[position.x, position.y, position.z]}>
      {getGeometry()}
      <meshBasicMaterial
        color={color}
        transparent
        opacity={0.3}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

/**
 * 2D 切片控制滑块
 */
interface SliceSliderProps {
  value: number;
  min: number;
  max: number;
  axis: 'x' | 'y' | 'z';
  onChange: (value: number) => void;
  label?: string;
  className?: string;
}

function SliceSlider({
  value,
  min,
  max,
  axis,
  onChange,
  label,
  className,
}: SliceSliderProps) {
  const axisLabel: Record<typeof axis, string> = {
    x: 'X 轴',
    y: 'Y 轴',
    z: 'Z 轴',
  };

  const percentage = ((value - min) / (max - min)) * 100;

  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-gray-700">
          {label || axisLabel[axis]}
        </span>
        <span className="text-gray-500 font-mono">
          {value.toFixed(2)}
        </span>
      </div>
      <div className="relative h-2 bg-gray-200 rounded-full overflow-hidden">
        <div
          className="absolute top-0 left-0 h-full bg-blue-500 transition-all"
          style={{ width: `${percentage}%` }}
        />
        <input
          type="range"
          min={min}
          max={max}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
      </div>
    </div>
  );
}

export function SliceSynchronizer({
  slicePosition,
  onSlicePositionChange,
  mappingConfig,
  syncMode = 'bidirectional',
  enabled = true,
  className,
}: SliceSynchronizerProps) {
  const { camera, scene } = useThree();
  const [localSlicePosition, setLocalSlicePosition] = useState<SlicePosition>(slicePosition);
  const [modelBounds, setModelBounds] = useState<{ min: Point3D; max: Point3D } | null>(null);

  // 获取模型边界框
  useEffect(() => {
    if (!scene) return;

    let bounds: { min: Point3D; max: Point3D } | null = null;

    scene.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        const box = new THREE.Box3().setFromObject(object);
        if (!bounds) {
          bounds = {
            min: { x: box.min.x, y: box.min.y, z: box.min.z },
            max: { x: box.max.x, y: box.max.y, z: box.max.z },
          };
        } else {
          bounds.min.x = Math.min(bounds.min.x, box.min.x);
          bounds.min.y = Math.min(bounds.min.y, box.min.y);
          bounds.min.z = Math.min(bounds.min.z, box.min.z);
          bounds.max.x = Math.max(bounds.max.x, box.max.x);
          bounds.max.y = Math.max(bounds.max.y, box.max.y);
          bounds.max.z = Math.max(bounds.max.z, box.max.z);
        }
      }
    });

    if (bounds) {
      setModelBounds(bounds);
    }
  }, [scene]);

  // 同步外部 slicePosition 变化
  useEffect(() => {
    if (enabled) {
      setLocalSlicePosition(slicePosition);
    }
  }, [slicePosition, enabled]);

  // 处理切片位置变化
  const handleSliceChange = useCallback(
    (newPosition: SlicePosition) => {
      setLocalSlicePosition(newPosition);
      onSlicePositionChange?.(newPosition);

      // 如果启用了 2D 到 3D 同步，更新相机位置
      if (enabled && syncMode !== 'threeDtoTwoD' && modelBounds) {
        updateCameraForSlice(newPosition, camera);
      }
    },
    [onSlicePositionChange, camera, modelBounds, enabled, syncMode]
  );

  // 根据切片位置更新相机
  const updateCameraForSlice = (position: SlicePosition, cam: Camera) => {
    if (!modelBounds) return;

    // 计算切片中心点
    const sliceCenter: Point3D = {
      x: position.axis === 'x'
        ? position.value
        : (modelBounds.min.x + modelBounds.max.x) / 2,
      y: position.axis === 'y'
        ? position.value
        : (modelBounds.min.y + modelBounds.max.y) / 2,
      z: position.axis === 'z'
        ? position.value
        : (modelBounds.min.z + modelBounds.max.z) / 2,
    };

    // 设置相机位置以垂直于切片平面
    const distance = Math.max(
      modelBounds.max.x - modelBounds.min.x,
      modelBounds.max.y - modelBounds.min.y,
      modelBounds.max.z - modelBounds.min.z
    ) * 1.5;

    switch (position.axis) {
      case 'x':
        cam.position.set(sliceCenter.x + distance, sliceCenter.y, sliceCenter.z);
        cam.lookAt(sliceCenter.x, sliceCenter.y, sliceCenter.z);
        break;
      case 'y':
        cam.position.set(sliceCenter.x, sliceCenter.y + distance, sliceCenter.z);
        cam.lookAt(sliceCenter.x, sliceCenter.y, sliceCenter.z);
        break;
      case 'z':
        cam.position.set(sliceCenter.x, sliceCenter.y, sliceCenter.z + distance);
        cam.lookAt(sliceCenter.x, sliceCenter.y, sliceCenter.z);
        break;
    }
  };

  // 切片指示器尺寸
  const indicatorSize = modelBounds
    ? {
        x: modelBounds.max.x - modelBounds.min.x,
        y: modelBounds.max.y - modelBounds.min.y,
        z: modelBounds.max.z - modelBounds.min.z,
      }
    : { x: 10, y: 10, z: 10 };

  return (
    <>
      {/* 3D 场景中的切片指示器 */}
      {enabled && modelBounds && (
        <SliceIndicator
          position={{
            x: localSlicePosition.axis === 'x'
              ? localSlicePosition.value
              : (modelBounds.min.x + modelBounds.max.x) / 2,
            y: localSlicePosition.axis === 'y'
              ? localSlicePosition.value
              : (modelBounds.min.y + modelBounds.max.y) / 2,
            z: localSlicePosition.axis === 'z'
              ? localSlicePosition.value
              : (modelBounds.min.z + modelBounds.max.z) / 2,
          }}
          axis={localSlicePosition.axis}
          size={indicatorSize}
        />
      )}

      {/* 2D 控制面板 */}
      {enabled && modelBounds && (
        <div className={cn('absolute top-4 right-4 bg-white/95 backdrop-blur-sm rounded-lg shadow-lg p-4 w-64', className)}>
          <h3 className="text-sm font-semibold text-gray-900 mb-3">切片控制</h3>

          <div className="space-y-3">
            {/* X 轴切片 */}
            <SliceSlider
              label="X 轴切片"
              axis="x"
              value={localSlicePosition.axis === 'x' ? localSlicePosition.value :
                (modelBounds.min.x + modelBounds.max.x) / 2}
              min={modelBounds.min.x}
              max={modelBounds.max.x}
              onChange={(value) =>
                handleSliceChange({ axis: 'x', index: Math.floor(value), value })
              }
            />

            {/* Y 轴切片 */}
            <SliceSlider
              label="Y 轴切片"
              axis="y"
              value={localSlicePosition.axis === 'y' ? localSlicePosition.value :
                (modelBounds.min.y + modelBounds.max.y) / 2}
              min={modelBounds.min.y}
              max={modelBounds.max.y}
              onChange={(value) =>
                handleSliceChange({ axis: 'y', index: Math.floor(value), value })
              }
            />

            {/* Z 轴切片 */}
            <SliceSlider
              label="Z 轴切片"
              axis="z"
              value={localSlicePosition.axis === 'z' ? localSlicePosition.value :
                (modelBounds.min.z + modelBounds.max.z) / 2}
              min={modelBounds.min.z}
              max={modelBounds.max.z}
              onChange={(value) =>
                handleSliceChange({ axis: 'z', index: Math.floor(value), value })
              }
            />
          </div>

          {/* 同步模式指示 */}
          <div className="mt-3 pt-3 border-t border-gray-200">
            <div className="flex items-center gap-2 text-xs">
              <span className="text-gray-500">同步模式:</span>
              <span className="font-medium text-gray-700">
                {syncMode === 'bidirectional' && '双向同步'}
                {syncMode === 'twoDtoThreeD' && '2D → 3D'}
                {syncMode === 'threeDtoTwoD' && '3D → 2D'}
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default SliceSynchronizer;
