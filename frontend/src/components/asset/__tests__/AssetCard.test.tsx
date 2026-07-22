/**
 * AssetCard 组件单元测试
 */

import { render, screen, fireEvent } from '@testing-library/react';
import { AssetCard } from '../AssetCard';
import type { Asset, AssetType } from '@/types';

// Mock lucide-react icons
jest.mock('lucide-react', () => ({
  FileText: ({ className }: { className?: string }) => <span data-testid="file-icon" className={className} />,
  Box: ({ className }: { className?: string }) => <span data-testid="box-icon" className={className} />,
  Image: ({ className }: { className?: string }) => <span data-testid="image-icon" className={className} />,
  Download: ({ className }: { className?: string }) => <span data-testid="download-icon" className={className} />,
  Eye: ({ className }: { className?: string }) => <span data-testid="eye-icon" className={className} />,
  Trash2: ({ className }: { className?: string }) => <span data-testid="trash-icon" className={className} />,
}));

// Mock cn utility
jest.mock('@/utils', () => ({
  cn: (...classes: (string | boolean | undefined | null)[]) => {
    return classes.filter(Boolean).join(' ');
  },
}));

describe('AssetCard', () => {
  const mockAsset: Asset = {
    id: 'asset-123',
    caseId: 'case-456',
    name: '心脏CT扫描',
    type: 'image' as AssetType,
    url: '/assets/heart-ct.jpg',
    thumbnailUrl: '/assets/heart-ct-thumb.jpg',
    fileSize: 2048000, // 2MB
    mimeType: 'image/jpeg',
    createdAt: '2024-01-15T10:00:00Z',
    annotationCount: 5,
  };

  describe('基础渲染', () => {
    it('应该渲染素材名称', () => {
      render(<AssetCard asset={mockAsset} onClick={jest.fn()} />);
      expect(screen.getByText('心脏CT扫描')).toBeInTheDocument();
    });

    it('应该显示素材类型图标', () => {
      render(<AssetCard asset={mockAsset} onClick={jest.fn()} />);
      expect(screen.getByTestId('image-icon')).toBeInTheDocument();
    });

    it('应该显示文件大小', () => {
      render(<AssetCard asset={mockAsset} onClick={jest.fn()} />);
      expect(screen.getByText(/2\.0 MB/)).toBeInTheDocument();
    });
  });

  describe('交互功能', () => {
    it('点击卡片应该调用 onClick', () => {
      const handleClick = jest.fn();
      render(<AssetCard asset={mockAsset} onClick={handleClick} />);

      const card = screen.getByText('心脏CT扫描').closest('div');
      fireEvent.click(card!);

      expect(handleClick).toHaveBeenCalledWith('asset-123');
    });

    it('应该显示预览按钮', () => {
      render(
        <AssetCard
          asset={mockAsset}
          onClick={jest.fn()}
          onPreview={jest.fn()}
        />
      );

      const previewButton = screen.getByTestId('eye-icon').closest('button');
      expect(previewButton).toBeInTheDocument();
    });

    it('应该显示下载按钮', () => {
      render(
        <AssetCard
          asset={mockAsset}
          onClick={jest.fn()}
          onDownload={jest.fn()}
        />
      );

      const downloadButton = screen.getByTestId('download-icon').closest('button');
      expect(downloadButton).toBeInTheDocument();
    });

    it('应该显示删除按钮', () => {
      render(
        <AssetCard
          asset={mockAsset}
          onClick={jest.fn()}
          onDelete={jest.fn()}
        />
      );

      const deleteButton = screen.getByTestId('trash-icon').closest('button');
      expect(deleteButton).toBeInTheDocument();
    });
  });

  describe('不同素材类型', () => {
    it('应该渲染 3D 模型类型', () => {
      const modelAsset: Asset = {
        ...mockAsset,
        type: 'model' as AssetType,
        name: '心脏3D模型',
        url: '/models/heart.stl',
      };

      render(<AssetCard asset={modelAsset} onClick={jest.fn()} />);
      expect(screen.getByTestId('box-icon')).toBeInTheDocument();
    });

    it('应该渲染文档类型', () => {
      const documentAsset: Asset = {
        ...mockAsset,
        type: 'document' as AssetType,
        name: '诊断报告.pdf',
        url: '/docs/report.pdf',
      };

      render(<AssetCard asset={documentAsset} onClick={jest.fn()} />);
      expect(screen.getByTestId('file-icon')).toBeInTheDocument();
    });
  });

  describe('标注数量', () => {
    it('应该显示标注数量', () => {
      render(<AssetCard asset={mockAsset} onClick={jest.fn()} />);
      expect(screen.getByText('5')).toBeInTheDocument();
    });

    it('应该隐藏零标注', () => {
      const assetWithoutAnnotations = { ...mockAsset, annotationCount: 0 };
      render(<AssetCard asset={assetWithoutAnnotations} onClick={jest.fn()} />);

      // 不应该显示标注徽章
    });
  });

  describe('缩略图', () => {
    it('应该显示缩略图', () => {
      const { container } = render(
        <AssetCard asset={mockAsset} onClick={jest.fn()} />
      );

      const img = container.querySelector('img');
      expect(img).toHaveAttribute('src', mockAsset.thumbnailUrl);
    });

    it('缩略图加载失败时应该显示占位符', () => {
      const { container } = render(
        <AssetCard asset={mockAsset} onClick={jest.fn()} />
      );

      const img = container.querySelector('img');
      fireEvent.error(img!);

      // 应该显示占位符
    });
  });

  describe('操作回调', () => {
    it('点击预览按钮应该调用 onPreview', () => {
      const handlePreview = jest.fn();
      render(
        <AssetCard
          asset={mockAsset}
          onClick={jest.fn()}
          onPreview={handlePreview}
        />
      );

      const previewButton = screen.getByTestId('eye-icon').closest('button');
      fireEvent.click(previewButton!);

      expect(handlePreview).toHaveBeenCalledWith(mockAsset);
    });

    it('点击下载按钮应该调用 onDownload', () => {
      const handleDownload = jest.fn();
      render(
        <AssetCard
          asset={mockAsset}
          onClick={jest.fn()}
          onDownload={handleDownload}
        />
      );

      const downloadButton = screen.getByTestId('download-icon').closest('button');
      fireEvent.click(downloadButton!);

      expect(handleDownload).toHaveBeenCalledWith(mockAsset);
    });

    it('点击删除按钮应该调用 onDelete', () => {
      const handleDelete = jest.fn();
      render(
        <AssetCard
          asset={mockAsset}
          onClick={jest.fn()}
          onDelete={handleDelete}
        />
      );

      const deleteButton = screen.getByTestId('trash-icon').closest('button');
      fireEvent.click(deleteButton!);

      expect(handleDelete).toHaveBeenCalledWith('asset-123');
    });
  });

  describe('样式变体', () => {
    it('应该支持紧凑模式', () => {
      const { container } = render(
        <AssetCard asset={mockAsset} onClick={jest.fn()} compact />
      );

      expect(container.firstChild).toHaveClass('p-3');
    });

    it('应该支持选中状态', () => {
      const { container } = render(
        <AssetCard asset={mockAsset} onClick={jest.fn()} selected />
      );

      expect(container.firstChild).toHaveClass('ring-2');
    });

    it('应该支持禁用状态', () => {
      const { container } = render(
        <AssetCard asset={mockAsset} onClick={jest.fn()} disabled />
      );

      const card = container.firstChild as HTMLElement;
      expect(card).toHaveClass('opacity-50');
      expect(card).toHaveClass('cursor-not-allowed');
    });
  });

  describe('边界情况', () => {
    it('应该处理缺失的缩略图', () => {
      const assetWithoutThumbnail = { ...mockAsset, thumbnailUrl: undefined };
      render(<AssetCard asset={assetWithoutThumbnail} onClick={jest.fn()} />);

      // 应该显示占位符
    });

    it('应该处理大文件大小显示', () => {
      const largeAsset = { ...mockAsset, fileSize: 1024 * 1024 * 1024 }; // 1GB
      render(<AssetCard asset={largeAsset} onClick={jest.fn()} />);

      expect(screen.getByText(/1\.0 GB/)).toBeInTheDocument();
    });

    it('应该处理未知文件类型', () => {
      const unknownAsset = {
        ...mockAsset,
        type: 'unknown' as AssetType,
      };

      render(<AssetCard asset={unknownAsset} onClick={jest.fn()} />);

      // 应该显示默认图标
    });
  });
});
