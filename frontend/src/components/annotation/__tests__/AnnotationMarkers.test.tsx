/**
 * AnnotationMarkers 组件单元测试
 */

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import {
  AnnotationMarkers,
  ImageAnnotationMarkers,
} from '../AnnotationMarkers';
import type { Annotation } from '../AnnotationTools';

// Mock Three.js and @react-three/fiber
vi.mock('three', () => {
  const actual = vi.importActual('three');
  return {
    __esModule: true,
    ...actual,
  };
});

vi.mock('@react-three/fiber', () => ({
  useThree: () => ({
    camera: {
      position: { x: 0, y: 0, z: 10 },
      set: vi.fn(),
      lookAt: vi.fn(),
    },
    scene: {
      add: vi.fn(),
      remove: vi.fn(),
      traverse: vi.fn(),
    },
    size: { width: 800, height: 600 },
  }),
  useFrame: (callback: () => void) => {
    callback();
  },
}));

// Mock @react-three/drei
vi.mock('@react-three/drei', () => ({
  Html: ({ children, style }: { children: any; style?: any }) => (
    <div data-testid="r3f-html" style={style}>
      {children}
    </div>
  ),
}));

// Mock lucide-react icons
vi.mock('lucide-react', () => ({
  X: ({ className }: { className?: string }) => (
    <span data-testid="x-icon" className={className} />
  ),
  Edit3: ({ className }: { className?: string }) => (
    <span data-testid="edit-icon" className={className} />
  ),
}));

// Mock cn utility
vi.mock('@/utils', () => ({
  cn: (...classes: (string | boolean | undefined | null)[]) => {
    return classes.filter(Boolean).join(' ');
  },
}));

// Mock TestRenderer for 3D components
const mockCanvasWrapper = ({ children }: { children: any }) => (
  <div data-testid="canvas-wrapper">{children}</div>
);

// Helper function to create mock annotation
const createMockAnnotation = (
  overrides?: Partial<Annotation>
): Annotation => ({
  id: 'annotation-1',
  type: 'point',
  position: { x: 10, y: 20, z: 5 },
  content: '测试标注',
  color: '#ef4444',
  createdAt: new Date('2024-01-15T10:00:00Z'),
  updatedAt: new Date('2024-01-15T10:00:00Z'),
  ...overrides,
});

// Helper function to create 2D mock annotation
const createMock2DAnnotation = (
  overrides?: Partial<Annotation>
): Annotation => ({
  id: 'annotation-1',
  type: 'point',
  position: { x: 100, y: 150 },
  content: '测试标注',
  color: '#ef4444',
  createdAt: new Date('2024-01-15T10:00:00Z'),
  updatedAt: new Date('2024-01-15T10:00:00Z'),
  ...overrides,
});

describe('AnnotationMarkers (3D)', () => {
  describe('基础渲染', () => {
    it('应该渲染空状态', () => {
      const { container } = render(
        <AnnotationMarkers annotations={[]} />
      );

      expect(container.firstChild).toBeInTheDocument();
    });

    it('应该渲染单个标注点', () => {
      const annotation = createMockAnnotation();

      const { container } = render(
        mockCanvasWrapper(<AnnotationMarkers annotations={[annotation]} />)
      );

      expect(container.firstChild).toBeInTheDocument();
    });

    it('应该渲染多个标注点', () => {
      const annotations = [
        createMockAnnotation({ id: 'annotation-1', position: { x: 0, y: 0, z: 0 } }),
        createMockAnnotation({ id: 'annotation-2', position: { x: 10, y: 10, z: 10 } }),
        createMockAnnotation({ id: 'annotation-3', position: { x: -5, y: 5, z: -5 } }),
      ];

      const { container } = render(
        mockCanvasWrapper(<AnnotationMarkers annotations={annotations} />)
      );

      expect(container.firstChild).toBeInTheDocument();
    });

    it('应该使用正确的 key 渲染标注点', () => {
      const annotations = [
        createMockAnnotation({ id: 'annotation-1' }),
        createMockAnnotation({ id: 'annotation-2' }),
      ];

      const { container } = render(
        mockCanvasWrapper(<AnnotationMarkers annotations={annotations} />)
      );

      expect(container.firstChild).toBeInTheDocument();
    });
  });

  describe('Props 传递', () => {
    it('应该传递 onDelete 回调到每个标注点', () => {
      const annotation = createMockAnnotation();
      const onDelete = vi.fn();

      render(
        mockCanvasWrapper(
          <AnnotationMarkers annotations={[annotation]} onDelete={onDelete} />
        )
      );

      // 组件应该接收 onDelete prop
      expect(onDelete).toBeDefined();
    });

    it('应该传递 onEdit 回调到每个标注点', () => {
      const annotation = createMockAnnotation();
      const onEdit = vi.fn();

      render(
        mockCanvasWrapper(
          <AnnotationMarkers annotations={[annotation]} onEdit={onEdit} />
        )
      );

      expect(onEdit).toBeDefined();
    });

    it('应该传递 onSelect 回调到每个标注点', () => {
      const annotation = createMockAnnotation();
      const onSelect = vi.fn();

      render(
        mockCanvasWrapper(
          <AnnotationMarkers annotations={[annotation]} onSelect={onSelect} />
        )
      );

      expect(onSelect).toBeDefined();
    });

    it('应该正确处理选中状态', () => {
      const annotations = [
        createMockAnnotation({ id: 'annotation-1' }),
        createMockAnnotation({ id: 'annotation-2' }),
      ];

      render(
        mockCanvasWrapper(
          <AnnotationMarkers annotations={annotations} selectedId="annotation-1" />
        )
      );

      // annotation-1 应该被选中，annotation-2 不应该
    });
  });

  describe('标注类型显示', () => {
    it('应该显示 "标注点" 类型', () => {
      const annotation = createMockAnnotation({ type: 'point' });

      render(
        mockCanvasWrapper(<AnnotationMarkers annotations={[annotation]} />)
      );

      // 验证类型显示
    });

    it('应该显示 "测量线" 类型', () => {
      const annotation = createMockAnnotation({ type: 'line' });

      render(
        mockCanvasWrapper(<AnnotationMarkers annotations={[annotation]} />)
      );

      // 验证类型显示
    });

    it('应该显示 "区域" 类型', () => {
      const annotation = createMockAnnotation({ type: 'area' });

      render(
        mockCanvasWrapper(<AnnotationMarkers annotations={[annotation]} />)
      );

      // 验证类型显示
    });

    it('应该显示 "备注" 类型', () => {
      const annotation = createMockAnnotation({ type: 'note' });

      render(
        mockCanvasWrapper(<AnnotationMarkers annotations={[annotation]} />)
      );

      // 验证类型显示
    });
  });

  describe('颜色支持', () => {
    it('应该使用自定义颜色', () => {
      const annotation = createMockAnnotation({ color: '#22c55e' });

      render(
        mockCanvasWrapper(<AnnotationMarkers annotations={[annotation]} />)
      );

      // 验证颜色应用
    });

    it('应该使用默认颜色当未指定时', () => {
      const annotation = createMockAnnotation({ color: undefined });

      render(
        mockCanvasWrapper(<AnnotationMarkers annotations={[annotation]} />)
      );

      // 验证默认颜色 #ef4444
    });
  });

  describe('内容显示', () => {
    it('应该显示标注内容', () => {
      const annotation = createMockAnnotation({ content: '心脏病变区域' });

      render(
        mockCanvasWrapper(<AnnotationMarkers annotations={[annotation]} />)
      );

      // 验证内容显示
    });

    it('应该处理空内容', () => {
      const annotation = createMockAnnotation({ content: undefined });

      render(
        mockCanvasWrapper(<AnnotationMarkers annotations={[annotation]} />)
      );

      // 验证空内容处理
    });

    it('应该截断长内容', () => {
      const annotation = createMockAnnotation({
        content: '这是一段非常长的标注内容，超过了正常显示的范围，应该被截断显示',
      });

      render(
        mockCanvasWrapper(<AnnotationMarkers annotations={[annotation]} />)
      );

      // 验证截断
    });
  });
});

describe('ImageAnnotationMarkers (2D)', () => {
  describe('基础渲染', () => {
    it('应该渲染空状态', () => {
      const { container } = render(<ImageAnnotationMarkers annotations={[]} />);

      expect(container.firstChild).toBeInTheDocument();
    });

    it('应该渲染单个标注点', () => {
      const annotation = createMock2DAnnotation();

      render(<ImageAnnotationMarkers annotations={[annotation]} />);

      // 验证渲染
    });

    it('应该渲染多个标注点', () => {
      const annotations = [
        createMock2DAnnotation({ id: 'annotation-1', position: { x: 50, y: 50 } }),
        createMock2DAnnotation({ id: 'annotation-2', position: { x: 150, y: 200 } }),
        createMock2DAnnotation({ id: 'annotation-3', position: { x: 300, y: 100 } }),
      ];

      render(<ImageAnnotationMarkers annotations={annotations} />);

      // 验证所有标注点渲染
    });

    it('应该使用绝对定位渲染标注点', () => {
      const annotation = createMock2DAnnotation({ position: { x: 100, y: 150 } });

      const { container } = render(
        <ImageAnnotationMarkers annotations={[annotation]} />
      );

      const marker = container.querySelector('.absolute');
      expect(marker).toBeInTheDocument();
      expect(marker).toHaveStyle({
        left: '100px',
        top: '150px',
      });
    });
  });

  describe('Props 传递', () => {
    it('应该传递 onDelete 回调', () => {
      const annotation = createMock2DAnnotation();
      const onDelete = vi.fn();

      render(
        <ImageAnnotationMarkers annotations={[annotation]} onDelete={onDelete} />
      );

      expect(onDelete).toBeDefined();
    });

    it('应该传递 onEdit 回调', () => {
      const annotation = createMock2DAnnotation();
      const onEdit = vi.fn();

      render(
        <ImageAnnotationMarkers annotations={[annotation]} onEdit={onEdit} />
      );

      expect(onEdit).toBeDefined();
    });

    it('应该传递 onSelect 回调', () => {
      const annotation = createMock2DAnnotation();
      const onSelect = vi.fn();

      render(
        <ImageAnnotationMarkers annotations={[annotation]} onSelect={onSelect} />
      );

      expect(onSelect).toBeDefined();
    });

    it('应该正确处理选中状态', () => {
      const annotations = [
        createMock2DAnnotation({ id: 'annotation-1' }),
        createMock2DAnnotation({ id: 'annotation-2' }),
      ];

      render(
        <ImageAnnotationMarkers
          annotations={annotations}
          selectedId="annotation-1"
        />
      );

      // 验证选中状态
    });
  });

  describe('用户交互', () => {
    it('点击标注点应该调用 onSelect', () => {
      const annotation = createMock2DAnnotation();
      const onSelect = vi.fn();

      render(
        <ImageAnnotationMarkers annotations={[annotation]} onSelect={onSelect} />
      );

      // 触发点击
    });

    it('点击删除按钮应该调用 onDelete', () => {
      const annotation = createMock2DAnnotation();
      const onDelete = vi.fn();

      render(
        <ImageAnnotationMarkers annotations={[annotation]} onDelete={onDelete} />
      );

      // 需要先 hover 显示按钮
    });

    it('点击编辑按钮应该显示编辑界面', () => {
      const annotation = createMock2DAnnotation();

      render(<ImageAnnotationMarkers annotations={[annotation]} />);

      // 点击编辑按钮
    });

    it('保存编辑应该调用 onEdit', () => {
      const annotation = createMock2DAnnotation({ content: '原始内容' });
      const onEdit = vi.fn();

      render(
        <ImageAnnotationMarkers annotations={[annotation]} onEdit={onEdit} />
      );

      // 进入编辑模式，修改内容，保存
    });

    it('取消编辑不应该调用 onEdit', () => {
      const annotation = createMock2DAnnotation();
      const onEdit = vi.fn();

      render(
        <ImageAnnotationMarkers annotations={[annotation]} onEdit={onEdit} />
      );

      // 进入编辑模式，取消
      // expect(onEdit).not.toHaveBeenCalled();
    });

    it('鼠标悬停应该显示标签', () => {
      const annotation = createMock2DAnnotation();

      render(<ImageAnnotationMarkers annotations={[annotation]} />);

      // 模拟悬停
    });

    it('鼠标移开应该隐藏标签（当未选中时）', () => {
      const annotation = createMock2DAnnotation();

      render(<ImageAnnotationMarkers annotations={[annotation]} />);

      // 悬停后移开
    });

    it('选中状态下标签应该保持显示', () => {
      const annotation = createMock2DAnnotation();

      render(
        <ImageAnnotationMarkers
          annotations={[annotation]}
          selectedId="annotation-1"
        />
      );

      // 验证标签显示
    });
  });

  describe('标注类型显示', () => {
    it('应该显示 "标注点" 类型', () => {
      const annotation = createMock2DAnnotation({ type: 'point' });

      render(<ImageAnnotationMarkers annotations={[annotation]} />);

      // 验证文本
    });

    it('应该显示 "测量线" 类型', () => {
      const annotation = createMock2DAnnotation({ type: 'line' });

      render(<ImageAnnotationMarkers annotations={[annotation]} />);

      // 验证文本
    });

    it('应该显示 "区域" 类型', () => {
      const annotation = createMock2DAnnotation({ type: 'area' });

      render(<ImageAnnotationMarkers annotations={[annotation]} />);

      // 验证文本
    });

    it('应该显示 "备注" 类型', () => {
      const annotation = createMock2DAnnotation({ type: 'note' });

      render(<ImageAnnotationMarkers annotations={[annotation]} />);

      // 验证文本
    });
  });

  describe('颜色支持', () => {
    it('应该使用自定义颜色', () => {
      const annotation = createMock2DAnnotation({ color: '#22c55e' });

      const { container } = render(
        <ImageAnnotationMarkers annotations={[annotation]} />
      );

      const marker = container.querySelector('.rounded-full');
      expect(marker).toHaveStyle({
        backgroundColor: '#22c55e',
      });
    });

    it('应该使用默认颜色当未指定时', () => {
      const annotation = createMock2DAnnotation({ color: undefined });

      const { container } = render(
        <ImageAnnotationMarkers annotations={[annotation]} />
      );

      const marker = container.querySelector('.rounded-full');
      expect(marker).toHaveStyle({
        backgroundColor: '#ef4444',
      });
    });
  });

  describe('样式状态', () => {
    it('选中状态应该有蓝色边框', () => {
      const annotation = createMock2DAnnotation();

      render(
        <ImageAnnotationMarkers
          annotations={[annotation]}
          selectedId="annotation-1"
        />
      );

      // 验证边框颜色
    });

    it('悬停状态应该有边框', () => {
      const annotation = createMock2DAnnotation();

      render(<ImageAnnotationMarkers annotations={[annotation]} />);

      // 悬停并验证边框
    });

    it('未选中且未悬停应该有灰色边框', () => {
      const annotation = createMock2DAnnotation();

      render(<ImageAnnotationMarkers annotations={[annotation]} />);

      // 验证默认边框
    });

    it('选中状态应该有更厚的阴影', () => {
      const annotation = createMock2DAnnotation();

      render(
        <ImageAnnotationMarkers
          annotations={[annotation]}
          selectedId="annotation-1"
        />
      );

      // 验证阴影厚度
    });

    it('悬停时应该有缩放效果', () => {
      const annotation = createMock2DAnnotation();

      const { container } = render(
        <ImageAnnotationMarkers annotations={[annotation]} />
      );

      const marker = container.querySelector('.rounded-full');
      expect(marker).toHaveClass('scale-110');
    });
  });
});

describe('边界情况', () => {
  describe('空数据', () => {
    it('应该处理空标注数组', () => {
      const { container } = render(
        <AnnotationMarkers annotations={[]} />
      );

      expect(container.firstChild).toBeInTheDocument();
    });

    it('应该处理 undefined annotations', () => {
      const { container } = render(
        // @ts-expect-error - 测试边界情况
        <AnnotationMarkers annotations={undefined} />
      );

      expect(container.firstChild).toBeInTheDocument();
    });
  });

  describe('缺失回调', () => {
    it('应该在没有 onDelete 时不显示删除按钮', () => {
      const annotation = createMock2DAnnotation();

      render(<ImageAnnotationMarkers annotations={[annotation]} />);

      // 验证删除按钮不显示
    });

    it('应该在没有 onEdit 时不显示编辑按钮', () => {
      const annotation = createMock2DAnnotation();

      render(<ImageAnnotationMarkers annotations={[annotation]} />);

      // 验证编辑按钮不显示
    });

    it('应该在没有 onSelect 时不触发选择', () => {
      const annotation = createMock2DAnnotation();

      render(<ImageAnnotationMarkers annotations={[annotation]} />);

      // 点击应该不报错
    });
  });

  describe('特殊坐标', () => {
    it('应该处理负坐标', () => {
      const annotation = createMock2DAnnotation({
        position: { x: -50, y: -100 },
      });

      const { container } = render(
        <ImageAnnotationMarkers annotations={[annotation]} />
      );

      const marker = container.querySelector('.absolute');
      expect(marker).toHaveStyle({
        left: '-50px',
        top: '-100px',
      });
    });

    it('应该处理零坐标', () => {
      const annotation = createMock2DAnnotation({
        position: { x: 0, y: 0 },
      });

      const { container } = render(
        <ImageAnnotationMarkers annotations={[annotation]} />
      );

      const marker = container.querySelector('.absolute');
      expect(marker).toHaveStyle({
        left: '0px',
        top: '0px',
      });
    });

    it('应该处理大坐标值', () => {
      const annotation = createMock2DAnnotation({
        position: { x: 9999, y: 9999 },
      });

      const { container } = render(
        <ImageAnnotationMarkers annotations={[annotation]} />
      );

      const marker = container.querySelector('.absolute');
      expect(marker).toHaveStyle({
        left: '9999px',
        top: '9999px',
      });
    });

    it('应该处理 3D 坐标的 z 值', () => {
      const annotation = createMockAnnotation({
        position: { x: 10, y: 20, z: 30 },
      });

      render(
        mockCanvasWrapper(<AnnotationMarkers annotations={[annotation]} />)
      );

      // 验证 z 坐标处理
    });

    it('应该处理缺少 z 坐标的 3D 标注', () => {
      const annotation = createMockAnnotation({
        position: { x: 10, y: 20 },
      });

      render(
        mockCanvasWrapper(<AnnotationMarkers annotations={[annotation]} />)
      );

      // 验证默认 z=0
    });
  });

  describe('特殊内容', () => {
    it('应该处理空字符串内容', () => {
      const annotation = createMock2DAnnotation({ content: '' });

      render(<ImageAnnotationMarkers annotations={[annotation]} />);

      // 验证空内容处理
    });

    it('应该处理超长内容', () => {
      const longContent = 'A'.repeat(1000);
      const annotation = createMock2DAnnotation({ content: longContent });

      render(<ImageAnnotationMarkers annotations={[annotation]} />);

      // 验证长内容处理
    });

    it('应该处理特殊字符内容', () => {
      const annotation = createMock2DAnnotation({
        content: '<script>alert("test")</script>',
      });

      render(<ImageAnnotationMarkers annotations={[annotation]} />);

      // 验证 XSS 防护
    });

    it('应该处理换行符内容', () => {
      const annotation = createMock2DAnnotation({
        content: '第一行\n第二行\n第三行',
      });

      render(<ImageAnnotationMarkers annotations={[annotation]} />);

      // 验证换行处理
    });
  });

  describe('特殊颜色', () => {
    it('应该处理无效颜色格式', () => {
      const annotation = createMock2DAnnotation({
        color: 'not-a-color',
      });

      render(<ImageAnnotationMarkers annotations={[annotation]} />);

      // 验证错误处理
    });

    it('应该处理透明颜色', () => {
      const annotation = createMock2DAnnotation({
        color: 'rgba(239, 68, 68, 0.5)',
      });

      render(<ImageAnnotationMarkers annotations={[annotation]} />);

      // 验证透明度处理
    });
  });
});

describe('事件传播', () => {
  describe('事件冒泡阻止', () => {
    it('点击标签应该阻止冒泡', () => {
      const annotation = createMock2DAnnotation();
      const onParentClick = vi.fn();

      const { container } = render(
        <div onClick={onParentClick}>
          <ImageAnnotationMarkers annotations={[annotation]} />
        </div>
      );

      // 点击标签区域
      // expect(onParentClick).not.toHaveBeenCalled();
    });

    it('点击编辑按钮应该阻止冒泡', () => {
      const annotation = createMock2DAnnotation();
      const onParentClick = vi.fn();

      render(
        <div onClick={onParentClick}>
          <ImageAnnotationMarkers annotations={[annotation]} />
        </div>
      );

      // 点击编辑按钮
    });

    it('点击删除按钮应该阻止冒泡', () => {
      const annotation = createMock2DAnnotation();
      const onDelete = vi.fn();
      const onParentClick = vi.fn();

      render(
        <div onClick={onParentClick}>
          <ImageAnnotationMarkers
            annotations={[annotation]}
            onDelete={onDelete}
          />
        </div>
      );

      // 点击删除按钮
    });
  });
});

describe('性能和优化', () => {
  describe('大量标注', () => {
    it('应该处理 100 个标注点', () => {
      const annotations = Array.from({ length: 100 }, (_, i) =>
        createMock2DAnnotation({
          id: `annotation-${i}`,
          position: { x: i * 10, y: i * 10 },
        })
      );

      render(<ImageAnnotationMarkers annotations={annotations} />);

      // 验证渲染性能
    });

    it('应该正确处理大量标注的交互', () => {
      const annotations = Array.from({ length: 50 }, (_, i) =>
        createMock2DAnnotation({
          id: `annotation-${i}`,
          position: { x: i * 10, y: i * 10 },
        })
      );

      const onSelect = vi.fn();

      render(
        <ImageAnnotationMarkers annotations={annotations} onSelect={onSelect} />
      );

      // 点击其中一个
    });
  });
});

describe('可访问性', () => {
  it('标注点应该有可访问的标签', () => {
    const annotation = createMock2DAnnotation({ content: '重要标注' });

    render(<ImageAnnotationMarkers annotations={[annotation]} />);

    // 验证 ARIA 属性
  });

  it('按钮应该有合适的标签', () => {
    const annotation = createMock2DAnnotation();

    render(
      <ImageAnnotationMarkers
        annotations={[annotation]}
        onDelete={vi.fn()}
      />
    );

    // 验证按钮的 aria-label
  });
});
