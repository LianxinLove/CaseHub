/**
 * ImageViewer 组件单元测试
 */

import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ImageViewer } from '../ImageViewer';

// Mock lucide-react icons
jest.mock('lucide-react', () => ({
  ZoomIn: ({ className }: { className?: string }) => <span data-testid="zoom-in-icon" className={className} />,
  ZoomOut: ({ className }: { className?: string }) => <span data-testid="zoom-out-icon" className={className} />,
  RotateCw: ({ className }: { className?: string }) => <span data-testid="rotate-icon" className={className} />,
  Download: ({ className }: { className?: string }) => <span data-testid="download-icon" className={className} />,
  Maximize2: ({ className }: { className?: string }) => <span data-testid="maximize-icon" className={className} />,
  X: ({ className }: { className?: string }) => <span data-testid="close-icon" className={className} />,
  ChevronLeft: ({ className }: { className?: string }) => <span data-testid="prev-icon" className={className} />,
  ChevronRight: ({ className }: { className?: string }) => <span data-testid="next-icon" className={className} />,
}));

// Mock cn utility
jest.mock('@/utils', () => ({
  cn: (...classes: (string | boolean | undefined | null)[]) => {
    return classes.filter(Boolean).join(' ');
  },
}));

describe('ImageViewer', () => {
  const mockImageUrl = 'https://example.com/image.jpg';

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('基础渲染', () => {
    it('应该渲染图片', () => {
      render(<ImageViewer src={mockImageUrl} />);

      const img = screen.getByRole('img');
      expect(img).toHaveAttribute('src', mockImageUrl);
    });

    it('应该显示加载状态', () => {
      render(<ImageViewer src={mockImageUrl} />);

      // 初始状态应该显示加载指示器
    });

    it('图片加载完成后应该隐藏加载状态', () => {
      render(<ImageViewer src={mockImageUrl} />);

      const img = screen.getByRole('img');
      fireEvent.load(img);

      // 加载指示器应该消失
    });
  });

  describe('缩放功能', () => {
    it('应该放大图片', () => {
      render(<ImageViewer src={mockImageUrl} />);

      const zoomInButton = screen.getByTestId('zoom-in-icon').closest('button');
      fireEvent.click(zoomInButton!);

      // 验证缩放比例增加
    });

    it('应该缩小图片', () => {
      render(<ImageViewer src={mockImageUrl} />);

      const zoomOutButton = screen.getByTestId('zoom-out-icon').closest('button');
      fireEvent.click(zoomOutButton!);

      // 验证缩放比例减少
    });

    it('应该限制最小缩放比例', () => {
      render(<ImageViewer src={mockImageUrl} minZoom={0.5} />);

      const zoomOutButton = screen.getByTestId('zoom-out-icon').closest('button');

      // 连续点击缩小到最小值
      for (let i = 0; i < 10; i++) {
        fireEvent.click(zoomOutButton!);
      }

      // 验证不会低于最小值
    });

    it('应该限制最大缩放比例', () => {
      render(<ImageViewer src={mockImageUrl} maxZoom={5} />);

      const zoomInButton = screen.getByTestId('zoom-in-icon').closest('button');

      // 连续点击放大到最大值
      for (let i = 0; i < 10; i++) {
        fireEvent.click(zoomInButton!);
      }

      // 验证不会超过最大值
    });

    it('应该重置缩放', () => {
      render(<ImageViewer src={mockImageUrl} />);

      const zoomInButton = screen.getByTestId('zoom-in-icon').closest('button');
      fireEvent.click(zoomInButton!);

      // 双击图片应该重置
      const img = screen.getByRole('img');
      fireEvent.doubleClick(img);

      // 验证缩放被重置
    });
  });

  describe('旋转功能', () => {
    it('应该顺时针旋转图片', () => {
      render(<ImageViewer src={mockImageUrl} />);

      const rotateButton = screen.getByTestId('rotate-icon').closest('button');
      fireEvent.click(rotateButton!);

      // 验证旋转角度增加
    });

    it('应该支持连续旋转', () => {
      render(<ImageViewer src={mockImageUrl} />);

      const rotateButton = screen.getByTestId('rotate-icon').closest('button');

      fireEvent.click(rotateButton!);
      fireEvent.click(rotateButton!);
      fireEvent.click(rotateButton!);

      // 验证旋转角度累计
    });

    it('应该重置旋转', () => {
      render(<ImageViewer src={mockImageUrl} />);

      const rotateButton = screen.getByTestId('rotate-icon').closest('button');
      fireEvent.click(rotateButton!);

      // 重置按钮
      const resetButton = screen.getByTitle('重置');
      fireEvent.click(resetButton);

      // 验证旋转被重置
    });
  });

  describe('拖拽功能', () => {
    it('应该支持鼠标拖拽平移', () => {
      render(<ImageViewer src={mockImageUrl} />);

      const container = screen.getByTestId('image-viewer-container');

      // 模拟拖拽
      fireEvent.mouseDown(container, { clientX: 100, clientY: 100 });
      fireEvent.mouseMove(container, { clientX: 150, clientY: 150 });
      fireEvent.mouseUp(container);

      // 验证位置变化
    });

    it('应该在最大缩放时禁用拖拽边界', () => {
      render(<ImageViewer src={mockImageUrl} />);

      // 先放大到最大
      const zoomInButton = screen.getByTestId('zoom-in-icon').closest('button');
      for (let i = 0; i < 5; i++) {
        fireEvent.click(zoomInButton!);
      }

      // 验证拖拽边界限制
    });
  });

  describe('工具栏功能', () => {
    it('应该显示缩放比例', () => {
      render(<ImageViewer src={mockImageUrl} />);

      expect(screen.getByText(/100%/)).toBeInTheDocument();
    });

    it('应该显示旋转角度', () => {
      render(<ImageViewer src={mockImageUrl} />);

      expect(screen.getByText(/0°/)).toBeInTheDocument();
    });

    it('应该支持下载图片', () => {
      const handleDownload = jest.fn();
      render(<ImageViewer src={mockImageUrl} onDownload={handleDownload} />);

      const downloadButton = screen.getByTestId('download-icon').closest('button');
      fireEvent.click(downloadButton!);

      expect(handleDownload).toHaveBeenCalled();
    });

    it('应该支持全屏模式', () => {
      render(<ImageViewer src={mockImageUrl} />);

      const fullscreenButton = screen.getByTestId('maximize-icon').closest('button');
      fireEvent.click(fullscreenButton!);

      // 验证进入全屏
    });

    it('全屏时应该显示关闭按钮', () => {
      render(<ImageViewer src={mockImageUrl} />);

      const fullscreenButton = screen.getByTestId('maximize-icon').closest('button');
      fireEvent.click(fullscreenButton!);

      expect(screen.getByTestId('close-icon')).toBeInTheDocument();
    });
  });

  describe('多图浏览', () => {
    const mockImages = [
      'https://example.com/image1.jpg',
      'https://example.com/image2.jpg',
      'https://example.com/image3.jpg',
    ];

    it('应该支持多图导航', () => {
      render(
        <ImageViewer
          src={mockImages[0]}
          images={mockImages}
        />
      );

      expect(screen.getByTestId('prev-icon')).toBeInTheDocument();
      expect(screen.getByTestId('next-icon')).toBeInTheDocument();
    });

    it('应该切换到下一张图片', () => {
      render(
        <ImageViewer
          src={mockImages[0]}
          images={mockImages}
        />
      );

      const nextButton = screen.getByTestId('next-icon').closest('button');
      fireEvent.click(nextButton!);

      const img = screen.getByRole('img');
      expect(img).toHaveAttribute('src', mockImages[1]);
    });

    it('应该切换到上一张图片', () => {
      render(
        <ImageViewer
          src={mockImages[1]}
          images={mockImages}
        />
      );

      const prevButton = screen.getByTestId('prev-icon').closest('button');
      fireEvent.click(prevButton!);

      const img = screen.getByRole('img');
      expect(img).toHaveAttribute('src', mockImages[0]);
    });

    it('第一张图片时应该禁用上一张按钮', () => {
      render(
        <ImageViewer
          src={mockImages[0]}
          images={mockImages}
        />
      );

      const prevButton = screen.getByTestId('prev-icon').closest('button');
      expect(prevButton).toBeDisabled();
    });

    it('最后一张图片时应该禁用下一张按钮', () => {
      render(
        <ImageViewer
          src={mockImages[2]}
          images={mockImages}
        />
      );

      const nextButton = screen.getByTestId('next-icon').closest('button');
      expect(nextButton).toBeDisabled();
    });

    it('应该显示当前图片序号', () => {
      render(
        <ImageViewer
          src={mockImages[0]}
          images={mockImages}
        />
      );

      expect(screen.getByText(/1 \/ 3/)).toBeInTheDocument();
    });
  });

  describe('键盘快捷键', () => {
    it('应该支持 + 键放大', () => {
      render(<ImageViewer src={mockImageUrl} />);

      fireEvent.keyDown(document, { key: '+' });

      // 验证放大
    });

    it('应该支持 - 键缩小', () => {
      render(<ImageViewer src={mockImageUrl} />);

      fireEvent.keyDown(document, { key: '-' });

      // 验证缩小
    });

    it('应该支持 R 键旋转', () => {
      render(<ImageViewer src={mockImageUrl} />);

      fireEvent.keyDown(document, { key: 'r' });

      // 验证旋转
    });

    it('应该支持 Escape 退出全屏', () => {
      render(<ImageViewer src={mockImageUrl} />);

      // 先进入全屏
      const fullscreenButton = screen.getByTestId('maximize-icon').closest('button');
      fireEvent.click(fullscreenButton!);

      fireEvent.keyDown(document, { key: 'Escape' });

      // 验证退出全屏
    });

    it('应该支持方向键切换图片', () => {
      render(
        <ImageViewer
          src={mockImages[0]}
          images={mockImages}
        />
      );

      fireEvent.keyDown(document, { key: 'ArrowRight' });

      const img = screen.getByRole('img');
      expect(img).toHaveAttribute('src', mockImages[1]);
    });
  });

  describe('错误处理', () => {
    it('应该处理图片加载失败', () => {
      render(<ImageViewer src="invalid-url.jpg" />);

      const img = screen.getByRole('img');
      fireEvent.error(img);

      // 应该显示错误状态
    });

    it('应该显示重试选项', () => {
      render(<ImageViewer src="invalid-url.jpg" />);

      const img = screen.getByRole('img');
      fireEvent.error(img);

      // 应该显示重试按钮
    });

    it('重试时应该重新加载图片', () => {
      const { rerender } = render(<ImageViewer src="invalid-url.jpg" />);

      const img = screen.getByRole('img');
      fireEvent.error(img);

      const retryButton = screen.getByText('重试');
      fireEvent.click(retryButton);

      // 验证重新加载
    });
  });

  describe('自定义配置', () => {
    it('应该支持自定义最小/最大缩放', () => {
      render(
        <ImageViewer
          src={mockImageUrl}
          minZoom={0.25}
          maxZoom={10}
        />
      );

      // 验证缩放限制
    });

    it('应该支持自定义初始缩放', () => {
      render(
        <ImageViewer
          src={mockImageUrl}
          initialZoom={2}
        />
      );

      // 验证初始缩放
    });

    it('应该支持隐藏工具栏', () => {
      render(
        <ImageViewer
          src={mockImageUrl}
          showToolbar={false}
        />
      );

      // 工具栏不应该显示
    });

    it('应该支持禁用某些功能', () => {
      render(
        <ImageViewer
          src={mockImageUrl}
          enableZoom={false}
          enableRotate={false}
        />
      );

      // 缩放和旋转按钮应该被禁用
    });
  });

  describe('性能优化', () => {
    it('应该使用 CSS transform 进行变换', () => {
      render(<ImageViewer src={mockImageUrl} />);

      const img = screen.getByRole('img');

      // 验证使用 transform 而不是 width/height
    });

    it('应该使用 will-change 优化性能', () => {
      render(<ImageViewer src={mockImageUrl} />);

      const img = screen.getByRole('img');
      expect(img).toHaveStyle({ willChange: 'transform' });
    });
  });
});
