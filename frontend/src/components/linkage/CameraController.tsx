/**
 * 相机控制器增强组件
 * 支持视角自动跳转、点击定位等联动功能
 */

import { useRef, useEffect, useCallback, useState } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import { OrbitControls, CameraControls as CameraControlsImpl } from '@react-three/drei';
import * as THREE from 'three';
import { cn, getFriendlyDateLabel } from '@/utils';
import {
  Point2D,
  Point3D,
  project3DToScreen,
  unprojectScreenToRay,
  distance3D,
} from './coordinateMapping';

interface CameraControllerProps {
  // 预设视角
  presetView?: 'front' | 'back' | 'left' | 'right' | 'top' | 'bottom' | 'default';
  onPresetViewChange?: (view: CameraControllerProps['presetView']) => void;
  // 目标位置（用于自动跳转）
  targetPosition?: Point3D;
  onTargetReached?: () => void;
  // 点击定位
  onClickPosition?: (position: Point3D) => void;
  // 动画配置
  animationDuration?: number;
  enableTransition?: boolean;
  // 相机限制
  minDistance?: number;
  maxDistance?: number;
  // 是否启用点击定位
  enableClickNavigation?: boolean;
  className?: string;
}

/**
 * 预设相机位置配置
 */
const PRESET_POSITIONS: Record<string, { position: [number, number, number]; target: [number, number, number] }> = {
  front: { position: [0, 0, 10], target: [0, 0, 0] },
  back: { position: [0, 0, -10], target: [0, 0, 0] },
  left: { position: [-10, 0, 0], target: [0, 0, 0] },
  right: { position: [10, 0, 0], target: [0, 0, 0] },
  top: { position: [0, 10, 0], target: [0, 0, 0] },
  bottom: { position: [0, -10, 0], target: [0, 0, 0] },
  default: { position: [8, 6, 8], target: [0, 0, 0] },
};

/**
 * 相机轨迹动画
 */
function animateCamera(
  camera: THREE.Camera,
  controls: any,
  targetPosition: THREE.Vector3,
  targetLookAt: THREE.Vector3,
  duration: number,
  onComplete?: () => void
) {
  const startPosition = camera.position.clone();
  const startTarget = controls.target.clone();
  const startTime = Date.now();

  function update() {
    const elapsed = Date.now() - startTime;
    const progress = Math.min(elapsed / duration, 1);

    // 缓动函数 (ease-out cubic)
    const eased = 1 - Math.pow(1 - progress, 3);

    // 插值位置
    camera.position.lerpVectors(startPosition, targetPosition, eased);
    controls.target.lerpVectors(startTarget, targetLookAt, eased);

    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      onComplete?.();
    }
  }

  update();
}

/**
 * 视角控制面板
 */
interface ViewControlPanelProps {
  currentView: string;
  onViewChange: (view: string) => void;
  enableTransition?: boolean;
  onTransitionToggle?: (enabled: boolean) => void;
  transitionEnabled?: boolean;
  className?: string;
}

function ViewControlPanel({
  currentView,
  onViewChange,
  enableTransition = true,
  onTransitionToggle,
  transitionEnabled = true,
  className,
}: ViewControlPanelProps) {
  const views: Array<{ key: string; label: string; icon: string }> = [
    { key: 'front', label: '正面', icon: '⬆' },
    { key: 'back', label: '背面', icon: '⬇' },
    { key: 'left', label: '左侧', icon: '⬅' },
    { key: 'right', label: '右侧', icon: '➡' },
    { key: 'top', label: '顶部', icon: '🔝' },
    { key: 'bottom', label: '底部', icon: '🔽' },
  ];

  return (
    <div className={cn('bg-white/95 backdrop-blur-sm rounded-lg shadow-lg p-3', className)}>
      <h4 className="text-xs font-semibold text-gray-700 mb-2">视角控制</h4>

      {/* 预设视角按钮 */}
      <div className="grid grid-cols-3 gap-1 mb-2">
        {views.map((view) => (
          <button
            key={view.key}
            onClick={() => onViewChange(view.key)}
            className={cn(
              'p-2 rounded text-xs transition-colors',
              currentView === view.key
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            )}
            title={view.label}
          >
            {view.icon}
          </button>
        ))}
      </div>

      <button
        onClick={() => onViewChange('default')}
        className={cn(
          'w-full p-2 rounded text-xs transition-colors mb-2',
          currentView === 'default'
            ? 'bg-blue-600 text-white'
            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
        )}
      >
        复位
      </button>

      {/* 过渡动画开关 */}
      {onTransitionToggle && (
        <div className="flex items-center justify-between pt-2 border-t border-gray-200">
          <span className="text-xs text-gray-600">平滑过渡</span>
          <button
            onClick={() => onTransitionToggle(!transitionEnabled)}
            className={cn(
              'w-8 h-4 rounded-full transition-colors relative',
              transitionEnabled ? 'bg-blue-600' : 'bg-gray-300'
            )}
          >
            <div
              className={cn(
                'absolute top-0.5 bottom-0.5 w-3 bg-white rounded-full transition-transform',
                transitionEnabled ? 'translate-x-4' : 'translate-x-0.5'
              )}
            />
          </button>
        </div>
      )}
    </div>
  );
}

/**
 * 点击导航提示
 */
interface ClickNavigationHintProps {
  enabled: boolean;
  onToggle: (enabled: boolean) => void;
  className?: string;
}

function ClickNavigationHint({ enabled, onToggle, className }: ClickNavigationHintProps) {
  return (
    <div className={cn('bg-blue-50 border border-blue-200 rounded-lg p-3', className)}>
      <div className="flex items-start gap-2">
        <div className="text-blue-500 mt-0.5">💡</div>
        <div className="flex-1">
          <p className="text-xs text-blue-900 font-medium mb-1">点击定位</p>
          <p className="text-xs text-blue-700">
            点击模型上的任意位置，相机将自动移动到该位置的视图
          </p>
        </div>
        <button
          onClick={() => onToggle(!enabled)}
          className={cn(
            'w-8 h-4 rounded-full transition-colors relative flex-shrink-0',
            enabled ? 'bg-blue-600' : 'bg-gray-300'
          )}
        >
          <div
            className={cn(
              'absolute top-0.5 bottom-0.5 w-3 bg-white rounded-full transition-transform',
              enabled ? 'translate-x-4' : 'translate-x-0.5'
            )}
          />
        </button>
      </div>
    </div>
  );
}

export function CameraController({
  presetView = 'default',
  onPresetViewChange,
  targetPosition,
  onTargetReached,
  onClickPosition,
  animationDuration = 1000,
  enableTransition = true,
  minDistance = 2,
  maxDistance = 20,
  enableClickNavigation = true,
  className,
}: CameraControllerProps) {
  const { camera, scene, size } = useThree();
  const controlsRef = useRef<any>(null);
  const [currentPreset, setCurrentPreset] = useState(presetView);
  const [isAnimating, setIsAnimating] = useState(false);
  const [transitionEnabled, setTransitionEnabled] = useState(enableTransition);
  const [clickNavEnabled, setClickNavEnabled] = useState(enableClickNavigation);

  // 应用预设视角
  useEffect(() => {
    if (!controlsRef.current || presetView === currentPreset) return;

    const preset = PRESET_POSITIONS[presetView];
    if (!preset) return;

    if (transitionEnabled) {
      setIsAnimating(true);
      animateCamera(
        camera,
        controlsRef.current,
        new THREE.Vector3(...preset.position),
        new THREE.Vector3(...preset.target),
        animationDuration,
        () => {
          setIsAnimating(false);
          onTargetReached?.();
        }
      );
    } else {
      camera.position.set(...preset.position);
      controlsRef.current.target.set(...preset.target);
      controlsRef.current.update();
    }

    setCurrentPreset(presetView);
    onPresetViewChange?.(presetView);
  }, [presetView, camera, transitionEnabled, animationDuration, onTargetReached, onPresetViewChange, currentPreset]);

  // 跳转到目标位置
  useEffect(() => {
    if (!targetPosition || !controlsRef.current || isAnimating) return;

    const targetVec = new THREE.Vector3(targetPosition.x, targetPosition.y, targetPosition.z);

    // 计算合适的相机位置（保持距离，调整角度）
    const currentDistance = camera.position.distanceTo(controlsRef.current.target);
    const direction = new THREE.Vector3()
      .subVectors(camera.position, controlsRef.current.target)
      .normalize();

    const newPosition = targetVec.clone().add(direction.multiplyScalar(currentDistance));

    if (transitionEnabled) {
      setIsAnimating(true);
      animateCamera(
        camera,
        controlsRef.current,
        newPosition,
        targetVec,
        animationDuration,
        () => {
          setIsAnimating(false);
          onTargetReached?.();
        }
      );
    } else {
      camera.position.copy(newPosition);
      controlsRef.current.target.copy(targetVec);
      controlsRef.current.update();
    }
  }, [targetPosition, camera, transitionEnabled, animationDuration, onTargetReached, isAnimating]);

  // 处理点击定位
  const handleClick = useCallback(
    (event: MouseEvent) => {
      if (!clickNavEnabled || isAnimating) return;

      const rect = (event.target as HTMLElement).getBoundingClientRect();
      const mousePos = {
        x: ((event.clientX - rect.left) / size.width) * 2 - 1,
        y: -((event.clientY - rect.top) / size.height) * 2 + 1,
      };

      // 创建射线
      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(new THREE.Vector2(mousePos.x, mousePos.y), camera);

      // 检测与模型的交点
      const intersects = raycaster.intersectObjects(scene.children, true);

      if (intersects.length > 0) {
        const point = intersects[0].point;
        onClickPosition?.({
          x: point.x,
          y: point.y,
          z: point.z,
        });
      }
    },
    [clickNavEnabled, isAnimating, camera, scene, size, onClickPosition]
  );

  // 注册点击事件
  useEffect(() => {
    if (!clickNavEnabled) return;

    const canvas = document.querySelector('canvas');
    canvas?.addEventListener('click', handleClick);

    return () => {
      canvas?.removeEventListener('click', handleClick);
    };
  }, [clickNavEnabled, handleClick]);

  return (
    <>
      <OrbitControls
        ref={controlsRef}
        makeDefault
        minDistance={minDistance}
        maxDistance={maxDistance}
        enableDamping
        dampingFactor={0.05}
        rotateSpeed={0.5}
        panSpeed={0.5}
        zoomSpeed={1}
        enabled={!isAnimating}
      />

      {/* 控制面板 */}
      <div className={cn('absolute top-4 left-4 space-y-3', className)}>
        <ViewControlPanel
          currentView={currentPreset}
          onViewChange={(view) => {
            setCurrentPreset(view as typeof presetView);
            onPresetViewChange?.(view as typeof presetView);
          }}
          transitionEnabled={transitionEnabled}
          onTransitionToggle={setTransitionEnabled}
        />

        <ClickNavigationHint
          enabled={clickNavEnabled}
          onToggle={setClickNavEnabled}
        />
      </div>

      {/* 动画进度指示器 */}
      {isAnimating && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="bg-black/50 text-white px-4 py-2 rounded-lg text-sm">
            移动中...
          </div>
        </div>
      )}
    </>
  );
}

/**
 * 相机位置记录和回放 Hook
 */
export function useCameraPath() {
  const [path, setPath] = useState<Array<{ position: Point3D; target: Point3D; timestamp: number }>>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const recordInterval = useRef<NodeJS.Timeout | null>(null);

  const startRecording = useCallback(() => {
    setIsRecording(true);
    setPath([]);

    recordInterval.current = setInterval(() => {
      // 由组件实现实际的相机位置获取
    }, 100); // 每 100ms 记录一次
  }, []);

  const stopRecording = useCallback(() => {
    setIsRecording(false);
    if (recordInterval.current) {
      clearInterval(recordInterval.current);
      recordInterval.current = null;
    }
  }, []);

  const playPath = useCallback(
    async (camera: THREE.Camera, controls: any, duration: number = 5000) => {
      if (path.length === 0) return;

      setIsPlaying(true);

      for (let i = 0; i < path.length; i++) {
        const frame = path[i];
        const frameDuration = duration / path.length;

        await new Promise((resolve) => {
          animateCamera(
            camera,
            controls,
            new THREE.Vector3(frame.position.x, frame.position.y, frame.position.z),
            new THREE.Vector3(frame.target.x, frame.target.y, frame.target.z),
            frameDuration,
            resolve
          );
        });
      }

      setIsPlaying(false);
    },
    [path]
  );

  return {
    path,
    isRecording,
    isPlaying,
    startRecording,
    stopRecording,
    playPath,
  };
}

export default CameraController;
