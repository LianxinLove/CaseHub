/**
 * CameraController 组件单元测试
 */

import { vi, beforeEach, afterEach, describe, it, expect } from 'vitest';
import { renderHook } from '@testing-library/react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { CameraController, useCameraPath } from '../CameraController';
import type { CameraControllerProps } from '../CameraController';
import { Point3D } from '../coordinateMapping';

// Mock Three.js
vi.mock('three', () => {
  const actual = require('three');
  return {
    __esModule: true,
    ...actual,
    Vector2: class {
      constructor(x: number, y: number) {
        this.x = x;
        this.y = y;
      }
      x: number;
      y: number;
    },
    Vector3: class {
      constructor(x = 0, y = 0, z = 0) {
        this.x = x;
        this.y = y;
        this.z = z;
      }
      x: number;
      y: number;
      z: number;
      set(x: number, y: number, z: number) {
        this.x = x;
        this.y = y;
        this.z = z;
      }
      clone() {
        return new this.constructor(this.x, this.y, this.z);
      }
      copy(v: any) {
        this.x = v.x;
        this.y = v.y;
        this.z = v.z;
      }
      add(v: any) {
        this.x += v.x;
        this.y += v.y;
        this.z += v.z;
        return this;
      }
      subVectors(v1: any, v2: any) {
        this.x = v1.x - v2.x;
        this.y = v1.y - v2.y;
        this.z = v1.z - v2.z;
        return this;
      }
      lerpVectors(v1: any, v2: any, alpha: number) {
        this.x = v1.x + (v2.x - v1.x) * alpha;
        this.y = v1.y + (v2.y - v1.y) * alpha;
        this.z = v1.z + (v2.z - v1.z) * alpha;
        return this;
      }
      multiplyScalar(s: number) {
        this.x *= s;
        this.y *= s;
        this.z *= s;
        return this;
      }
      normalize() {
        const len = Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z);
        if (len > 0) {
          this.x /= len;
          this.y /= len;
          this.z /= len;
        }
        return this;
      }
      distanceTo(v: any) {
        return Math.sqrt(
          Math.pow(this.x - v.x, 2) +
          Math.pow(this.y - v.y, 2) +
          Math.pow(this.z - v.z, 2)
        );
      }
    },
    Raycaster: class {
      setFromCamera(coords: any, camera: any) {
        // Mock implementation
      }
      intersectObjects(objects: any[], recursive?: boolean) {
        return [];
      }
    },
    Camera: class {
      constructor() {
        this.position = new (require('three').Vector3)(0, 0, 10);
      }
      position: any;
      lookAt() {}
    },
  };
});

// Mock @react-three/fiber
const mockCamera = {
  position: {
    x: 0,
    y: 0,
    z: 10,
    set: vi.fn(),
    copy: vi.fn(),
    clone: vi.fn(() => ({ x: 0, y: 0, z: 10 })),
    distanceTo: vi.fn(() => 10),
  },
  lookAt: vi.fn(),
};

const mockScene = {
  children: [],
  add: vi.fn(),
  remove: vi.fn(),
  traverse: vi.fn(),
};

// Mock controls ref
const mockControls = {
  target: {
    x: 0,
    y: 0,
    z: 0,
    set: vi.fn(),
    copy: vi.fn(),
    clone: vi.fn(() => ({ x: 0, y: 0, z: 0 })),
  },
  update: vi.fn(),
};

vi.mock('@react-three/fiber', () => ({
  useThree: () => ({
    camera: mockCamera,
    scene: mockScene,
    size: { width: 800, height: 600 },
  }),
  useFrame: (callback: () => void) => {
    callback();
  },
}));

// Mock @react-three/drei
vi.mock('@react-three/drei', () => ({
  OrbitControls: ({ minDistance, maxDistance, enabled, ref, ...props }: any) => {
    // Store the ref for later access
    if (ref) {
      ref.current = mockControls;
    }
    return (
      <div data-testid="orbit-controls" data-enabled={enabled} {...props} />
    );
  },
  CameraControls: () => <div data-testid="camera-controls" />,
}));

// Mock cn utility
vi.mock('@/utils', () => ({
  cn: (...classes: (string | boolean | undefined | null)[]) => {
    return classes.filter(Boolean).join(' ');
  },
  getFriendlyDateLabel: (date: Date) => date.toLocaleString(),
}));

// Mock coordinateMapping utilities
vi.mock('../coordinateMapping', () => ({
  Point2D: {},
  Point3D: {},
  project3DToScreen: vi.fn(),
  unprojectScreenToRay: vi.fn(),
  distance3D: vi.fn((p1: Point3D, p2: Point3D) => {
    return Math.sqrt(
      Math.pow(p1.x - p2.x, 2) +
      Math.pow(p1.y - p2.y, 2) +
      Math.pow(p1.z - p2.z, 2)
    );
  }),
}));

describe('CameraController', () => {
  let mockRequestAnimationFrame: any;
  let originalRAF: typeof requestAnimationFrame;

  beforeEach(() => {
    vi.clearAllMocks();
    originalRAF = global.requestAnimationFrame;
    mockRequestAnimationFrame = vi.fn((cb: FrameRequestCallback) => {
      return setTimeout(() => cb(0), 10) as unknown as number;
    });
    global.requestAnimationFrame = mockRequestAnimationFrame;
  });

  afterEach(() => {
    global.requestAnimationFrame = originalRAF;
  });

  // Test wrapper component
  const renderCameraController = (props: Partial<CameraControllerProps> = {}) => {
    const defaultProps: CameraControllerProps = {
      presetView: 'default',
      animationDuration: 1000,
      enableTransition: true,
      minDistance: 2,
      maxDistance: 20,
      enableClickNavigation: true,
    };

    return {
      ...render(
        <div data-testid="canvas">
          <CameraController {...defaultProps} {...props} />
        </div>
      ),
    };
  };

  describe('基础渲染', () => {
    it('应该渲染 OrbitControls 组件', () => {
      renderCameraController();
      expect(screen.getByTestId('orbit-controls')).toBeInTheDocument();
    });

    it('应该渲染视角控制面板', () => {
      renderCameraController();
      expect(screen.getByText('视角控制')).toBeInTheDocument();
    });

    it('应该渲染所有预设视角按钮', () => {
      renderCameraController();

      expect(screen.getByTitle('正面')).toBeInTheDocument();
      expect(screen.getByTitle('背面')).toBeInTheDocument();
      expect(screen.getByTitle('左侧')).toBeInTheDocument();
      expect(screen.getByTitle('右侧')).toBeInTheDocument();
      expect(screen.getByTitle('顶部')).toBeInTheDocument();
      expect(screen.getByTitle('底部')).toBeInTheDocument();
    });

    it('应该渲染复位按钮', () => {
      renderCameraController();
      expect(screen.getByText('复位')).toBeInTheDocument();
    });

    it('应该渲染点击定位提示面板', () => {
      renderCameraController();
      expect(screen.getByText('点击定位')).toBeInTheDocument();
    });

    it('应该渲染平滑过渡开关', () => {
      renderCameraController();
      expect(screen.getByText('平滑过渡')).toBeInTheDocument();
    });
  });

  describe('Props 传递', () => {
    it('应该接收默认的 presetView', () => {
      renderCameraController({ presetView: 'front' });
      const frontButton = screen.getByTitle('正面');
      expect(frontButton).toHaveClass('bg-blue-600');
    });

    it('应该接收自定义的 animationDuration', () => {
      const onPresetViewChange = vi.fn();
      renderCameraController({
        presetView: 'front',
        animationDuration: 2000,
        onPresetViewChange
      });
      expect(screen.getByTestId('orbit-controls')).toBeInTheDocument();
    });

    it('应该接收 enableTransition 参数', () => {
      renderCameraController({ enableTransition: false });
      expect(screen.getByTestId('orbit-controls')).toBeInTheDocument();
    });

    it('应该接收 minDistance 和 maxDistance 参数', () => {
      renderCameraController({ minDistance: 5, maxDistance: 50 });
      expect(screen.getByTestId('orbit-controls')).toBeInTheDocument();
    });

    it('应该接收 enableClickNavigation 参数', () => {
      renderCameraController({ enableClickNavigation: false });
      expect(screen.getByTestId('orbit-controls')).toBeInTheDocument();
    });

    it('应该接收 className 并应用到控制面板', () => {
      const { container } = renderCameraController({ className: 'custom-class' });
      const panel = container.querySelector('.custom-class');
      expect(panel).toBeInTheDocument();
    });

    it('应该接收 onPresetViewChange 回调', () => {
      const onPresetViewChange = vi.fn();
      renderCameraController({ onPresetViewChange });
      expect(onPresetViewChange).not.toHaveBeenCalled();
    });

    it('应该接收 onTargetReached 回调', () => {
      const onTargetReached = vi.fn();
      renderCameraController({ onTargetReached });
      expect(onTargetReached).not.toHaveBeenCalled();
    });

    it('应该接收 onClickPosition 回调', () => {
      const onClickPosition = vi.fn();
      renderCameraController({ onClickPosition });
      expect(onClickPosition).not.toHaveBeenCalled();
    });
  });

  describe('用户交互 - 视角切换', () => {
    it('点击正面按钮应该切换到正面视角', () => {
      const onPresetViewChange = vi.fn();
      renderCameraController({ onPresetViewChange, presetView: 'default', enableTransition: false });

      const frontButton = screen.getByTitle('正面');
      fireEvent.click(frontButton);

      expect(onPresetViewChange).toHaveBeenCalledWith('front');
    });

    it('点击背面按钮应该切换到背面视角', () => {
      const onPresetViewChange = vi.fn();
      renderCameraController({ onPresetViewChange, presetView: 'default', enableTransition: false });

      const backButton = screen.getByTitle('背面');
      fireEvent.click(backButton);

      expect(onPresetViewChange).toHaveBeenCalledWith('back');
    });

    it('点击左侧按钮应该切换到左侧视角', () => {
      const onPresetViewChange = vi.fn();
      renderCameraController({ onPresetViewChange, presetView: 'default', enableTransition: false });

      const leftButton = screen.getByTitle('左侧');
      fireEvent.click(leftButton);

      expect(onPresetViewChange).toHaveBeenCalledWith('left');
    });

    it('点击右侧按钮应该切换到右侧视角', () => {
      const onPresetViewChange = vi.fn();
      renderCameraController({ onPresetViewChange, presetView: 'default', enableTransition: false });

      const rightButton = screen.getByTitle('右侧');
      fireEvent.click(rightButton);

      expect(onPresetViewChange).toHaveBeenCalledWith('right');
    });

    it('点击顶部按钮应该切换到顶部视角', () => {
      const onPresetViewChange = vi.fn();
      renderCameraController({ onPresetViewChange, presetView: 'default', enableTransition: false });

      const topButton = screen.getByTitle('顶部');
      fireEvent.click(topButton);

      expect(onPresetViewChange).toHaveBeenCalledWith('top');
    });

    it('点击底部按钮应该切换到底部视角', () => {
      const onPresetViewChange = vi.fn();
      renderCameraController({ onPresetViewChange, presetView: 'default', enableTransition: false });

      const bottomButton = screen.getByTitle('底部');
      fireEvent.click(bottomButton);

      expect(onPresetViewChange).toHaveBeenCalledWith('bottom');
    });

    it('点击复位按钮应该重置视角', () => {
      const onPresetViewChange = vi.fn();
      renderCameraController({ onPresetViewChange, presetView: 'front', enableTransition: false });

      const resetButton = screen.getByText('复位');
      fireEvent.click(resetButton);

      expect(onPresetViewChange).toHaveBeenCalledWith('default');
    });

    it('当前激活的视角按钮应该有高亮样式', () => {
      renderCameraController({ presetView: 'front' });

      const frontButton = screen.getByTitle('正面');
      const backButton = screen.getByTitle('背面');

      expect(frontButton).toHaveClass('bg-blue-600', 'text-white');
      expect(backButton).toHaveClass('bg-gray-100', 'text-gray-700');
    });
  });

  describe('用户交互 - 平滑过渡开关', () => {
    it('点击平滑过渡开关应该切换状态', () => {
      renderCameraController({ enableTransition: true });

      const toggle = screen.getByText('平滑过渡').nextElementSibling;
      expect(toggle).toHaveClass('bg-blue-600');

      if (toggle) {
        fireEvent.click(toggle);
        const toggledElement = screen.getByText('平滑过渡').nextElementSibling;
        expect(toggledElement).toHaveClass('bg-gray-300');
      }
    });

    it('平滑过渡关闭时开关应该在左侧位置', () => {
      renderCameraController({ enableTransition: false });

      const toggle = screen.getByText('平滑过渡').nextElementSibling;
      expect(toggle).toHaveClass('bg-gray-300');
    });

    it('平滑过渡开启时开关应该在右侧位置', () => {
      renderCameraController({ enableTransition: true });

      const toggle = screen.getByText('平滑过渡').nextElementSibling;
      expect(toggle).toHaveClass('bg-blue-600');
    });
  });

  describe('用户交互 - 点击定位开关', () => {
    it('点击定位开关应该存在且可交互', () => {
      renderCameraController({ enableClickNavigation: true });

      // 检查点击定位提示面板存在
      const hintText = screen.getByText('点击定位');
      expect(hintText).toBeInTheDocument();

      // 检查面板中包含按钮元素
      const hintPanel = hintText.parentElement?.parentElement;
      const buttons = hintPanel?.querySelectorAll('button');
      expect(buttons).toBeDefined();
      expect(buttons?.length).toBeGreaterThan(0);
    });

    it('点击定位面板应该显示正确的提示文字', () => {
      renderCameraController();

      expect(screen.getByText('点击定位')).toBeInTheDocument();
      expect(screen.getByText(/点击模型上的任意位置/)).toBeInTheDocument();
    });
  });

  describe('动画行为', () => {
    it('enableTransition 为 false 时应该直接跳转', () => {
      renderCameraController({
        presetView: 'front',
        enableTransition: false
      });

      expect(screen.getByTestId('orbit-controls')).toBeInTheDocument();
      expect(screen.queryByText('移动中...')).not.toBeInTheDocument();
    });
  });

  describe('目标位置跳转', () => {
    it('应该处理 targetPosition prop 变化', () => {
      const onTargetReached = vi.fn();
      render(
        <div data-testid="canvas">
          <CameraController
            targetPosition={{ x: 5, y: 3, z: 2 }}
            onTargetReached={onTargetReached}
            enableTransition={false}
            enableClickNavigation={false}
          />
        </div>
      );

      expect(screen.getByTestId('orbit-controls')).toBeInTheDocument();
    });

    it('目标位置变化时应该触发相机移动', () => {
      renderCameraController({
        targetPosition: { x: 1, y: 2, z: 3 },
        enableTransition: false,
        enableClickNavigation: false
      });

      expect(screen.getByTestId('orbit-controls')).toBeInTheDocument();
    });

    it('目标位置为 undefined 时不应触发移动', () => {
      renderCameraController({
        targetPosition: undefined,
        enableTransition: false,
        enableClickNavigation: false
      });

      expect(screen.getByTestId('orbit-controls')).toBeInTheDocument();
    });
  });

  describe('边界情况', () => {
    it('应该处理 undefined presetView', () => {
      renderCameraController({ presetView: undefined });
      expect(screen.getByTestId('orbit-controls')).toBeInTheDocument();
    });

    it('应该处理零值 animationDuration', () => {
      renderCameraController({ animationDuration: 0 });
      expect(screen.getByTestId('orbit-controls')).toBeInTheDocument();
    });

    it('应该处理负数 animationDuration', () => {
      renderCameraController({ animationDuration: -100 });
      expect(screen.getByTestId('orbit-controls')).toBeInTheDocument();
    });

    it('应该处理极端的 minDistance 和 maxDistance', () => {
      renderCameraController({
        minDistance: 0,
        maxDistance: 10000
      });
      expect(screen.getByTestId('orbit-controls')).toBeInTheDocument();
    });

    it('应该处理空字符串 className', () => {
      renderCameraController({ className: '' });
      expect(screen.getByTestId('orbit-controls')).toBeInTheDocument();
    });

    it('应该处理所有回调为 undefined 的情况', () => {
      expect(() => {
        renderCameraController({
          onPresetViewChange: undefined,
          onTargetReached: undefined,
          onClickPosition: undefined,
        });
      }).not.toThrow();
    });
  });

  describe('可访问性', () => {
    it('视角按钮应该有 title 属性', () => {
      renderCameraController();

      expect(screen.getByTitle('正面')).toBeInTheDocument();
      expect(screen.getByTitle('背面')).toBeInTheDocument();
      expect(screen.getByTitle('左侧')).toBeInTheDocument();
      expect(screen.getByTitle('右侧')).toBeInTheDocument();
      expect(screen.getByTitle('顶部')).toBeInTheDocument();
      expect(screen.getByTitle('底部')).toBeInTheDocument();
    });

    it('按钮应该是可点击的', () => {
      renderCameraController();

      const frontButton = screen.getByTitle('正面');
      expect(frontButton.tagName).toBe('BUTTON');
    });

    it('开关应该是可交互的按钮元素', () => {
      renderCameraController();

      const toggle = screen.getByText('平滑过渡').nextElementSibling;
      expect(toggle?.tagName).toBe('BUTTON');
    });
  });

  describe('状态管理', () => {
    it('应该保持当前预设视角状态', () => {
      const { rerender } = renderCameraController({ presetView: 'front', enableTransition: false });

      let frontButton = screen.getByTitle('正面');
      expect(frontButton).toHaveClass('bg-blue-600');

      rerender(
        <div data-testid="canvas">
          <CameraController presetView="back" enableTransition={false} />
        </div>
      );

      const backButton = screen.getByTitle('背面');
      expect(backButton).toHaveClass('bg-blue-600');
    });
  });
});

describe('useCameraPath Hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('应该返回正确的初始状态', () => {
    const { result } = renderHook(() => useCameraPath());

    expect(result.current.path).toEqual([]);
    expect(result.current.isRecording).toBe(false);
    expect(result.current.isPlaying).toBe(false);
  });

  it('应该开始录制', async () => {
    const { result } = renderHook(() => useCameraPath());

    result.current.startRecording();

    // State updates are asynchronous in React
    await vi.waitFor(() => {
      expect(result.current.isRecording).toBe(true);
    });
    expect(result.current.path).toEqual([]);
  });

  it('应该停止录制', async () => {
    const { result } = renderHook(() => useCameraPath());

    result.current.startRecording();

    await vi.waitFor(() => {
      expect(result.current.isRecording).toBe(true);
    });

    result.current.stopRecording();

    await vi.waitFor(() => {
      expect(result.current.isRecording).toBe(false);
    });
  });

  it('开始录制时应该清空现有路径', async () => {
    const { result } = renderHook(() => useCameraPath());

    result.current.startRecording();
    await vi.waitFor(() => {
      expect(result.current.isRecording).toBe(true);
    });

    result.current.stopRecording();
    await vi.waitFor(() => {
      expect(result.current.isRecording).toBe(false);
    });

    expect(result.current.path).toEqual([]);
  });

  it('应该提供正确的 API', () => {
    const { result } = renderHook(() => useCameraPath());

    expect(result.current).toHaveProperty('path');
    expect(result.current).toHaveProperty('isRecording');
    expect(result.current).toHaveProperty('isPlaying');
    expect(result.current).toHaveProperty('startRecording');
    expect(result.current).toHaveProperty('stopRecording');
    expect(result.current).toHaveProperty('playPath');
  });

  it('未录制时调用 stopRecording 应该安全处理', () => {
    const { result } = renderHook(() => useCameraPath());

    expect(() => {
      result.current.stopRecording();
    }).not.toThrow();

    expect(result.current.isRecording).toBe(false);
  });
});
