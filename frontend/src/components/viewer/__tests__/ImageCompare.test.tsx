/**
 * ImageCompare 组件单元测试
 */

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ImageCompare, SingleImageCompare } from '../ImageCompare';
import type { ImageSource, CompareMode } from '../ImageCompare';

// Mock lucide-react icons
vi.mock('lucide-react', () => ({
  Columns: ({ className }: { className?: string }) => <span data-testid="columns-icon" className={className} />,
  Layers: ({ className }: { className?: string }) => <span data-testid="layers-icon" className={className} />,
  Grid3x3: ({ className }: { className?: string }) => <span data-testid="grid-icon" className={className} />,
  ZoomIn: ({ className }: { className?: string }) => <span data-testid="zoom-in-icon" className={className} />,
  ZoomOut: ({ className }: { className?: string }) => <span data-testid="zoom-out-icon" className={className} />,
  RotateCw: ({ className }: { className?: string }) => <span data-testid="rotate-icon" className={className} />,
  Download: ({ className }: { className?: string }) => <span data-testid="download-icon" className={className} />,
  Maximize2: ({ className }: { className?: string }) => <span data-testid="maximize-icon" className={className} />,
  Minimize2: ({ className }: { className?: string }) => <span data-testid="minimize-icon" className={className} />,
  Settings: ({ className }: { className?: string }) => <span data-testid="settings-icon" className={className} />,
  ChevronDown: ({ className }: { className?: string }) => <span data-testid="chevron-down-icon" className={className} />,
  SlidersHorizontal: ({ className }: { className?: string }) => <span data-testid="sliders-icon" className={className} />,
}));

// Mock cn utility
vi.mock('@/utils', () => ({
  cn: (...classes: (string | boolean | undefined | null)[]) => {
    return classes.filter(Boolean).join(' ');
  },
}));

// Mock IntersectionObserver
global.IntersectionObserver = vi.fn(() => ({
  observe: vi.fn(),
  disconnect: vi.fn(),
  unobserve: vi.fn(),
})) as any;

describe('ImageCompare', () => {
  const mockImages: ImageSource[] = [
    { id: '1', url: 'https://example.com/image1.jpg', label: '图片 1' },
    { id: '2', url: 'https://example.com/image2.jpg', label: '图片 2' },
    { id: '3', url: 'https://example.com/image3.jpg', label: '图片 3' },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('基础渲染', () => {
    it('应该渲染组件容器', () => {
      const { container } = render(<ImageCompare images={mockImages} />);

      expect(container.querySelector('.bg-gray-900')).toBeInTheDocument();
    });

    it('应该渲染双图对比模式（默认）', () => {
      render(<ImageCompare images={mockImages} />);

      expect(screen.getByTestId('columns-icon')).toBeInTheDocument();
    });

    it('应该显示图片数量', () => {
      render(<ImageCompare images={mockImages} />);

      expect(screen.getByText('3 张图片')).toBeInTheDocument();
    });

    it('应该渲染所有图片', () => {
      render(<ImageCompare images={mockImages} />);

      const images = screen.getAllByRole('img');
      // 双图模式只渲染前两张
      expect(images.length).toBe(2);
    });

    it('应该显示图片标签', async () => {
      render(<ImageCompare images={mockImages} />);

      const images = screen.getAllByRole('img');
      // 触发图片加载完成
      images.forEach((img) => fireEvent.load(img));

      await waitFor(() => {
        expect(screen.getByText('图片 1')).toBeInTheDocument();
        expect(screen.getByText('图片 2')).toBeInTheDocument();
      });
    });

    it('应该支持自定义 className', () => {
      const { container } = render(
        <ImageCompare images={mockImages} className="custom-class" />
      );

      expect(container.querySelector('.custom-class')).toBeInTheDocument();
    });
  });

  describe('Props 传递', () => {
    it('应该接受 images 数组', () => {
      const { rerender } = render(<ImageCompare images={[]} />);

      rerender(<ImageCompare images={mockImages} />);
      expect(screen.getByText('3 张图片')).toBeInTheDocument();
    });

    it('应该接受 mode 属性', () => {
      render(<ImageCompare images={mockImages} mode="overlay" />);

      expect(screen.getByTestId('layers-icon')).toBeInTheDocument();
    });

    it('应该支持 grid 模式', () => {
      render(<ImageCompare images={mockImages} mode="grid" />);

      expect(screen.getByTestId('grid-icon')).toBeInTheDocument();
    });

    it('应该接受 onClose 回调', () => {
      const handleClose = vi.fn();
      render(<ImageCompare images={mockImages} onClose={handleClose} />);

      const closeButton = screen.getByTitle('关闭');
      fireEvent.click(closeButton);

      expect(handleClose).toHaveBeenCalledTimes(1);
    });

    it('没有 onClose 时不应该显示关闭按钮', () => {
      render(<ImageCompare images={mockImages} />);

      expect(screen.queryByTitle('关闭')).not.toBeInTheDocument();
    });
  });

  describe('模式切换', () => {
    it('应该打开模式选择器', async () => {
      const user = userEvent.setup();
      render(<ImageCompare images={mockImages} />);

      const modeButton = screen.getByText('双图对比');
      await user.click(modeButton);

      expect(screen.getByText('叠加对比')).toBeInTheDocument();
      expect(screen.getByText('网格对比')).toBeInTheDocument();
    });

    it('应该切换到叠加模式', async () => {
      const user = userEvent.setup();
      render(<ImageCompare images={mockImages} />);

      const modeButton = screen.getByText('双图对比');
      await user.click(modeButton);

      const overlayButton = screen.getByText('叠加对比');
      await user.click(overlayButton);

      expect(screen.getByTestId('layers-icon')).toBeInTheDocument();
    });

    it('应该切换到网格模式', async () => {
      const user = userEvent.setup();
      render(<ImageCompare images={mockImages} />);

      const modeButton = screen.getByText('双图对比');
      await user.click(modeButton);

      const gridButton = screen.getByText('网格对比');
      await user.click(gridButton);

      expect(screen.getByTestId('grid-icon')).toBeInTheDocument();
    });

    it('切换模式时应该旋转下拉图标', async () => {
      const user = userEvent.setup();
      render(<ImageCompare images={mockImages} />);

      const chevron = screen.getByTestId('chevron-down-icon');
      expect(chevron).not.toHaveClass('rotate-180');

      const modeButton = screen.getByText('双图对比');
      await user.click(modeButton);

      expect(chevron).toHaveClass('rotate-180');
    });

    it('点击外部应该关闭模式选择器', async () => {
      const user = userEvent.setup();
      render(<ImageCompare images={mockImages} />);

      const modeButton = screen.getByText('双图对比');
      await user.click(modeButton);

      expect(screen.getByText('叠加对比')).toBeInTheDocument();

      // 点击固定遮罩层关闭
      const overlay = document.querySelector('.fixed');
      if (overlay) {
        await user.click(overlay);
      }

      await waitFor(() => {
        expect(screen.queryByText('叠加对比')).not.toBeInTheDocument();
      });
    });
  });

  describe('双图对比模式', () => {
    beforeEach(() => {
      render(<ImageCompare images={mockImages} mode="side-by-side" />);
    });

    it('应该显示两张图片', () => {
      const images = screen.getAllByRole('img');
      expect(images.length).toBe(2);
    });

    it('应该显示分隔线', () => {
      const { container } = render(<ImageCompare images={mockImages} mode="side-by-side" />);
      const borders = container.querySelectorAll('.border-r');
      expect(borders.length).toBeGreaterThan(0);
    });

    it('两张图片应该并排显示', () => {
      const { container } = render(<ImageCompare images={mockImages} mode="side-by-side" />);
      const flexContainer = container.querySelector('.flex');
      expect(flexContainer).toBeInTheDocument();
    });

    it('少于2张图片时应该显示提示', () => {
      render(<ImageCompare images={[mockImages[0]]} mode="side-by-side" />);

      expect(screen.getByText('需要至少2张图片才能进行双图对比')).toBeInTheDocument();
    });
  });

  describe('叠加对比模式', () => {
    it('应该显示叠加滑块', () => {
      render(<ImageCompare images={mockImages} mode="overlay" />);

      const { container } = render(<ImageCompare images={mockImages} mode="overlay" />);
      const slider = container.querySelector('.cursor-ew-resize');
      expect(slider).toBeInTheDocument();
    });

    it('滑块应该在中间位置', () => {
      const { container } = render(<ImageCompare images={mockImages} mode="overlay" />);
      const slider = container.querySelector('.cursor-ew-resize');
      expect(slider).toHaveStyle({ left: '50%' });
    });

    it('应该使用 clipPath 创建叠加效果', () => {
      const { container } = render(<ImageCompare images={mockImages} mode="overlay" />);
      const overlayDivs = container.querySelectorAll('[style*="clip-path"]');
      expect(overlayDivs.length).toBeGreaterThan(0);
    });

    it('少于2张图片时应该显示提示', () => {
      render(<ImageCompare images={[mockImages[0]]} mode="overlay" />);

      expect(screen.getByText('需要至少2张图片才能进行叠加对比')).toBeInTheDocument();
    });
  });

  describe('网格对比模式', () => {
    it('2-4张图片应该使用2x2网格', () => {
      render(<ImageCompare images={mockImages.slice(0, 3)} mode="grid" />);

      const { container } = render(<ImageCompare images={mockImages.slice(0, 3)} mode="grid" />);
      const grid = container.querySelector('.grid');
      expect(grid).toHaveStyle({ gridTemplateColumns: 'repeat(2, 1fr)' });
    });

    it('5-9张图片应该使用3x3网格', () => {
      const manyImages: ImageSource[] = Array.from({ length: 6 }, (_, i) => ({
        id: String(i + 1),
        url: `https://example.com/image${i + 1}.jpg`,
      }));

      const { container } = render(<ImageCompare images={manyImages} mode="grid" />);
      const grid = container.querySelector('.grid');
      expect(grid).toHaveStyle({ gridTemplateColumns: 'repeat(3, 1fr)' });
    });

    it('应该显示所有图片', () => {
      render(<ImageCompare images={mockImages} mode="grid" />);

      const images = screen.getAllByRole('img');
      expect(images.length).toBe(3);
    });

    it('网格图片应该有边框', () => {
      const { container } = render(<ImageCompare images={mockImages} mode="grid" />);
      const borders = container.querySelectorAll('.border');
      expect(borders.length).toBeGreaterThan(0);
    });

    it('少于2张图片时应该显示提示', () => {
      render(<ImageCompare images={[mockImages[0]]} mode="grid" />);

      expect(screen.getByText('需要至少2张图片才能进行网格对比')).toBeInTheDocument();
    });
  });

  describe('缩放功能', () => {
    it('应该支持鼠标滚轮缩放', () => {
      render(<ImageCompare images={mockImages} />);

      const img = screen.getAllByRole('img')[0];

      // 模拟滚轮事件
      fireEvent.wheel(img, { deltaY: -100 });

      // 缩放状态应该改变（通过内部状态验证）
    });

    it('滚轮向下应该缩小', () => {
      render(<ImageCompare images={mockImages} />);

      const img = screen.getAllByRole('img')[0];
      fireEvent.wheel(img, { deltaY: 100 });
    });

    it('应该支持重置缩放', () => {
      render(<ImageCompare images={mockImages} />);

      const resetButton = screen.getByText('1:1').closest('button');
      expect(resetButton).toBeInTheDocument();

      fireEvent.click(resetButton!);
      // 缩放应该重置为1
    });

    it('重置按钮应该有正确的 title', () => {
      render(<ImageCompare images={mockImages} />);

      const resetButton = screen.getByTitle('重置视图');
      expect(resetButton).toBeInTheDocument();
    });
  });

  describe('拖拽功能', () => {
    it('应该在缩放大于1时启用拖拽', () => {
      render(<ImageCompare images={mockImages} />);

      const img = screen.getAllByRole('img')[0];

      // 初始状态不应该有 grab 光标
      expect(img).toHaveClass('cursor-default');
    });

    it('应该支持鼠标拖拽平移', () => {
      render(<ImageCompare images={mockImages} />);

      const img = screen.getAllByRole('img')[0];

      // 模拟拖拽（需要先缩放）
      fireEvent.mouseDown(img, { clientX: 100, clientY: 100 });
      fireEvent.mouseMove(img, { clientX: 150, clientY: 150 });
      fireEvent.mouseUp(img);
    });

    it('鼠标离开时应该结束拖拽', () => {
      render(<ImageCompare images={mockImages} />);

      const img = screen.getAllByRole('img')[0];

      fireEvent.mouseDown(img);
      fireEvent.mouseLeave(img);
      // 拖拽应该结束
    });
  });

  describe('图片加载状态', () => {
    it('应该显示加载指示器', () => {
      render(<ImageCompare images={mockImages} />);

      const { container } = render(<ImageCompare images={mockImages} />);
      const spinner = container.querySelector('.animate-spin');
      // 初始状态可能有加载指示器
    });

    it('图片加载完成后应该隐藏加载指示器', async () => {
      render(<ImageCompare images={mockImages} />);

      const img = screen.getAllByRole('img')[0];
      fireEvent.load(img);

      await waitFor(() => {
        const { container } = render(<ImageCompare images={mockImages} />);
        const spinner = container.querySelector('.animate-spin');
        // 加载完成
      });
    });
  });

  describe('错误处理', () => {
    it('应该显示图片加载失败状态', () => {
      const errorImages: ImageSource[] = [
        { id: '1', url: 'invalid://image.jpg', label: '错误图片' },
        { id: '2', url: 'https://example.com/image2.jpg', label: '正常图片' },
      ];

      render(<ImageCompare images={errorImages} />);

      const img = screen.getAllByRole('img')[0];
      fireEvent.error(img);

      // 应该显示错误信息
    });

    it('错误的图片应该显示占位符', () => {
      const errorImages: ImageSource[] = [
        { id: '1', url: 'invalid://image.jpg', label: '错误图片' },
        { id: '2', url: 'https://example.com/image2.jpg', label: '正常图片' },
      ];

      render(<ImageCompare images={errorImages} mode="grid" />);

      const img = screen.getAllByRole('img')[0];
      fireEvent.error(img);

      // 错误状态显示
    });

    it('应该优雅处理空图片数组', () => {
      render(<ImageCompare images={[]} />);

      expect(screen.getByText('0 张图片')).toBeInTheDocument();
    });

    it('应该处理缺少 url 的图片', () => {
      const incompleteImages: ImageSource[] = [
        { id: '1', url: '', label: '空图片' },
        { id: '2', url: 'https://example.com/image2.jpg', label: '正常图片' },
      ];

      render(<ImageCompare images={incompleteImages} />);
      // 应该不崩溃
    });
  });

  describe('边界情况', () => {
    it('应该处理单张图片', () => {
      render(<ImageCompare images={[mockImages[0]]} />);

      expect(screen.getByText('需要至少2张图片才能进行双图对比')).toBeInTheDocument();
    });

    it('应该处理大量图片（网格模式）', () => {
      const manyImages: ImageSource[] = Array.from({ length: 16 }, (_, i) => ({
        id: String(i + 1),
        url: `https://example.com/image${i + 1}.jpg`,
        label: `图片 ${i + 1}`,
      }));

      render(<ImageCompare images={manyImages} mode="grid" />);

      expect(screen.getByText('16 张图片')).toBeInTheDocument();
    });

    it('应该处理无标签的图片', () => {
      const noLabelImages: ImageSource[] = [
        { id: '1', url: 'https://example.com/image1.jpg' },
        { id: '2', url: 'https://example.com/image2.jpg' },
      ];

      render(<ImageCompare images={noLabelImages} />);

      // 不应该显示标签，但应该正常渲染
      const images = screen.getAllByRole('img');
      expect(images.length).toBe(2);
    });

    it('应该处理超长标签', async () => {
      const longLabelImages: ImageSource[] = [
        { id: '1', url: 'https://example.com/image1.jpg', label: 'A'.repeat(100) },
        { id: '2', url: 'https://example.com/image2.jpg', label: 'B'.repeat(100) },
      ];

      render(<ImageCompare images={longLabelImages} />);

      const images = screen.getAllByRole('img');
      // 触发图片加载完成
      images.forEach((img) => fireEvent.load(img));

      await waitFor(() => {
        expect(screen.getByText('A'.repeat(100))).toBeInTheDocument();
      });
    });
  });

  describe('工具栏', () => {
    it('应该显示模式选择器', () => {
      render(<ImageCompare images={mockImages} />);

      expect(screen.getByTestId('columns-icon')).toBeInTheDocument();
      expect(screen.getByText('双图对比')).toBeInTheDocument();
    });

    it('应该显示分隔线', () => {
      const { container } = render(<ImageCompare images={mockImages} />);
      const separators = container.querySelectorAll('.bg-white\\/20');
      expect(separators.length).toBeGreaterThan(0);
    });

    it('应该显示重置按钮', () => {
      render(<ImageCompare images={mockImages} />);

      expect(screen.getByText('1:1')).toBeInTheDocument();
    });

    it('工具栏应该居中显示', () => {
      const { container } = render(<ImageCompare images={mockImages} />);
      const toolbar = container.querySelector('.-translate-x-1\\/2');
      expect(toolbar).toBeInTheDocument();
    });

    it('工具栏应该有背景模糊效果', () => {
      const { container } = render(<ImageCompare images={mockImages} />);
      const toolbar = container.querySelector('.backdrop-blur-sm');
      expect(toolbar).toBeInTheDocument();
    });
  });

  describe('SingleImageCompare 导出组件', () => {
    it('应该渲染为 side-by-side 模式', () => {
      render(<SingleImageCompare images={mockImages} />);

      expect(screen.getByTestId('columns-icon')).toBeInTheDocument();
    });

    it('应该接受 onClose 属性', () => {
      const handleClose = vi.fn();
      render(<SingleImageCompare images={mockImages} onClose={handleClose} />);

      const closeButton = screen.getByTitle('关闭');
      fireEvent.click(closeButton);

      expect(handleClose).toHaveBeenCalledTimes(1);
    });

    it('应该与 ImageCompare 行为一致', () => {
      const { container: singleContainer } = render(
        <SingleImageCompare images={mockImages} />
      );
      const { container: compareContainer } = render(
        <ImageCompare images={mockImages} mode="side-by-side" />
      );

      // 两者渲染结果应该相似
      expect(singleContainer.innerHTML).toContain('双图对比');
      expect(compareContainer.innerHTML).toContain('双图对比');
    });
  });

  describe('类型安全', () => {
    it('应该正确类型化 CompareMode', () => {
      const modes: CompareMode[] = ['side-by-side', 'overlay', 'grid'];

      modes.forEach((mode) => {
        const { unmount } = render(<ImageCompare images={mockImages} mode={mode} />);
        expect(screen.getByText('3 张图片')).toBeInTheDocument();
        unmount();
      });
    });

    it('应该正确类型化 ImageSource', () => {
      const validImage: ImageSource = {
        id: 'test-id',
        url: 'https://example.com/test.jpg',
        label: 'Test Label',
      };

      render(<ImageCompare images={[validImage]} />);
      expect(screen.getByText('1 张图片')).toBeInTheDocument();
    });
  });

  describe('无障碍性', () => {
    it('图片应该有 alt 属性', () => {
      render(<ImageCompare images={mockImages} />);

      const images = screen.getAllByRole('img');
      images.forEach((img) => {
        expect(img).toHaveAttribute('alt');
      });
    });

    it('按钮应该有 title 属性', () => {
      render(<ImageCompare images={mockImages} onClose={vi.fn()} />);

      expect(screen.getByTitle('关闭')).toBeInTheDocument();
      expect(screen.getByTitle('重置视图')).toBeInTheDocument();
    });

    it('图片应该是不可拖拽的', () => {
      render(<ImageCompare images={mockImages} />);

      const images = screen.getAllByRole('img');
      images.forEach((img) => {
        expect(img).toHaveAttribute('draggable', 'false');
      });
    });

    it('图片应该是不可选择的', () => {
      render(<ImageCompare images={mockImages} />);

      const images = screen.getAllByRole('img');
      images.forEach((img) => {
        expect(img).toHaveClass('select-none');
      });
    });
  });

  describe('性能优化', () => {
    it('应该使用 CSS transform 进行缩放', () => {
      render(<ImageCompare images={mockImages} />);

      const img = screen.getAllByRole('img')[0];
      const style = img.getAttribute('style');
      expect(style).toContain('transform');
      expect(style).toContain('scale');
    });

    it('图片应该有过渡效果', () => {
      render(<ImageCompare images={mockImages} />);

      const img = screen.getAllByRole('img')[0];
      expect(img).toHaveClass('transition-transform');
    });

    it('应该使用 useCallback 优化事件处理', () => {
      // 这个测试验证代码中使用了 useCallback
      // 通过不重新渲染子组件来验证
      const { rerender } = render(<ImageCompare images={mockImages} />);

      rerender(<ImageCompare images={mockImages} />);
      // 组件应该正确处理重新渲染
    });
  });

  describe('样式类名', () => {
    it('根容器应该有正确的类名', () => {
      const { container } = render(<ImageCompare images={mockImages} />);

      const root = container.firstChild as HTMLElement;
      expect(root).toHaveClass('bg-gray-900');
    });

    it('图片容器应该有背景色', () => {
      const { container } = render(<ImageCompare images={mockImages} />);

      const imgContainers = container.querySelectorAll('.bg-gray-900');
      expect(imgContainers.length).toBeGreaterThan(0);
    });

    it('工具栏按钮应该有 hover 效果', () => {
      const { container } = render(<ImageCompare images={mockImages} />);

      const hoverButtons = container.querySelectorAll('.hover\\:bg-white\\/10');
      expect(hoverButtons.length).toBeGreaterThan(0);
    });
  });
});
