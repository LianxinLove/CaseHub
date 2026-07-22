/**
 * 3D 模型查看器组件
 */

import { useRef, useEffect, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Grid, PerspectiveCamera, Environment, Stats } from '@react-three/drei';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader';
import * as THREE from 'three';
import { cn } from '@/utils';

interface ModelViewerProps {
  url: string;
  format?: 'stl' | 'glb' | 'gltf' | 'obj';
  className?: string;
  onLoad?: () => void;
  onError?: (error: Error) => void;
}

interface ModelProps {
  url: string;
  format: string;
  onLoad?: () => void;
  onError?: (error: Error) => void;
}

function Model({ url, format, onLoad, onError }: ModelProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const { scene } = useThree();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let loader: STLLoader | GLTFLoader | OBJLoader;
    let object: THREE.Object3D | THREE.BufferGeometry;

    const loadModel = async () => {
      try {
        switch (format) {
          case 'stl':
            loader = new STLLoader();
            object = await new Promise((resolve, reject) => {
              (loader as STLLoader).load(
                url,
                (geometry) => resolve(geometry),
                undefined,
                reject
              );
            });

            // STL 返回 BufferGeometry，需要创建 Mesh
            const material = new THREE.MeshStandardMaterial({
              color: 0x3b82f6,
              metalness: 0.3,
              roughness: 0.7,
              side: THREE.DoubleSide,
            });
            const mesh = new THREE.Mesh(object as THREE.BufferGeometry, material);
            meshRef.current = mesh;

            // 居中模型
            const box = new THREE.Box3().setFromObject(mesh);
            const center = box.getCenter(new THREE.Vector3());
            mesh.position.sub(center);

            // 缩放模型以适应场景
            const size = box.getSize(new THREE.Vector3());
            const maxDim = Math.max(size.x, size.y, size.z);
            const scale = 5 / maxDim;
            mesh.scale.set(scale, scale, scale);

            scene.add(mesh);
            break;

          case 'glb':
          case 'gltf':
            loader = new GLTFLoader();
            const gltf = await new Promise((resolve, reject) => {
              (loader as GLTFLoader).load(
                url,
                (gltf) => resolve(gltf),
                undefined,
                reject
              );
            });

            // GLTF 返回包含 scene 的对象
            const gltfScene = (gltf as any).scene;
            scene.add(gltfScene);

            // 居中和缩放
            const gltfBox = new THREE.Box3().setFromObject(gltfScene);
            const gltfCenter = gltfBox.getCenter(new THREE.Vector3());
            gltfScene.position.sub(gltfCenter);

            const gltfSize = gltfBox.getSize(new THREE.Vector3());
            const gltfMaxDim = Math.max(gltfSize.x, gltfSize.y, gltfSize.z);
            const gltfScale = 5 / gltfMaxDim;
            gltfScene.scale.set(gltfScale, gltfScale, gltfScale);

            // 启用阴影
            gltfScene.traverse((child) => {
              if (child instanceof THREE.Mesh) {
                child.castShadow = true;
                child.receiveShadow = true;
              }
            });

            if (meshRef.current) {
              meshRef.current = gltfScene as any;
            }
            break;

          case 'obj':
            loader = new OBJLoader();
            const obj = await new Promise((resolve, reject) => {
              (loader as OBJLoader).load(
                url,
                (obj) => resolve(obj),
                undefined,
                reject
              );
            });

            const objScene = obj as THREE.Object3D;
            scene.add(objScene);

            // 居中和缩放
            const objBox = new THREE.Box3().setFromObject(objScene);
            const objCenter = objBox.getCenter(new THREE.Vector3());
            objScene.position.sub(objCenter);

            const objSize = objBox.getSize(new THREE.Vector3());
            const objMaxDim = Math.max(objSize.x, objSize.y, objSize.z);
            const objScale = 5 / objMaxDim;
            objScene.scale.set(objScale, objScale, objScale);

            // 应用材质
            objScene.traverse((child) => {
              if (child instanceof THREE.Mesh) {
                child.material = new THREE.MeshStandardMaterial({
                  color: 0x3b82f6,
                  metalness: 0.3,
                  roughness: 0.7,
                  side: THREE.DoubleSide,
                });
                child.castShadow = true;
                child.receiveShadow = true;
              }
            });

            if (meshRef.current) {
              meshRef.current = objScene as any;
            }
            break;

          default:
            throw new Error(`Unsupported format: ${format}`);
        }

        onLoad?.();
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Failed to load model';
        setError(errorMsg);
        onError?.(new Error(errorMsg));
      }
    };

    loadModel();

    return () => {
      if (meshRef.current) {
        scene.remove(meshRef.current);
        if (meshRef.current instanceof THREE.Mesh) {
          meshRef.current.geometry.dispose();
          if (Array.isArray(meshRef.current.material)) {
            meshRef.current.material.forEach((m) => m.dispose());
          } else {
            meshRef.current.material.dispose();
          }
        }
      }
    };
  }, [url, format, scene, onLoad, onError]);

  if (error) {
    return null;
  }

  return null;
}

interface CameraControlsProps {
  presetView?: 'front' | 'back' | 'left' | 'right' | 'top' | 'bottom' | 'default';
  onReset?: () => void;
}

function CameraControls({ presetView = 'default', onReset }: CameraControlsProps) {
  const controlsRef = useRef<any>(null);
  const { camera } = useThree();

  useEffect(() => {
    if (!controlsRef.current) return;

    const positions = {
      front: [0, 0, 10],
      back: [0, 0, -10],
      left: [-10, 0, 0],
      right: [10, 0, 0],
      top: [0, 10, 0],
      bottom: [0, -10, 0],
      default: [8, 6, 8],
    };

    const target = positions[presetView];
    if (target) {
      camera.position.set(...target);
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
    }
  }, [presetView, camera]);

  useEffect(() => {
    if (onReset && controlsRef.current) {
      onReset();
    }
  }, [onReset]);

  return (
    <>
      <OrbitControls
        ref={controlsRef}
        makeDefault
        minDistance={2}
        maxDistance={20}
        enableDamping
        dampingFactor={0.05}
        rotateSpeed={0.5}
        panSpeed={0.5}
        zoomSpeed={1}
      />
    </>
  );
}

interface ViewerControlsProps {
  presetView: CameraControlsProps['presetView'];
  setPresetView: (view: CameraControlsProps['presetView']) => void;
  onReset: () => void;
  autoRotate: boolean;
  setAutoRotate: (rotate: boolean) => void;
  showGrid: boolean;
  setShowGrid: (show: boolean) => void;
}

export function ViewerControls({
  presetView,
  setPresetView,
  onReset,
  autoRotate,
  setAutoRotate,
  showGrid,
  setShowGrid,
}: ViewerControlsProps) {
  const views: { key: CameraControlsProps['presetView']; label: string }[] = [
    { key: 'front', label: '正面' },
    { key: 'back', label: '背面' },
    { key: 'left', label: '左侧' },
    { key: 'right', label: '右侧' },
    { key: 'top', label: '顶部' },
    { key: 'bottom', label: '底部' },
  ];

  return (
    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-black/50 backdrop-blur-sm rounded-lg px-4 py-2">
      <div className="flex items-center gap-1">
        {views.map((view) => (
          <button
            key={view.key}
            onClick={() => setPresetView(view.key)}
            className={cn(
              'px-3 py-1.5 rounded-md text-xs font-medium transition-colors',
              presetView === view.key
                ? 'bg-blue-600 text-white'
                : 'text-gray-300 hover:bg-white/10'
            )}
          >
            {view.label}
          </button>
        ))}
        <div className="w-px h-6 bg-white/20 mx-1" />
        <button
          onClick={onReset}
          className="px-3 py-1.5 rounded-md text-xs font-medium text-gray-300 hover:bg-white/10 transition-colors"
        >
          复位
        </button>
      </div>
      <div className="w-px h-6 bg-white/20" />
      <div className="flex items-center gap-1">
        <button
          onClick={() => setAutoRotate(!autoRotate)}
          className={cn(
            'p-2 rounded-md transition-colors',
            autoRotate ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-white/10'
          )}
          title="自动旋转"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
        </button>
        <button
          onClick={() => setShowGrid(!showGrid)}
          className={cn(
            'p-2 rounded-md transition-colors',
            showGrid ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-white/10'
          )}
          title="显示网格"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
          </svg>
        </button>
      </div>
    </div>
  );
}

interface LoadingStateProps {
  progress?: number;
}

function LoadingState({ progress }: LoadingStateProps) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-900/50 backdrop-blur-sm">
      <div className="text-center">
        <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-gray-300 border-t-blue-600 mb-4" />
        <p className="text-sm text-white">
          {progress !== undefined ? `加载中... ${Math.round(progress)}%` : '加载中...'}
        </p>
      </div>
    </div>
  );
}

interface ErrorStateProps {
  error: string;
  onRetry?: () => void;
}

function ErrorState({ error, onRetry }: ErrorStateProps) {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-gray-900/50 backdrop-blur-sm">
      <div className="text-center text-white">
        <svg className="h-12 w-12 mx-auto mb-4 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <p className="mb-4">{error}</p>
        {onRetry && (
          <button
            onClick={onRetry}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            重试
          </button>
        )}
      </div>
    </div>
  );
}

export function ModelViewer({ url, format = 'stl', className, onLoad, onError }: ModelViewerProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [presetView, setPresetView] = useState<CameraControlsProps['presetView']>('default');
  const [autoRotate, setAutoRotate] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [key, setKey] = useState(0);

  const handleLoad = () => {
    setLoading(false);
    onLoad?.();
  };

  const handleError = (err: Error) => {
    setLoading(false);
    setError(err.message);
    onError?.(err);
  };

  const handleRetry = () => {
    setLoading(true);
    setError(null);
    setKey((prev) => prev + 1);
  };

  const handleReset = () => {
    setPresetView('default');
    setAutoRotate(false);
  };

  return (
    <div className={cn('relative w-full h-full bg-gradient-to-br from-gray-900 to-gray-800', className)}>
      <Canvas key={key} shadows>
        <PerspectiveCamera makeDefault position={[8, 6, 8]} fov={50} />

        <CameraControls
          presetView={presetView}
          onReset={handleReset}
        />

        {showGrid && <Grid args={[20, 20]} cellColor="#6b7280" sectionColor="#374151" />}

        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
        <directionalLight position={[-10, -10, -5]} intensity={0.5} />

        <Environment preset="studio" />

        <Model url={url} format={format} onLoad={handleLoad} onError={handleError} />
      </Canvas>

      {loading && <LoadingState />}
      {error && <ErrorState error={error} onRetry={handleRetry} />}
      {!loading && !error && (
        <ViewerControls
          presetView={presetView}
          setPresetView={setPresetView}
          onReset={handleReset}
          autoRotate={autoRotate}
          setAutoRotate={setAutoRotate}
          showGrid={showGrid}
          setShowGrid={setShowGrid}
        />
      )}
    </div>
  );
}
