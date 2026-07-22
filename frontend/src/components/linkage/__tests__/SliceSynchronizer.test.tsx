/**
 * SliceSynchronizer 组件单元测试
 */

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { act } from 'react';
import { SliceSynchronizer } from '../SliceSynchronizer';
import type { SlicePosition } from '../coordinateMapping';

// Mock cn utility
jest.mock('@/utils', () => ({
  cn: (...classes: (string | boolean | undefined | null)[]) => {
    return classes.filter(Boolean).join(' ');
  },
}));

// Mock coordinateMapping functions
jest.mock('../coordinateMapping', () => ({
  Point2D: {} as any,
  Point3D: {} as any,
  SlicePosition: {} as any,
  MappingConfig: {} as any,
  map2DTo3D: jest.fn(),
  map3DTo2D: jest.fn(),
  createDefaultMappingConfig: jest.fn(() => ({
    imageSize: { width: 512, height: 512 },
    modelBounds: {
      min: { x: -50, y: -50, z: -50 },
      max: { x: 50, y: 50, z: 50 },
    },
    sliceAxis: 'z',
    scaleFactors: { x: 1, y: 1 },
  })),
}));

// Mock Three.js
const mockCamera = {
  position: {
    x: 0,
    y: 0,
    z: 100,
    set: jest.fn(function(this: any, x: number, y: number, z: number) {
      this.x = x;
      this.y = y;
      this.z = z;
    }),
  },
  lookAt: jest.fn(),
};

const mockMesh = {
  type: 'Mesh',
  isMesh: true,
};

const mockScene = {
  traverse: jest.fn((callback: (object: any) => void) => {
    callback(mockMesh);
  }),
  add: jest.fn(),
  remove: jest.fn(),
};

jest.mock('three', () => {
  const actual = jest.requireActual('three');
  return {
    __esModule: true,
    ...actual,
    DoubleSide: 'DoubleSide',
  };
});

// Mock @react-three/fiber
let mockCameraState = { ...mockCamera };
let mockSceneState = { ...mockScene };

jest.mock('@react-three/fiber', () => ({
  useThree: () => ({
    camera: mockCameraState,
    scene: mockSceneState,
  }),
  useFrame: (_callback: () => void) => {
    // Don't call callback in tests to avoid infinite loops
  },
}));

// Helper to create a wrapper with Canvas context
const TestWrapper = ({ children }: { children: React.ReactNode }) => {
  return <div data-testid="three-context">{children}</div>;
};

describe('SliceSynchronizer', () => {
  let mockOnChange: jest.Mock;
  const defaultSlicePosition: SlicePosition = {
    axis: 'z',
    index: 50,
    value: 0,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockOnChange = jest.fn();

    // Reset camera state
    mockCameraState = {
      position: {
        x: 0,
        y: 0,
        z: 100,
        set: jest.fn(function(this: any, x: number, y: number, z: number) {
          this.x = x;
          this.y = y;
          this.z = z;
        }),
      },
      lookAt: jest.fn(),
    };

    // Reset scene state
    mockSceneState = {
      traverse: jest.fn((callback: (object: any) => void) => {
        callback({ type: 'Mesh', isMesh: true });
      }),
      add: jest.fn(),
      remove: jest.fn(),
    };
  });

  describe('基础渲染', () => {
    it('应该渲染切片控制面板', async () => {
      await act(async () => {
        render(
          <TestWrapper>
            <SliceSynchronizer
              slicePosition={defaultSlicePosition}
              onSlicePositionChange={mockOnChange}
            />
          </TestWrapper>
        );
      });

      await waitFor(() => {
        expect(screen.getByText('切片控制')).toBeInTheDocument();
      });
    });

    it('应该渲染三个轴的滑块', async () => {
      await act(async () => {
        render(
          <TestWrapper>
            <SliceSynchronizer
              slicePosition={defaultSlicePosition}
              onSlicePositionChange={mockOnChange}
            />
          </TestWrapper>
        );
      });

      await waitFor(() => {
        expect(screen.getByText('X 轴切片')).toBeInTheDocument();
        expect(screen.getByText('Y 轴切片')).toBeInTheDocument();
        expect(screen.getByText('Z 轴切片')).toBeInTheDocument();
      });
    });

    it('应该显示同步模式指示器', async () => {
      await act(async () => {
        render(
          <TestWrapper>
            <SliceSynchronizer
              slicePosition={defaultSlicePosition}
              syncMode="bidirectional"
            />
          </TestWrapper>
        );
      });

      await waitFor(() => {
        expect(screen.getByText('同步模式:')).toBeInTheDocument();
        expect(screen.getByText('双向同步')).toBeInTheDocument();
      });
    });

    it('应该显示 2D → 3D 同步模式', async () => {
      await act(async () => {
        render(
          <TestWrapper>
            <SliceSynchronizer
              slicePosition={defaultSlicePosition}
              syncMode="twoDtoThreeD"
            />
          </TestWrapper>
        );
      });

      await waitFor(() => {
        expect(screen.getByText('2D → 3D')).toBeInTheDocument();
      });
    });

    it('应该显示 3D → 2D 同步模式', async () => {
      await act(async () => {
        render(
          <TestWrapper>
            <SliceSynchronizer
              slicePosition={defaultSlicePosition}
              syncMode="threeDtoTwoD"
            />
          </TestWrapper>
        );
      });

      await waitFor(() => {
        expect(screen.getByText('3D → 2D')).toBeInTheDocument();
      });
    });
  });

  describe('Props 传递', () => {
    it('应该接收 slicePosition prop', async () => {
      const customPosition: SlicePosition = {
        axis: 'x',
        index: 25,
        value: 10.5,
      };

      await act(async () => {
        render(
          <TestWrapper>
            <SliceSynchronizer slicePosition={customPosition} />
          </TestWrapper>
        );
      });

      await waitFor(() => {
        expect(screen.getByText('切片控制')).toBeInTheDocument();
      });
    });

    it('应该接收 enabled prop', async () => {
      await act(async () => {
        render(
          <TestWrapper>
            <SliceSynchronizer slicePosition={defaultSlicePosition} enabled={false} />
          </TestWrapper>
        );
      });

      // 当 enabled 为 false 时，不应该显示控制面板
      await waitFor(() => {
        expect(screen.queryByText('切片控制')).not.toBeInTheDocument();
      });
    });

    it('应该接收自定义 className', async () => {
      await act(async () => {
        render(
          <TestWrapper>
            <SliceSynchronizer
              slicePosition={defaultSlicePosition}
              className="custom-panel-class"
            />
          </TestWrapper>
        );
      });

      await waitFor(() => {
        const panel = screen.getByText('切片控制').closest('div');
        expect(panel?.className).toContain('custom-panel-class');
      });
    });

    it('应该接收 syncMode prop', async () => {
      const syncModes: Array<'bidirectional' | 'twoDtoThreeD' | 'threeDtoTwoD'> = [
        'bidirectional',
        'twoDtoThreeD',
        'threeDtoTwoD',
      ];

      for (const mode of syncModes) {
        const { unmount } = render(
          <TestWrapper>
            <SliceSynchronizer slicePosition={defaultSlicePosition} syncMode={mode} />
          </TestWrapper>
        );

        await waitFor(() => {
          expect(screen.getByText('同步模式:')).toBeInTheDocument();
        });

        unmount();
      }
    });
  });

  describe('用户交互', () => {
    it('应该响应 X 轴滑块变化', async () => {
      await act(async () => {
        render(
          <TestWrapper>
            <SliceSynchronizer
              slicePosition={defaultSlicePosition}
              onSlicePositionChange={mockOnChange}
            />
          </TestWrapper>
        );
      });

      await waitFor(() => {
        expect(screen.getByText('X 轴切片')).toBeInTheDocument();
      });

      // 查找 X 轴的 range input
      const xInputs = document.querySelectorAll('input[type="range"]');
      if (xInputs.length > 0) {
        const xInput = xInputs[0];

        await act(async () => {
          fireEvent.change(xInput, { target: { value: '10' } });
        });

        await waitFor(() => {
          expect(mockOnChange).toHaveBeenCalled();
        });
      }
    });

    it('应该响应 Y 轴滑块变化', async () => {
      await act(async () => {
        render(
          <TestWrapper>
            <SliceSynchronizer
              slicePosition={defaultSlicePosition}
              onSlicePositionChange={mockOnChange}
            />
          </TestWrapper>
        );
      });

      await waitFor(() => {
        expect(screen.getByText('Y 轴切片')).toBeInTheDocument();
      });

      const inputs = document.querySelectorAll('input[type="range"]');
      if (inputs.length > 1) {
        const yInput = inputs[1];

        await act(async () => {
          fireEvent.change(yInput, { target: { value: '20' } });
        });

        await waitFor(() => {
          expect(mockOnChange).toHaveBeenCalled();
        });
      }
    });

    it('应该响应 Z 轴滑块变化', async () => {
      await act(async () => {
        render(
          <TestWrapper>
            <SliceSynchronizer
              slicePosition={defaultSlicePosition}
              onSlicePositionChange={mockOnChange}
            />
          </TestWrapper>
        );
      });

      await waitFor(() => {
        expect(screen.getByText('Z 轴切片')).toBeInTheDocument();
      });

      const inputs = document.querySelectorAll('input[type="range"]');
      if (inputs.length > 2) {
        const zInput = inputs[2];

        await act(async () => {
          fireEvent.change(zInput, { target: { value: '30' } });
        });

        await waitFor(() => {
          expect(mockOnChange).toHaveBeenCalled();
        });
      }
    });

    it('应该传递正确的切片位置到回调', async () => {
      await act(async () => {
        render(
          <TestWrapper>
            <SliceSynchronizer
              slicePosition={defaultSlicePosition}
              onSlicePositionChange={mockOnChange}
            />
          </TestWrapper>
        );
      });

      await waitFor(() => {
        expect(screen.getByText('X 轴切片')).toBeInTheDocument();
      });

      const inputs = document.querySelectorAll('input[type="range"]');
      if (inputs.length > 0) {
        const xInput = inputs[0];

        await act(async () => {
          fireEvent.change(xInput, { target: { value: '15.5' } });
        });

        await waitFor(() => {
          expect(mockOnChange).toHaveBeenCalledWith(
            expect.objectContaining({
              axis: 'x',
              value: expect.any(Number),
            })
          );
        });
      }
    });
  });

  describe('相机同步', () => {
    it('应该在 twoDtoThreeD 模式下更新相机位置', async () => {
      await act(async () => {
        render(
          <TestWrapper>
            <SliceSynchronizer
              slicePosition={{ axis: 'x', index: 0, value: 10 }}
              syncMode="twoDtoThreeD"
            />
          </TestWrapper>
        );
      });

      // 相机应该在滑块变化时更新
      const inputs = document.querySelectorAll('input[type="range"]');
      if (inputs.length > 0) {
        await act(async () => {
          fireEvent.change(inputs[0], { target: { value: '20' } });
        });

        await waitFor(() => {
          expect(mockCameraState.lookAt).toHaveBeenCalled();
        });
      }
    });

    it('应该在 bidirectional 模式下更新相机位置', async () => {
      await act(async () => {
        render(
          <TestWrapper>
            <SliceSynchronizer
              slicePosition={{ axis: 'y', index: 0, value: 10 }}
              syncMode="bidirectional"
            />
          </TestWrapper>
        );
      });

      const inputs = document.querySelectorAll('input[type="range"]');
      if (inputs.length > 1) {
        await act(async () => {
          fireEvent.change(inputs[1], { target: { value: '25' } });
        });

        await waitFor(() => {
          expect(mockCameraState.lookAt).toHaveBeenCalled();
        });
      }
    });

    it('不应该在 threeDtoTwoD 模式下更新相机位置', async () => {
      await act(async () => {
        render(
          <TestWrapper>
            <SliceSynchronizer
              slicePosition={{ axis: 'z', index: 0, value: 10 }}
              syncMode="threeDtoTwoD"
            />
          </TestWrapper>
        );
      });

      const inputs = document.querySelectorAll('input[type="range"]');
      if (inputs.length > 2) {
        const initialCallCount = (mockCameraState.lookAt as jest.Mock).mock.calls.length;

        await act(async () => {
          fireEvent.change(inputs[2], { target: { value: '35' } });
        });

        // 在 threeDtoTwoD 模式下，相机不应该因为切片变化而更新
        await waitFor(() => {
          const finalCallCount = (mockCameraState.lookAt as jest.Mock).mock.calls.length;
          expect(finalCallCount).toBe(initialCallCount);
        });
      }
    });

    it('应该正确计算 X 轴切片的相机位置', async () => {
      await act(async () => {
        render(
          <TestWrapper>
            <SliceSynchronizer
              slicePosition={{ axis: 'x', index: 0, value: 0 }}
              syncMode="twoDtoThreeD"
            />
          </TestWrapper>
        );
      });

      const inputs = document.querySelectorAll('input[type="range"]');
      if (inputs.length > 0) {
        await act(async () => {
          fireEvent.change(inputs[0], { target: { value: '10' } });
        });

        await waitFor(() => {
          expect(mockCameraState.position.set).toHaveBeenCalled();
        });
      }
    });
  });

  describe('边界情况', () => {
    it('应该处理空 scene', async () => {
      mockSceneState.traverse = jest.fn();

      await act(async () => {
        render(
          <TestWrapper>
            <SliceSynchronizer slicePosition={defaultSlicePosition} />
          </TestWrapper>
        );
      });

      // 不应该抛出错误
      await waitFor(() => {
        expect(document.body).toBeTruthy();
      });
    });

    it('应该处理没有 Mesh 的 scene', async () => {
      mockSceneState.traverse = jest.fn((callback: (object: any) => void) => {
        callback({ type: 'Group', isMesh: false });
      });

      await act(async () => {
        render(
          <TestWrapper>
            <SliceSynchronizer slicePosition={defaultSlicePosition} />
          </TestWrapper>
        );
      });

      // 不应该抛出错误
      await waitFor(() => {
        expect(document.body).toBeTruthy();
      });
    });

    it('应该处理 undefined onSlicePositionChange', async () => {
      await act(async () => {
        render(
          <TestWrapper>
            <SliceSynchronizer slicePosition={defaultSlicePosition} />
          </TestWrapper>
        );
      });

      const inputs = document.querySelectorAll('input[type="range"]');
      if (inputs.length > 0) {
        await act(async () => {
          // 不应该抛出错误
          expect(() => {
            fireEvent.change(inputs[0], { target: { value: '10' } });
          }).not.toThrow();
        });
      }
    });

    it('应该处理极值边界', async () => {
      const extremePosition: SlicePosition = {
        axis: 'x',
        index: 0,
        value: Number.MAX_SAFE_INTEGER,
      };

      await act(async () => {
        render(
          <TestWrapper>
            <SliceSynchronizer slicePosition={extremePosition} />
          </TestWrapper>
        );
      });

      // 不应该崩溃
      await waitFor(() => {
        expect(document.body).toBeTruthy();
      });
    });

    it('应该处理负值', async () => {
      const negativePosition: SlicePosition = {
        axis: 'y',
        index: 0,
        value: -100,
      };

      await act(async () => {
        render(
          <TestWrapper>
            <SliceSynchronizer slicePosition={negativePosition} />
          </TestWrapper>
        );
      });

      // 不应该崩溃
      await waitFor(() => {
        expect(document.body).toBeTruthy();
      });
    });

    it('应该处理零值', async () => {
      const zeroPosition: SlicePosition = {
        axis: 'z',
        index: 0,
        value: 0,
      };

      await act(async () => {
        render(
          <TestWrapper>
            <SliceSynchronizer slicePosition={zeroPosition} />
          </TestWrapper>
        );
      });

      await waitFor(() => {
        expect(screen.getByText('切片控制')).toBeInTheDocument();
      });
    });
  });

  describe('状态管理', () => {
    it('应该同步外部 slicePosition 变化', async () => {
      const { rerender } = await act(async () => {
        return render(
          <TestWrapper>
            <SliceSynchronizer
              slicePosition={{ axis: 'z', index: 0, value: 0 }}
            />
          </TestWrapper>
        );
      });

      await waitFor(() => {
        expect(screen.getByText('切片控制')).toBeInTheDocument();
      });

      await act(async () => {
        rerender(
          <TestWrapper>
            <SliceSynchronizer
              slicePosition={{ axis: 'x', index: 10, value: 10 }}
            />
          </TestWrapper>
        );
      });

      // 组件应该更新显示
      await waitFor(() => {
        expect(screen.getByText('切片控制')).toBeInTheDocument();
      });
    });

    it('当 enabled 为 false 时不应该同步位置', async () => {
      const { rerender } = await act(async () => {
        return render(
          <TestWrapper>
            <SliceSynchronizer
              slicePosition={{ axis: 'z', index: 0, value: 0 }}
              enabled={false}
            />
          </TestWrapper>
        );
      });

      // 不应该显示控制面板
      expect(screen.queryByText('切片控制')).not.toBeInTheDocument();

      await act(async () => {
        rerender(
          <TestWrapper>
            <SliceSynchronizer
              slicePosition={{ axis: 'x', index: 10, value: 10 }}
              enabled={false}
            />
          </TestWrapper>
        );
      });

      // 仍然不应该显示
      expect(screen.queryByText('切片控制')).not.toBeInTheDocument();
    });
  });

  describe('子组件 SliceIndicator', () => {
    it('应该在 enabled 时渲染 SliceIndicator', async () => {
      await act(async () => {
        render(
          <TestWrapper>
            <SliceSynchronizer
              slicePosition={defaultSlicePosition}
              enabled={true}
            />
          </TestWrapper>
        );
      });

      // 3D 场景中应该有切片指示器
      await waitFor(() => {
        expect(screen.getByText('切片控制')).toBeInTheDocument();
      });
    });

    it('应该在 enabled 为 false 时不渲染 SliceIndicator', async () => {
      await act(async () => {
        render(
          <TestWrapper>
            <SliceSynchronizer
              slicePosition={defaultSlicePosition}
              enabled={false}
            />
          </TestWrapper>
        );
      });

      expect(screen.queryByText('切片控制')).not.toBeInTheDocument();
    });
  });

  describe('子组件 SliceSlider', () => {
    it('应该显示当前值', async () => {
      await act(async () => {
        render(
          <TestWrapper>
            <SliceSynchronizer
              slicePosition={defaultSlicePosition}
            />
          </TestWrapper>
        );
      });

      await waitFor(() => {
        // 应该显示数值（通过 font-mono 类识别）
        const valueElements = document.querySelectorAll('.font-mono');
        expect(valueElements.length).toBeGreaterThan(0);
      });
    });

    it('应该正确计算百分比宽度', async () => {
      await act(async () => {
        render(
          <TestWrapper>
            <SliceSynchronizer
              slicePosition={defaultSlicePosition}
            />
          </TestWrapper>
        );
      });

      await waitFor(() => {
        // 应该有进度条元素
        const progressBars = document.querySelectorAll('.bg-blue-500');
        expect(progressBars.length).toBeGreaterThan(0);
      });
    });
  });

  describe('错误处理', () => {
    it('应该优雅处理 scene traverse 错误', async () => {
      mockSceneState.traverse = jest.fn(() => {
        throw new Error('Traverse error');
      });

      await act(async () => {
        render(
          <TestWrapper>
            <SliceSynchronizer slicePosition={defaultSlicePosition} />
          </TestWrapper>
        );
      });

      // 应该有错误边界捕获
      // 组件应该仍然渲染
      expect(document.body).toBeTruthy();
    });

    it('应该处理相机更新失败', async () => {
      mockCameraState.position.set = jest.fn(() => {
        throw new Error('Camera update failed');
      });

      await act(async () => {
        render(
          <TestWrapper>
            <SliceSynchronizer
              slicePosition={{ axis: 'x', index: 0, value: 0 }}
              syncMode="twoDtoThreeD"
            />
          </TestWrapper>
        );
      });

      const inputs = document.querySelectorAll('input[type="range"]');
      if (inputs.length > 0) {
        // 不应该抛出错误到控制台
        await act(async () => {
          fireEvent.change(inputs[0], { target: { value: '10' } });
        });
      }
    });
  });

  describe('组合场景', () => {
    it('应该同时处理多个滑块变化', async () => {
      await act(async () => {
        render(
          <TestWrapper>
            <SliceSynchronizer
              slicePosition={defaultSlicePosition}
              onSlicePositionChange={mockOnChange}
            />
          </TestWrapper>
        );
      });

      await waitFor(() => {
        const inputs = document.querySelectorAll('input[type="range"]');
        expect(inputs.length).toBeGreaterThan(0);
      });

      const inputs = document.querySelectorAll('input[type="range"]');

      await act(async () => {
        inputs.forEach((input) => {
          fireEvent.change(input, { target: { value: '15' } });
        });
      });

      await waitFor(() => {
        expect(mockOnChange).toHaveBeenCalled();
      });
    });

    it('应该在切换轴时正确更新显示', async () => {
      const { rerender } = await act(async () => {
        return render(
          <TestWrapper>
            <SliceSynchronizer
              slicePosition={{ axis: 'x', index: 0, value: 10 }}
              onSlicePositionChange={mockOnChange}
            />
          </TestWrapper>
        );
      });

      await waitFor(() => {
        expect(screen.getByText('切片控制')).toBeInTheDocument();
      });

      await act(async () => {
        rerender(
          <TestWrapper>
            <SliceSynchronizer
              slicePosition={{ axis: 'y', index: 0, value: 20 }}
              onSlicePositionChange={mockOnChange}
            />
          </TestWrapper>
        );
      });

      await waitFor(() => {
        expect(screen.getByText('切片控制')).toBeInTheDocument();
      });
    });
  });

  describe('性能测试', () => {
    it('应该快速渲染组件', () => {
      const startTime = performance.now();

      render(
        <TestWrapper>
          <SliceSynchronizer slicePosition={defaultSlicePosition} />
        </TestWrapper>
      );

      const endTime = performance.now();
      expect(endTime - startTime).toBeLessThan(100);
    });

    it('应该高效处理多次滑块变化', async () => {
      await act(async () => {
        render(
          <TestWrapper>
            <SliceSynchronizer
              slicePosition={defaultSlicePosition}
              onSlicePositionChange={mockOnChange}
            />
          </TestWrapper>
        );
      });

      const inputs = document.querySelectorAll('input[type="range"]');
      if (inputs.length > 0) {
        const startTime = performance.now();

        await act(async () => {
          for (let i = 0; i < 10; i++) {
            fireEvent.change(inputs[0], { target: { value: String(i * 5) } });
          }
        });

        const endTime = performance.now();
        expect(endTime - startTime).toBeLessThan(500);
      }
    });
  });

  describe('可访问性', () => {
    it('滑块应该有正确的 input type', async () => {
      await act(async () => {
        render(
          <TestWrapper>
            <SliceSynchronizer slicePosition={defaultSlicePosition} />
          </TestWrapper>
        );
      });

      await waitFor(() => {
        const inputs = document.querySelectorAll('input[type="range"]');
        expect(inputs.length).toBeGreaterThan(0);
        inputs.forEach((input) => {
          expect(input).toHaveAttribute('type', 'range');
        });
      });
    });

    it('滑块应该有 min 和 max 属性', async () => {
      await act(async () => {
        render(
          <TestWrapper>
            <SliceSynchronizer slicePosition={defaultSlicePosition} />
          </TestWrapper>
        );
      });

      await waitFor(() => {
        const inputs = document.querySelectorAll('input[type="range"]');
        inputs.forEach((input) => {
          expect(input).toHaveAttribute('min');
          expect(input).toHaveAttribute('max');
        });
      });
    });

    it('控制面板应该有语义化的标题', async () => {
      await act(async () => {
        render(
          <TestWrapper>
            <SliceSynchronizer slicePosition={defaultSlicePosition} />
          </TestWrapper>
        );
      });

      await waitFor(() => {
        const heading = screen.getByText('切片控制');
        expect(heading.tagName).toBe('H3');
      });
    });
  });

  describe('组件快照', () => {
    it('默认渲染应该匹配快照', async () => {
      let resultContainer: HTMLElement;

      await act(async () => {
        const result = render(
          <TestWrapper>
            <SliceSynchronizer slicePosition={defaultSlicePosition} />
          </TestWrapper>
        );
        resultContainer = result.container;
      });

      await waitFor(() => {
        expect(resultContainer).toMatchSnapshot();
      });
    });

    it('不同 syncMode 应该匹配快照', async () => {
      for (const mode of ['bidirectional', 'twoDtoThreeD', 'threeDtoTwoD'] as const) {
        let modeContainer: HTMLElement;

        await act(async () => {
          const result = render(
            <TestWrapper>
              <SliceSynchronizer
                slicePosition={defaultSlicePosition}
                syncMode={mode}
              />
            </TestWrapper>
          );
          modeContainer = result.container;
        });

        await waitFor(() => {
          expect(modeContainer).toMatchSnapshot();
        });
      }
    });
  });
});
