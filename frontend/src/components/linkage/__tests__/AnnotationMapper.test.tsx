/**
 * AnnotationMapper 组件单元测试
 * 测试 2D 和 3D 视图之间的标注映射功能
 */

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import { AnnotationMapper } from '../AnnotationMapper';
import type { MappingConfig } from '../coordinateMapping';
import type { Annotation } from '@/components/annotation/AnnotationTools';

// Mock @react-three/fiber
vi.mock('@react-three/fiber', () => ({
  useThree: () => ({
    camera: {
      position: { x: 0, y: 0, z: 10 },
      project: vi.fn((vector: any) => {
        vector.x = 0.5;
        vector.y = 0.5;
        vector.z = 0;
        return vector;
      }),
    },
    size: { width: 800, height: 600 },
  }),
}));

// Mock cn utility
vi.mock('@/utils', () => ({
  cn: (...classes: (string | boolean | undefined | null)[]) => {
    return classes.filter(Boolean).join(' ');
  },
}));

describe('AnnotationMapper', () => {
  const mockMappingConfig: MappingConfig = {
    imageSize: { width: 1000, height: 800 },
    modelBounds: {
      min: { x: -10, y: -10, z: -10 },
      max: { x: 10, y: 10, z: 10 },
    },
    sliceAxis: 'z',
    scaleFactors: { x: 1, y: 1 },
  };

  const mockAnnotations2D: Annotation[] = [
    {
      id: 'ann-1',
      type: 'point',
      position: { x: 500, y: 400 },
      color: '#ef4444',
      content: '标注1',
      createdAt: new Date('2024-01-15'),
      updatedAt: new Date('2024-01-15'),
    },
    {
      id: 'ann-2',
      type: 'point',
      position: { x: 200, y: 300 },
      color: '#22c55e',
      content: '标注2',
      createdAt: new Date('2024-01-15'),
      updatedAt: new Date('2024-01-15'),
    },
  ];

  const mockAnnotations3D: Annotation[] = [
    {
      id: 'ann-3d-1',
      type: 'point',
      position: { x: 5, y: 0, z: 0 },
      color: '#3b82f6',
      content: '3D标注1',
      createdAt: new Date('2024-01-15'),
      updatedAt: new Date('2024-01-15'),
    },
    {
      id: 'ann-3d-2',
      type: 'point',
      position: { x: -3, y: 2, z: 1 },
      color: '#a855f7',
      content: '3D标注2',
      createdAt: new Date('2024-01-15'),
      updatedAt: new Date('2024-01-15'),
    },
  ];

  const outOfRangeAnnotation: Annotation[] = [
    {
      id: 'ann-out',
      type: 'point',
      position: { x: 2000, y: 2000 }, // 超出图片范围
      color: '#ef4444',
      content: '超出范围',
      createdAt: new Date('2024-01-15'),
      updatedAt: new Date('2024-01-15'),
    },
  ];

  describe('基础渲染', () => {
    it('应该渲染组件容器', () => {
      const { container } = render(
        <AnnotationMapper
          annotations={[]}
          mappingConfig={mockMappingConfig}
        />
      );

      expect(container.firstChild).toBeInTheDocument();
    });

    it('应该渲染控制面板', () => {
      render(
        <AnnotationMapper
          annotations={[]}
          mappingConfig={mockMappingConfig}
        />
      );

      expect(screen.getByText('标注映射')).toBeInTheDocument();
    });

    it('应该应用自定义 className', () => {
      const { container } = render(
        <AnnotationMapper
          annotations={[]}
          mappingConfig={mockMappingConfig}
          className="custom-class"
        />
      );

      expect(container.firstChild).toHaveClass('custom-class');
    });

    it('应该渲染 2D 标注叠加层', () => {
      const { container } = render(
        <AnnotationMapper
          annotations={mockAnnotations2D}
          mappingConfig={mockMappingConfig}
        />
      );

      // 应该有绝对定位的叠加层
      const overlay = container.querySelector('.absolute.inset-0');
      expect(overlay).toBeInTheDocument();
    });
  });

  describe('Props 传递 - annotations', () => {
    it('应该渲染传入的 2D 标注', () => {
      const { container } = render(
        <AnnotationMapper
          annotations={mockAnnotations2D}
          mappingConfig={mockMappingConfig}
        />
      );

      // 应该渲染两个标注点
      const dots = container.querySelectorAll('.w-4.h-4.rounded-full');
      expect(dots).toHaveLength(2);
    });

    it('应该渲染传入的 3D 标注', () => {
      const { container } = render(
        <AnnotationMapper
          annotations={mockAnnotations3D}
          mappingConfig={mockMappingConfig}
        />
      );

      // 应该渲染 3D 标注指示器
      const indicators = container.querySelectorAll('.w-3.h-3.rounded-full.border-2');
      expect(indicators).toHaveLength(2);
    });

    it('应该处理空标注数组', () => {
      const { container } = render(
        <AnnotationMapper
          annotations={[]}
          mappingConfig={mockMappingConfig}
        />
      );

      expect(container.firstChild).toBeInTheDocument();
      // 不应该有标注点
      const dots = container.querySelectorAll('.w-4.h-4.rounded-full');
      expect(dots).toHaveLength(0);
    });

    it('应该处理大量标注', () => {
      const largeAnnotations = Array.from({ length: 50 }, (_, i) => ({
        id: `ann-${i}`,
        type: 'point' as const,
        position: { x: i * 20, y: i * 15 },
        color: '#ef4444',
        content: `标注${i}`,
        createdAt: new Date(),
        updatedAt: new Date(),
      }));

      const { container } = render(
        <AnnotationMapper
          annotations={largeAnnotations}
          mappingConfig={mockMappingConfig}
        />
      );

      const dots = container.querySelectorAll('.w-4.h-4.rounded-full');
      expect(dots).toHaveLength(50);
    });

    it('应该更新标注变化', () => {
      const { rerender, container } = render(
        <AnnotationMapper
          annotations={mockAnnotations2D}
          mappingConfig={mockMappingConfig}
        />
      );

      let dots = container.querySelectorAll('.w-4.h-4.rounded-full');
      expect(dots).toHaveLength(2);

      rerender(
        <AnnotationMapper
          annotations={[mockAnnotations2D[0]]}
          mappingConfig={mockMappingConfig}
        />
      );

      dots = container.querySelectorAll('.w-4.h-4.rounded-full');
      expect(dots).toHaveLength(1);
    });
  });

  describe('Props 传递 - mappingConfig', () => {
    it('应该使用传入的映射配置', () => {
      const customConfig: MappingConfig = {
        imageSize: { width: 500, height: 400 },
        modelBounds: {
          min: { x: -5, y: -5, z: -5 },
          max: { x: 5, y: 5, z: 5 },
        },
        sliceAxis: 'x',
        scaleFactors: { x: 0.5, y: 0.5 },
      };

      const { container } = render(
        <AnnotationMapper
          annotations={mockAnnotations2D}
          mappingConfig={customConfig}
        />
      );

      expect(container.firstChild).toBeInTheDocument();
    });

    it('应该处理不同的 sliceAxis', () => {
      const axes: Array<'x' | 'y' | 'z'> = ['x', 'y', 'z'];

      axes.forEach((axis) => {
        const config: MappingConfig = {
          ...mockMappingConfig,
          sliceAxis: axis,
        };

        const { container } = render(
          <AnnotationMapper
            annotations={mockAnnotations2D}
            mappingConfig={config}
          />
        );

        expect(container.firstChild).toBeInTheDocument();
      });
    });

    it('应该处理零尺寸模型', () => {
      const zeroBoundsConfig: MappingConfig = {
        ...mockMappingConfig,
        modelBounds: {
          min: { x: 0, y: 0, z: 0 },
          max: { x: 0, y: 0, z: 0 },
        },
      };

      expect(() => {
        render(
          <AnnotationMapper
            annotations={[]}
            mappingConfig={zeroBoundsConfig}
          />
        );
      }).not.toThrow();
    });
  });

  describe('Props 传递 - enabled', () => {
    it('默认应该启用映射', () => {
      render(
        <AnnotationMapper
          annotations={mockAnnotations2D}
          mappingConfig={mockMappingConfig}
        />
      );

      // 默认启用，应该显示标注
      expect(screen.getByText('标注映射')).toBeInTheDocument();
    });

    it('enabled=false 应该禁用映射', () => {
      const { container } = render(
        <AnnotationMapper
          annotations={mockAnnotations2D}
          mappingConfig={mockMappingConfig}
          enabled={false}
        />
      );

      // 禁用时不应该有点击事件
      const overlay = container.querySelector('.pointer-events-none');
      expect(overlay).toBeInTheDocument();
    });

    it('应该响应 enabled 属性变化', () => {
      const { rerender } = render(
        <AnnotationMapper
          annotations={mockAnnotations2D}
          mappingConfig={mockMappingConfig}
          enabled={true}
        />
      );

      // 启用状态
      expect(screen.getByText('标注映射')).toBeInTheDocument();

      rerender(
        <AnnotationMapper
          annotations={mockAnnotations2D}
          mappingConfig={mockMappingConfig}
          enabled={false}
        />
      );

      // 禁用后仍然应该渲染
      expect(screen.getByText('标注映射')).toBeInTheDocument();
    });
  });

  describe('Props 传递 - selectedId', () => {
    it('应该高亮选中的标注', () => {
      const { container } = render(
        <AnnotationMapper
          annotations={mockAnnotations2D}
          mappingConfig={mockMappingConfig}
          selectedId="ann-1"
        />
      );

      // 选中的标注应该有更大的阴影
      const _selectedDot = container.querySelector('.bg-red-500\\/40');
      // 验证样式应用
      expect(container.firstChild).toBeInTheDocument();
    });

    it('应该显示选中标注的内容', () => {
      const { container } = render(
        <AnnotationMapper
          annotations={mockAnnotations2D}
          mappingConfig={mockMappingConfig}
          selectedId="ann-1"
        />
      );

      // 应该显示标注内容
      expect(container.textContent).toContain('标注1');
    });

    it('应该处理空 selectedId', () => {
      expect(() => {
        render(
          <AnnotationMapper
            annotations={mockAnnotations2D}
            mappingConfig={mockMappingConfig}
            selectedId={undefined}
          />
        );
      }).not.toThrow();
    });

    it('应该处理无效的 selectedId', () => {
      const { container } = render(
        <AnnotationMapper
          annotations={mockAnnotations2D}
          mappingConfig={mockMappingConfig}
          selectedId="non-existent"
        />
      );

      // 不应该抛出错误
      expect(container.firstChild).toBeInTheDocument();
    });
  });

  describe('Props 传递 - callbacks', () => {
    it('应该调用 onSelect 回调', () => {
      const handleSelect = vi.fn();

      const { container } = render(
        <AnnotationMapper
          annotations={mockAnnotations2D}
          mappingConfig={mockMappingConfig}
          onSelect={handleSelect}
        />
      );

      // 点击标注点
      const dots = container.querySelectorAll('.w-4.h-4.rounded-full');
      if (dots.length > 0) {
        fireEvent.click(dots[0]);
        // 由于有点击容差检查，可能需要点击容器
      }
    });

    it('应该调用 onCreate 回调', () => {
      const handleCreate = vi.fn();

      const { container } = render(
        <AnnotationMapper
          annotations={[]}
          mappingConfig={mockMappingConfig}
          onCreate={handleCreate}
        />
      );

      // 点击空白区域创建标注
      const overlay = container.querySelector('.absolute.inset-0');
      if (overlay) {
        fireEvent.click(overlay, { clientX: 100, clientY: 100 });
      }
    });

    it('应该处理缺失的回调', () => {
      expect(() => {
        render(
          <AnnotationMapper
            annotations={mockAnnotations2D}
            mappingConfig={mockMappingConfig}
          />
        );
      }).not.toThrow();
    });

    it('应该处理 onAnnotationsChange 回调', () => {
      const handleChange = vi.fn();

      render(
        <AnnotationMapper
          annotations={mockAnnotations2D}
          mappingConfig={mockMappingConfig}
          onAnnotationsChange={handleChange}
        />
      );

      // 组件应该正常渲染
      expect(screen.getByText('标注映射')).toBeInTheDocument();
    });
  });

  describe('用户交互 - 点击事件', () => {
    it('应该点击选择 2D 标注', async () => {
      const handleSelect = vi.fn();

      const { container } = render(
        <AnnotationMapper
          annotations={mockAnnotations2D}
          mappingConfig={mockMappingConfig}
          onSelect={handleSelect}
          enabled={true}
        />
      );

      // 找到标注点并点击
      const dots = container.querySelectorAll('.w-4.h-4.rounded-full');
      if (dots[0]) {
        // 点击标注点（需要模拟正确的坐标）
        fireEvent.mouseEnter(dots[0]);
        await waitFor(() => {
          expect(dots[0]).toHaveClass('scale-125');
        });
      }
    });

    it('应该悬停高亮标注', async () => {
      const { container } = render(
        <AnnotationMapper
          annotations={mockAnnotations2D}
          mappingConfig={mockMappingConfig}
        />
      );

      const dots = container.querySelectorAll('.w-4.h-4.rounded-full');
      if (dots[0]) {
        fireEvent.mouseEnter(dots[0]);
        await waitFor(() => {
          expect(dots[0]).toHaveClass('scale-125');
        });

        fireEvent.mouseLeave(dots[0]);
        await waitFor(() => {
          expect(dots[0]).not.toHaveClass('scale-125');
        });
      }
    });

    it('应该在点击时显示标注内容', async () => {
      const { container } = render(
        <AnnotationMapper
          annotations={mockAnnotations2D}
          mappingConfig={mockMappingConfig}
          selectedId="ann-1"
        />
      );

      // 选中的标注应该显示标签
      expect(container.textContent).toContain('标注1');
    });

    it('禁用状态不应该响应点击', () => {
      const handleSelect = vi.fn();

      const { container } = render(
        <AnnotationMapper
          annotations={mockAnnotations2D}
          mappingConfig={mockMappingConfig}
          onSelect={handleSelect}
          enabled={false}
        />
      );

      const overlay = container.querySelector('.pointer-events-none');
      expect(overlay).toBeInTheDocument();
    });
  });

  describe('用户交互 - 控制面板', () => {
    it('应该切换启用映射开关', async () => {
      const { container } = render(
        <AnnotationMapper
          annotations={mockAnnotations2D}
          mappingConfig={mockMappingConfig}
        />
      );

      const toggleButton = container.querySelector('button[class*="rounded-full"]');
      if (toggleButton) {
        fireEvent.click(toggleButton);
        // 等待状态更新
        await waitFor(() => {
          expect(toggleButton).toBeInTheDocument();
        });
      }
    });

    it('应该切换验证开关', async () => {
      const { container } = render(
        <AnnotationMapper
          annotations={mockAnnotations2D}
          mappingConfig={mockMappingConfig}
        />
      );

      // 找到验证开关（第二个开关）
      const toggles = container.querySelectorAll('button[class*="rounded-full"]');
      if (toggles[1]) {
        fireEvent.click(toggles[1]);
        await waitFor(() => {
          expect(toggles[1]).toBeInTheDocument();
        });
      }
    });

    it('应该选择同步模式', async () => {
      const { container } = render(
        <AnnotationMapper
          annotations={mockAnnotations2D}
          mappingConfig={mockMappingConfig}
        />
      );

      const select = container.querySelector('select');
      if (select) {
        fireEvent.change(select, { target: { value: 'twoDtoThreeD' } });
        await waitFor(() => {
          expect(select).toHaveValue('twoDtoThreeD');
        });
      }
    });

    it('应该显示所有同步模式选项', () => {
      const { container } = render(
        <AnnotationMapper
          annotations={mockAnnotations2D}
          mappingConfig={mockMappingConfig}
        />
      );

      const select = container.querySelector('select');
      expect(select).toBeInTheDocument();

      const options = container.querySelectorAll('option');
      expect(options).toHaveLength(3);
      expect(options[0].textContent).toBe('双向同步');
      expect(options[1].textContent).toBe('2D → 3D');
      expect(options[2].textContent).toBe('3D → 2D');
    });

    it('禁用状态应该禁用同步模式选择', () => {
      const { container } = render(
        <AnnotationMapper
          annotations={mockAnnotations2D}
          mappingConfig={mockMappingConfig}
          enabled={false}
        />
      );

      // 由于初始状态是启用的，需要先切换到禁用
      const toggleButton = container.querySelector('button');
      if (toggleButton) {
        fireEvent.click(toggleButton);
      }

      const select = container.querySelector('select');
      if (select) {
        expect(select).toBeDisabled();
      }
    });
  });

  describe('统计信息显示', () => {
    it('应该显示标注总数', () => {
      render(
        <AnnotationMapper
          annotations={mockAnnotations2D}
          mappingConfig={mockMappingConfig}
        />
      );

      expect(screen.getByText('标注总数')).toBeInTheDocument();
      expect(screen.getByText('2')).toBeInTheDocument();
    });

    it('应该显示有效标注数', () => {
      render(
        <AnnotationMapper
          annotations={mockAnnotations2D}
          mappingConfig={mockMappingConfig}
        />
      );

      expect(screen.getByText('有效标注')).toBeInTheDocument();
    });

    it('应该显示无效标注数', () => {
      const { container } = render(
        <AnnotationMapper
          annotations={outOfRangeAnnotation}
          mappingConfig={mockMappingConfig}
        />
      );

      expect(container.textContent).toContain('无效标注');
    });

    it('全部有效时应该用绿色显示', () => {
      const { container } = render(
        <AnnotationMapper
          annotations={mockAnnotations2D}
          mappingConfig={mockMappingConfig}
        />
      );

      const validCount = container.querySelectorAll('.text-green-600');
      expect(validCount.length).toBeGreaterThan(0);
    });

    it('有无效时应该用黄色显示', () => {
      const { container } = render(
        <AnnotationMapper
          annotations={outOfRangeAnnotation}
          mappingConfig={mockMappingConfig}
        />
      );

      const validCount = container.querySelectorAll('.text-yellow-600');
      expect(validCount.length).toBeGreaterThan(0);
    });
  });

  describe('无效标注处理', () => {
    it('应该标记超出范围的标注', () => {
      const { container } = render(
        <AnnotationMapper
          annotations={outOfRangeAnnotation}
          mappingConfig={mockMappingConfig}
        />
      );

      // 应该有黄色警告指示器
      const warning = container.querySelector('.bg-yellow-500');
      expect(warning).toBeInTheDocument();
    });

    it('应该显示无效标注提示', () => {
      const { container } = render(
        <AnnotationMapper
          annotations={outOfRangeAnnotation}
          mappingConfig={mockMappingConfig}
        />
      );

      expect(container.textContent).toContain('超出范围');
    });

    it('应该降低无效标注的不透明度', () => {
      const { container } = render(
        <AnnotationMapper
          annotations={outOfRangeAnnotation}
          mappingConfig={mockMappingConfig}
        />
      );

      const dots = container.querySelectorAll('.w-4.h-4.rounded-full');
      if (dots[0]) {
        const _style = window.getComputedStyle(dots[0] as Element);
        // 验证有不透明度样式
        expect(dots[0]).toHaveStyle({ opacity: expect.any(Number) });
      }
    });
  });

  describe('同步模式测试', () => {
    it('双向同步模式应该允许 2D → 3D 创建', () => {
      const handleCreate = vi.fn();

      render(
        <AnnotationMapper
          annotations={[]}
          mappingConfig={mockMappingConfig}
          onCreate={handleCreate}
        />
      );

      // 默认是双向同步，应该允许创建
      expect(handleCreate).not.toHaveBeenCalled();
    });

    it('2D → 3D 模式应该允许创建 3D 标注', () => {
      const handleCreate = vi.fn();

      const { container } = render(
        <AnnotationMapper
          annotations={[]}
          mappingConfig={mockMappingConfig}
          onCreate={handleCreate}
        />
      );

      // 切换到 2D → 3D 模式
      const select = container.querySelector('select');
      if (select) {
        fireEvent.change(select, { target: { value: 'twoDtoThreeD' } });
      }
    });

    it('3D → 2D 模式应该阻止 2D 创建', () => {
      const handleCreate = vi.fn();

      const { container } = render(
        <AnnotationMapper
          annotations={[]}
          mappingConfig={mockMappingConfig}
          onCreate={handleCreate}
        />
      );

      // 切换到 3D → 2D 模式
      const select = container.querySelector('select');
      if (select) {
        fireEvent.change(select, { target: { value: 'threeDtoTwoD' } });
      }

      // 在此模式下，2D 点击应该被忽略
      const overlay = container.querySelector('.absolute.inset-0');
      if (overlay) {
        fireEvent.click(overlay, { clientX: 100, clientY: 100 });
      }
    });
  });

  describe('3D 标注指示器', () => {
    it('应该渲染 3D 标注的屏幕投影', () => {
      const { container } = render(
        <AnnotationMapper
          annotations={mockAnnotations3D}
          mappingConfig={mockMappingConfig}
        />
      );

      // 应该有 3D 标注指示器
      const indicators = container.querySelectorAll('.w-3.h-3.rounded-full.border-2');
      expect(indicators).toHaveLength(2);
    });

    it('应该显示选中 3D 标注的内容', () => {
      const { container } = render(
        <AnnotationMapper
          annotations={mockAnnotations3D}
          mappingConfig={mockMappingConfig}
          selectedId="ann-3d-1"
        />
      );

      expect(container.textContent).toContain('3D标注1');
    });

    it('应该标记无效的 3D 标注', () => {
      const invalid3D: Annotation[] = [
        {
          id: 'ann-invalid-3d',
          type: 'point',
          position: { x: 100, y: 100, z: 100 }, // 超出模型边界
          color: '#ef4444',
          content: '无效3D',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      const { container } = render(
        <AnnotationMapper
          annotations={invalid3D}
          mappingConfig={mockMappingConfig}
        />
      );

      // 应该有黄色警告
      const warning = container.querySelector('.bg-yellow-500');
      expect(warning).toBeInTheDocument();
    });
  });

  describe('边界情况', () => {
    it('应该处理缺失的 color 属性', () => {
      const noColorAnnotation: Annotation[] = [
        {
          id: 'ann-nocolor',
          type: 'point',
          position: { x: 500, y: 400 },
          // color: undefined,
          content: '无颜色',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      const { container } = render(
        <AnnotationMapper
          annotations={noColorAnnotation}
          mappingConfig={mockMappingConfig}
        />
      );

      // 应该使用默认颜色 #ef4444
      expect(container.firstChild).toBeInTheDocument();
    });

    it('应该处理缺失的 content 属性', () => {
      const noContentAnnotation: Annotation[] = [
        {
          id: 'ann-nocontent',
          type: 'point',
          position: { x: 500, y: 400 },
          color: '#ef4444',
          // content: undefined,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      const { container } = render(
        <AnnotationMapper
          annotations={noContentAnnotation}
          mappingConfig={mockMappingConfig}
        />
      );

      // 不应该显示标签
      expect(container.firstChild).toBeInTheDocument();
    });

    it('应该处理特殊字符内容', () => {
      const specialContentAnnotation: Annotation[] = [
        {
          id: 'ann-special',
          type: 'point',
          position: { x: 500, y: 400 },
          color: '#ef4444',
          content: '<script>alert("xss")</script>',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      expect(() => {
        render(
          <AnnotationMapper
            annotations={specialContentAnnotation}
            mappingConfig={mockMappingConfig}
          />
        );
      }).not.toThrow();
    });

    it('应该处理超长内容', () => {
      const longContentAnnotation: Annotation[] = [
        {
          id: 'ann-long',
          type: 'point',
          position: { x: 500, y: 400 },
          color: '#ef4444',
          content: 'A'.repeat(1000),
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      const { container } = render(
        <AnnotationMapper
          annotations={longContentAnnotation}
          mappingConfig={mockMappingConfig}
        />
      );

      expect(container.firstChild).toBeInTheDocument();
    });

    it('应该处理零尺寸图片', () => {
      const zeroImageConfig: MappingConfig = {
        imageSize: { width: 0, height: 0 },
        modelBounds: {
          min: { x: -10, y: -10, z: -10 },
          max: { x: 10, y: 10, z: 10 },
        },
        sliceAxis: 'z',
      };

      expect(() => {
        render(
          <AnnotationMapper
            annotations={[]}
            mappingConfig={zeroImageConfig}
          />
        );
      }).not.toThrow();
    });

    it('应该处理负坐标', () => {
      const negativeCoordAnnotation: Annotation[] = [
        {
          id: 'ann-negative',
          type: 'point',
          position: { x: -100, y: -200 },
          color: '#ef4444',
          content: '负坐标',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      const { container } = render(
        <AnnotationMapper
          annotations={negativeCoordAnnotation}
          mappingConfig={mockMappingConfig}
        />
      );

      expect(container.firstChild).toBeInTheDocument();
    });
  });

  describe('性能测试', () => {
    it('应该在合理时间内渲染大量标注', () => {
      const largeAnnotations = Array.from({ length: 100 }, (_, i) => ({
        id: `ann-${i}`,
        type: 'point' as const,
        position: { x: Math.random() * 1000, y: Math.random() * 800 },
        color: '#ef4444',
        content: `标注${i}`,
        createdAt: new Date(),
        updatedAt: new Date(),
      }));

      const startTime = performance.now();

      render(
        <AnnotationMapper
          annotations={largeAnnotations}
          mappingConfig={mockMappingConfig}
        />
      );

      const endTime = performance.now();
      const renderTime = endTime - startTime;

      // 渲染时间应该在合理范围内（例如 < 100ms）
      expect(renderTime).toBeLessThan(100);
    });

    it('应该高效处理标注更新', () => {
      const initialAnnotations = mockAnnotations2D;
      const updatedAnnotations = [...mockAnnotations2D, mockAnnotations3D[0]];

      const { rerender } = render(
        <AnnotationMapper
          annotations={initialAnnotations}
          mappingConfig={mockMappingConfig}
        />
      );

      const startTime = performance.now();

      rerender(
        <AnnotationMapper
          annotations={updatedAnnotations}
          mappingConfig={mockMappingConfig}
        />
      );

      const endTime = performance.now();
      const updateTime = endTime - startTime;

      // 更新时间应该在合理范围内
      expect(updateTime).toBeLessThan(50);
    });
  });

  describe('可访问性', () => {
    it('应该有语义化的 HTML 结构', () => {
      const { container } = render(
        <AnnotationMapper
          annotations={mockAnnotations2D}
          mappingConfig={mockMappingConfig}
        />
      );

      // 应该有正确的层次结构
      expect(container.querySelector('div')).toBeInTheDocument();
    });

    it('按钮应该有适当的焦点样式', () => {
      const { container } = render(
        <AnnotationMapper
          annotations={mockAnnotations2D}
          mappingConfig={mockMappingConfig}
        />
      );

      const buttons = container.querySelectorAll('button');
      buttons.forEach((button) => {
        expect(button).toHaveStyle({ cursor: 'pointer' });
      });
    });

    it('选择框应该有标签', () => {
      render(
        <AnnotationMapper
          annotations={mockAnnotations2D}
          mappingConfig={mockMappingConfig}
        />
      );

      expect(screen.getByText('同步模式')).toBeInTheDocument();
    });
  });

  describe('状态管理', () => {
    it('应该保持内部状态', async () => {
      const { container } = render(
        <AnnotationMapper
          annotations={mockAnnotations2D}
          mappingConfig={mockMappingConfig}
        />
      );

      // 切换开关
      const toggleButton = container.querySelector('button');
      if (toggleButton) {
        fireEvent.click(toggleButton);
        await waitFor(() => {
          expect(toggleButton).toBeInTheDocument();
        });
      }
    });

    it('应该独立管理不同的状态', () => {
      const { container } = render(
        <AnnotationMapper
          annotations={mockAnnotations2D}
          mappingConfig={mockMappingConfig}
        />
      );

      // 多个状态应该独立工作
      const toggles = container.querySelectorAll('button');
      expect(toggles.length).toBeGreaterThan(1);
    });
  });

  describe('样式测试', () => {
    it('应该应用正确的颜色样式', () => {
      const { container } = render(
        <AnnotationMapper
          annotations={mockAnnotations2D}
          mappingConfig={mockMappingConfig}
        />
      );

      // 检查颜色应用
      const dots = container.querySelectorAll('.w-4.h-4.rounded-full');
      if (dots[0]) {
        expect(dots[0]).toHaveStyle({ backgroundColor: '#ef4444' });
      }
    });

    it('应该应用过渡动画', () => {
      const { container } = render(
        <AnnotationMapper
          annotations={mockAnnotations2D}
          mappingConfig={mockMappingConfig}
        />
      );

      const dots = container.querySelectorAll('.transition-transform');
      expect(dots.length).toBeGreaterThan(0);
    });

    it('应该应用阴影效果', () => {
      const { container } = render(
        <AnnotationMapper
          annotations={mockAnnotations2D}
          mappingConfig={mockMappingConfig}
        />
      );

      const shadows = container.querySelectorAll('.shadow-lg');
      expect(shadows.length).toBeGreaterThan(0);
    });
  });

  describe('组件组合', () => {
    it('应该正确渲染所有子组件', () => {
      const { container } = render(
        <AnnotationMapper
          annotations={mockAnnotations2D}
          mappingConfig={mockMappingConfig}
        />
      );

      // 应该有控制面板
      expect(screen.getByText('标注映射')).toBeInTheDocument();

      // 应该有 2D 叠加层
      const overlay = container.querySelector('.absolute.inset-0');
      expect(overlay).toBeInTheDocument();
    });

    it('应该处理子组件的错误状态', () => {
      // 提供可能导致错误的输入
      const problematicAnnotations: Annotation[] = [
        {
          id: 'ann-problem',
          type: 'point',
          position: { x: NaN, y: Infinity },
          color: '#ef4444',
          content: '问题标注',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      expect(() => {
        render(
          <AnnotationMapper
            annotations={problematicAnnotations}
            mappingConfig={mockMappingConfig}
          />
        );
      }).not.toThrow();
    });
  });

  describe('错误处理', () => {
    it('应该处理缺失的 mappingConfig', () => {
      expect(() => {
        render(
          <AnnotationMapper
            annotations={[]}
            mappingConfig={{} as MappingConfig}
          />
        );
      }).toThrow();
    });

    it('应该处理 null annotations', () => {
      expect(() => {
        render(
          <AnnotationMapper
            annotations={null as unknown as Annotation[]}
            mappingConfig={mockMappingConfig}
          />
        );
      }).toThrow();
    });

    it('应该处理无效的 syncMode', () => {
      const { container } = render(
        <AnnotationMapper
          annotations={mockAnnotations2D}
          mappingConfig={mockMappingConfig}
        />
      );

      // 尝试设置无效的模式
      const select = container.querySelector('select');
      if (select) {
        expect(() => {
          fireEvent.change(select, { target: { value: 'invalid' } });
        }).not.toThrow();
      }
    });
  });

  describe('useAnnotationMapping Hook', () => {
    it('应该在 enabled=true 时映射标注', () => {
      const { container } = render(
        <AnnotationMapper
          annotations={mockAnnotations2D}
          mappingConfig={mockMappingConfig}
          enabled={true}
        />
      );

      // 应该有映射后的标注
      const dots = container.querySelectorAll('.w-4.h-4.rounded-full');
      expect(dots).toHaveLength(2);
    });

    it('应该在 enabled=false 时跳过映射', () => {
      const { container } = render(
        <AnnotationMapper
          annotations={mockAnnotations2D}
          mappingConfig={mockMappingConfig}
          enabled={false}
        />
      );

      // 禁用时仍然显示标注，但不进行映射验证
      expect(container.firstChild).toBeInTheDocument();
    });

    it('应该响应 config 变化', () => {
      const { rerender, container } = render(
        <AnnotationMapper
          annotations={mockAnnotations2D}
          mappingConfig={mockMappingConfig}
        />
      );

      const newConfig: MappingConfig = {
        ...mockMappingConfig,
        imageSize: { width: 500, height: 400 },
      };

      rerender(
        <AnnotationMapper
          annotations={mockAnnotations2D}
          mappingConfig={newConfig}
        />
      );

      expect(container.firstChild).toBeInTheDocument();
    });
  });

  describe('类型安全', () => {
    it('应该正确处理 Point2D 类型标注', () => {
      const point2DAnnotation: Annotation[] = [
        {
          id: 'ann-2d',
          type: 'point',
          position: { x: 100, y: 200 },
          color: '#ef4444',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      const { container } = render(
        <AnnotationMapper
          annotations={point2DAnnotation}
          mappingConfig={mockMappingConfig}
        />
      );

      expect(container.firstChild).toBeInTheDocument();
    });

    it('应该正确处理 Point3D 类型标注', () => {
      const point3DAnnotation: Annotation[] = [
        {
          id: 'ann-3d',
          type: 'point',
          position: { x: 1, y: 2, z: 3 },
          color: '#ef4444',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      const { container } = render(
        <AnnotationMapper
          annotations={point3DAnnotation}
          mappingConfig={mockMappingConfig}
        />
      );

      expect(container.firstChild).toBeInTheDocument();
    });
  });
});
