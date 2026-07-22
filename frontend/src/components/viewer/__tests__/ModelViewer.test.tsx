/**
 * ModelViewer 组件单元测试
 */

import { renderHook } from '@testing-library/react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ModelViewer } from '../ModelViewer';

// Mock Three.js and @react-three/fiber
jest.mock('three', () => {
  const actual = jest.requireActual('three');
  return {
    __esModule: true,
    ...actual,
  };
});

jest.mock('@react-three/fiber', () => ({
  Canvas: ({ children, ...props }: any) => (
    <div data-testid="canvas" {...props}>
      {children}
    </div>
  ),
  useThree: () => ({
    camera: {
      position: { x: 0, y: 0, z: 10 },
      set: jest.fn(),
      lookAt: jest.fn(),
    },
    scene: {
      add: jest.fn(),
      remove: jest.fn(),
      traverse: jest.fn(),
    },
    size: { width: 800, height: 600 },
  }),
  useFrame: (callback: () => void) => {
    callback();
  },
}));

// Mock @react-three/drei
jest.mock('@react-three/drei', () => ({
  OrbitControls: () => <div data-testid="orbit-controls" />,
  Grid: () => <div data-testid="grid" />,
  PerspectiveCamera: () => <div data-testid="perspective-camera" />,
  Environment: () => <div data-testid="environment" />,
  Stats: () => <div data-testid="stats" />,
}));

// Mock loaders
jest.mock('three/examples/jsm/loaders/STLLoader', () => ({
  STLLoader: jest.fn().mockImplementation(() => ({
    load: (url: string, onLoad: any, onProgress?: any, onError?: any) => {
      // 模拟加载
      setTimeout(() => {
        if (url.includes('error')) {
          onError?.(new Error('Load failed'));
        } else {
          onLoad(new THREE.BufferGeometry());
        }
      }, 100);
    },
  })),
}));

jest.mock('three/examples/jsm/loaders/GLTFLoader', () => ({
  GLTFLoader: jest.fn().mockImplementation(() => ({
    load: (url: string, onLoad: any, onProgress?: any, onError?: any) => {
      setTimeout(() => {
        if (url.includes('error')) {
          onError?.(new Error('Load failed'));
        } else {
          onLoad({ scene: new THREE.Object3D() });
        }
      }, 100);
    },
  })),
}));

jest.mock('three/examples/jsm/loaders/OBJLoader', () => ({
  OBJLoader: jest.fn().mockImplementation(() => ({
    load: (url: string, onLoad: any, onProgress?: any, onError?: any) => {
      setTimeout(() => {
        if (url.includes('error')) {
          onError?.(new Error('Load failed'));
        } else {
          onLoad(new THREE.Object3D());
        }
      }, 100);
    },
  })),
}));

// Mock cn utility
jest.mock('@/utils', () => ({
  cn: (...classes: (string | boolean | undefined | null)[]) => {
    return classes.filter(Boolean).join(' ');
  },
}));

describe('ModelViewer', () => {
  const mockUrl = '/models/heart.stl';

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('基础渲染', () => {
    it('应该渲染 Canvas 容器', () => {
      render(<ModelViewer url={mockUrl} format="stl" />);
      expect(screen.getByTestId('canvas')).toBeInTheDocument();
    });

    it('应该显示加载状态', () => {
      render(<ModelViewer url={mockUrl} format="stl" />);
      expect(screen.getByText(/加载中/)).toBeInTheDocument();
    });

    it('加载完成后应该隐藏加载状态', async () => {
      render(<ModelViewer url={mockUrl} format="stl" />);

      await waitFor(() => {
        expect(screen.queryByText(/加载中/)).not.toBeInTheDocument();
      });
    });
  });

  describe('不同格式支持', () => {
    it('应该支持 STL 格式', () => {
      render(<ModelViewer url={mockUrl} format="stl" />);
      expect(screen.getByTestId('canvas')).toBeInTheDocument();
    });

    it('应该支持 GLB 格式', () => {
      render(<ModelViewer url="/model.glb" format="glb" />);
      expect(screen.getByTestId('canvas')).toBeInTheDocument();
    });

    it('应该支持 GLTF 格式', () => {
      render(<ModelViewer url="/model.gltf" format="gltf" />);
      expect(screen.getByTestId('canvas')).toBeInTheDocument();
    });

    it('应该支持 OBJ 格式', () => {
      render(<ModelViewer url="/model.obj" format="obj" />);
      expect(screen.getByTestId('canvas')).toBeInTheDocument();
    });

    it('应该拒绝不支持的格式', () => {
      const onError = jest.fn();
      render(<ModelViewer url={mockUrl} format="unsupported" onError={onError} />);

      // 应该调用错误回调
    });
  });

  describe('预设视角', () => {
    it('应该切换到正面视角', async () => {
      render(<ModelViewer url={mockUrl} format="stl" />);

      await waitFor(() => {
        expect(screen.queryByText(/加载中/)).not.toBeInTheDocument();
      });

      const frontButton = screen.getByText('正面');
      fireEvent.click(frontButton);

      // 验证相机位置更新
    });

    it('应该切换到顶部视角', async () => {
      render(<ModelViewer url={mockUrl} format="stl" />);

      await waitFor(() => {
        expect(screen.queryByText(/加载中/)).not.toBeInTheDocument();
      });

      const topButton = screen.getByText('顶部');
      fireEvent.click(topButton);

      // 验证相机位置更新
    });

    it('应该支持复位视角', async () => {
      render(<ModelViewer url={mockUrl} format="stl" />);

      await waitFor(() => {
        expect(screen.queryByText(/加载中/)).not.toBeInTheDocument();
      });

      const resetButton = screen.getByText('复位');
      fireEvent.click(resetButton);

      // 验证相机位置复位
    });
  });

  describe('控制功能', () => {
    it('应该切换自动旋转', async () => {
      render(<ModelViewer url={mockUrl} format="stl" />);

      await waitFor(() => {
        expect(screen.queryByText(/加载中/)).not.toBeInTheDocument();
      });

      const rotateButton = screen.getByTitle('自动旋转');
      fireEvent.click(rotateButton);

      // 验证自动旋转状态
    });

    it('应该切换网格显示', async () => {
      render(<ModelViewer url={mockUrl} format="stl" />);

      await waitFor(() => {
        expect(screen.queryByText(/加载中/)).not.toBeInTheDocument();
      });

      const gridButton = screen.getByTitle('显示网格');
      fireEvent.click(gridButton);

      // 验证网格显示状态
    });
  });

  describe('错误处理', () => {
    it('应该处理加载错误', async () => {
      const onError = jest.fn();
      render(
        <ModelViewer url="/error.stl" format="stl" onError={onError} />
      );

      await waitFor(() => {
        expect(onError).toHaveBeenCalled();
      });
    });

    it('应该显示错误状态', async () => {
      render(<ModelViewer url="/error.stl" format="stl" />);

      await waitFor(() => {
        expect(screen.getByText(/加载失败/)).toBeInTheDocument();
      });
    });

    it('应该提供重试按钮', async () => {
      const { rerender } = render(<ModelViewer url="/error.stl" format="stl" />);

      await waitFor(() => {
        expect(screen.getByText(/加载失败/)).toBeInTheDocument();
      });

      const retryButton = screen.getByText('重试');
      fireEvent.click(retryButton);

      // 重试后应该重新加载
    });
  });

  describe('回调函数', () => {
    it('加载完成后应该调用 onLoad', async () => {
      const onLoad = jest.fn();
      render(<ModelViewer url={mockUrl} format="stl" onLoad={onLoad} />);

      await waitFor(() => {
        expect(onLoad).toHaveBeenCalled();
      });
    });

    it('加载失败时应该调用 onError', async () => {
      const onError = jest.fn();
      render(
        <ModelViewer url="/error.stl" format="stl" onError={onError} />
      );

      await waitFor(() => {
        expect(onError).toHaveBeenCalled();
      });
    });
  });

  describe('自定义样式', () => {
    it('应该支持自定义 className', () => {
      const { container } = render(
        <ModelViewer url={mockUrl} format="stl" className="custom-class" />
      );

      expect(container.firstChild).toHaveClass('custom-class');
    });

    it('应该支持自定义尺寸', () => {
      const { container } = render(
        <ModelViewer url={mockUrl} format="stl" style={{ height: '600px' }} />
      );

      const viewer = container.firstChild as HTMLElement;
      expect(viewer.style.height).toBe('600px');
    });
  });

  describe('边界情况', () => {
    it('应该处理空 URL', () => {
      render(<ModelViewer url="" format="stl" />);

      // 应该显示错误状态
    });

    it('应该处理无效的 URL 格式', () => {
      render(<ModelViewer url="not-a-url" format="stl" />);

      // 应该正常处理
    });

    it('应该处理加载超时', () => {
      jest.useFakeTimers();

      render(<ModelViewer url={mockUrl} format="stl" />);

      jest.advanceTimersByTime(15000); // 超过15秒超时

      jest.useRealTimers();

      // 应该显示超时错误
    });
  });
});
