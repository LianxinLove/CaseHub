/**
 * AssetGrid 组件单元测试
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { AssetGrid } from '../AssetGrid';
import type { Asset, AssetCategory } from '@/types';

// Mock lucide-react icons
vi.mock('lucide-react', () => ({
  Upload: ({ className }: { className?: string }) => <span data-testid="upload-icon" className={className} />,
}));

// Mock cn utility
vi.mock('@/utils', () => ({
  cn: (...classes: (string | boolean | undefined | null)[]) => {
    return classes.filter(Boolean).join(' ');
  },
}));

// Mock child components
vi.mock('../AssetCard', () => ({
  AssetCard: ({ asset, isSelected, onSelect, onView, onDelete }: any) => (
    <div data-testid={`asset-card-${asset.id}`} data-selected={isSelected}>
      <span data-testid="asset-name">{asset.name}</span>
      <span data-testid="asset-category">{asset.category}</span>
      <span data-testid="asset-format">{asset.format}</span>
      <button
        data-testid={`select-btn-${asset.id}`}
        onClick={onSelect}
        disabled={!onSelect}
      >
        Select
      </button>
      <button
        data-testid={`view-btn-${asset.id}`}
        onClick={onView}
        disabled={!onView}
      >
        View
      </button>
      <button
        data-testid={`delete-btn-${asset.id}`}
        onClick={onDelete}
        disabled={!onDelete}
      >
        Delete
      </button>
    </div>
  ),
}));

vi.mock('../common', () => ({
  EmptyState: ({ title, description, action }: any) => (
    <div data-testid="empty-state">
      <h3 data-testid="empty-title">{title}</h3>
      <p data-testid="empty-description">{description}</p>
      {action && <div data-testid="empty-action">{action}</div>}
    </div>
  ),
  Button: ({ children, onClick, size, ...props }: any) => (
    <button data-testid={`button-${size || 'md'}`} onClick={onClick} {...props}>
      {children}
    </button>
  ),
}));

describe('AssetGrid', () => {
  const createMockAsset = (overrides?: Partial<Asset>): Asset => ({
    id: 'asset-123',
    caseId: 'case-456',
    category: 'image' as AssetCategory,
    name: '心脏CT扫描',
    format: 'jpg',
    filePath: '/assets/heart-ct.jpg',
    fileSize: 2048000,
    thumbnailPath: '/assets/heart-ct-thumb.jpg',
    sortOrder: 0,
    status: 'active',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
    uploadedBy: 'user-1',
    ...overrides,
  });

  const mockAssets: Asset[] = [
    createMockAsset({ id: 'asset-1', name: 'CT扫描1.jpg', category: 'image' as AssetCategory }),
    createMockAsset({ id: 'asset-2', name: '3D模型.stl', category: 'model' as AssetCategory, format: 'stl' }),
    createMockAsset({ id: 'asset-3', name: '诊断报告.pdf', category: 'document' as AssetCategory, format: 'pdf' }),
  ];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('基础渲染', () => {
    it('应该渲染素材列表', () => {
      render(<AssetGrid assets={mockAssets} />);

      expect(screen.getByTestId('asset-card-asset-1')).toBeInTheDocument();
      expect(screen.getByTestId('asset-card-asset-2')).toBeInTheDocument();
      expect(screen.getByTestId('asset-card-asset-3')).toBeInTheDocument();
    });

    it('应该显示素材总数', () => {
      render(<AssetGrid assets={mockAssets} onUpload={vi.fn()} />);

      expect(screen.getByText(/共 3 个素材/)).toBeInTheDocument();
    });

    it('应该渲染每个素材的名称', () => {
      render(<AssetGrid assets={mockAssets} />);

      expect(screen.getByText('CT扫描1.jpg')).toBeInTheDocument();
      expect(screen.getByText('3D模型.stl')).toBeInTheDocument();
      expect(screen.getByText('诊断报告.pdf')).toBeInTheDocument();
    });
  });

  describe('Props 传递', () => {
    it('应该传递 selectedAssets 给 AssetCard', () => {
      const selectedAssets = new Set(['asset-1', 'asset-3']);

      render(<AssetGrid assets={mockAssets} selectedAssets={selectedAssets} />);

      expect(screen.getByTestId('asset-card-asset-1')).toHaveAttribute('data-selected', 'true');
      expect(screen.getByTestId('asset-card-asset-2')).toHaveAttribute('data-selected', 'false');
      expect(screen.getByTestId('asset-card-asset-3')).toHaveAttribute('data-selected', 'true');
    });

    it('应该传递 onAssetSelect 回调给 AssetCard', () => {
      const handleSelect = vi.fn();

      render(<AssetGrid assets={mockAssets} onAssetSelect={handleSelect} />);

      const selectBtn = screen.getByTestId('select-btn-asset-1');
      expect(selectBtn).not.toBeDisabled();

      fireEvent.click(selectBtn);
      expect(handleSelect).toHaveBeenCalledTimes(1);
    });

    it('应该传递 onAssetClick 回调给 AssetCard', () => {
      const handleClick = vi.fn();

      render(<AssetGrid assets={mockAssets} onAssetClick={handleClick} />);

      const viewBtn = screen.getByTestId('view-btn-asset-1');
      expect(viewBtn).not.toBeDisabled();
    });

    it('应该传递 onAssetDelete 回调给 AssetCard', () => {
      const handleDelete = vi.fn();

      render(<AssetGrid assets={mockAssets} onAssetDelete={handleDelete} />);

      const deleteBtn = screen.getByTestId('delete-btn-asset-1');
      expect(deleteBtn).not.toBeDisabled();
    });

    it('应该传递自定义 className', () => {
      const { container } = render(
        <AssetGrid assets={mockAssets} className="custom-class" />
      );

      expect(container.firstChild).toHaveClass('custom-class');
    });

    it('应该使用默认的 selectedAssets 为空 Set', () => {
      render(<AssetGrid assets={mockAssets} />);

      expect(screen.getByTestId('asset-card-asset-1')).toHaveAttribute('data-selected', 'false');
    });

    it('应该使用默认的 loading 为 false', () => {
      render(<AssetGrid assets={mockAssets} />);

      // 不应该显示加载状态
      expect(screen.queryByText('加载中...')).not.toBeInTheDocument();
    });
  });

  describe('用户交互', () => {
    it('点击 AssetCard 选择按钮应该调用 onAssetSelect', () => {
      const handleSelect = vi.fn();
      const asset = mockAssets[0];

      render(<AssetGrid assets={mockAssets} onAssetSelect={handleSelect} />);

      fireEvent.click(screen.getByTestId(`select-btn-${asset.id}`));
      expect(handleSelect).toHaveBeenCalledWith(asset);
    });

    it('点击 AssetCard 查看按钮应该调用 onAssetClick', () => {
      const handleClick = vi.fn();
      const asset = mockAssets[0];

      render(<AssetGrid assets={mockAssets} onAssetClick={handleClick} />);

      fireEvent.click(screen.getByTestId(`view-btn-${asset.id}`));
      expect(handleClick).toHaveBeenCalledWith(asset);
    });

    it('点击 AssetCard 删除按钮应该调用 onAssetDelete', () => {
      const handleDelete = vi.fn();
      const asset = mockAssets[0];

      render(<AssetGrid assets={mockAssets} onAssetDelete={handleDelete} />);

      fireEvent.click(screen.getByTestId(`delete-btn-${asset.id}`));
      expect(handleDelete).toHaveBeenCalledWith(asset);
    });

    it('点击上传按钮应该调用 onUpload', () => {
      const handleUpload = vi.fn();

      render(<AssetGrid assets={mockAssets} onUpload={handleUpload} />);

      const uploadButtons = screen.getAllByTestId('button-sm');
      uploadButtons.forEach(button => {
        fireEvent.click(button);
      });

      expect(handleUpload).toHaveBeenCalledTimes(2); // 操作栏和空状态各一个
    });

    it('没有提供 onAssetSelect 时选择按钮应该禁用', () => {
      render(<AssetGrid assets={mockAssets} />);

      const selectBtn = screen.getByTestId('select-btn-asset-1');
      expect(selectBtn).toBeDisabled();
    });

    it('没有提供 onAssetClick 时查看按钮应该禁用', () => {
      render(<AssetGrid assets={mockAssets} />);

      const viewBtn = screen.getByTestId('view-btn-asset-1');
      expect(viewBtn).toBeDisabled();
    });

    it('没有提供 onAssetDelete 时删除按钮应该禁用', () => {
      render(<AssetGrid assets={mockAssets} />);

      const deleteBtn = screen.getByTestId('delete-btn-asset-1');
      expect(deleteBtn).toBeDisabled();
    });
  });

  describe('加载状态', () => {
    it('loading=true 应该显示加载指示器', () => {
      render(<AssetGrid assets={mockAssets} loading={true} />);

      expect(screen.getByText('加载中...')).toBeInTheDocument();
    });

    it('loading=true 时不应该渲染素材列表', () => {
      render(<AssetGrid assets={mockAssets} loading={true} />);

      expect(screen.queryByTestId('asset-card-asset-1')).not.toBeInTheDocument();
    });

    it('loading=true 时不应该显示空状态', () => {
      render(<AssetGrid assets={[]} loading={true} />);

      expect(screen.queryByTestId('empty-state')).not.toBeInTheDocument();
    });
  });

  describe('空状态', () => {
    it('空数组应该显示空状态组件', () => {
      render(<AssetGrid assets={[]} />);

      expect(screen.getByTestId('empty-state')).toBeInTheDocument();
    });

    it('空状态应该显示正确标题', () => {
      render(<AssetGrid assets={[]} />);

      expect(screen.getByTestId('empty-title')).toHaveTextContent('暂无素材');
    });

    it('空状态应该显示正确描述', () => {
      render(<AssetGrid assets={[]} />);

      expect(screen.getByTestId('empty-description')).toHaveTextContent(
        '此病例还没有上传任何素材文件'
      );
    });

    it('空状态且提供 onUpload 时应该显示上传按钮', () => {
      const handleUpload = vi.fn();

      render(<AssetGrid assets={[]} onUpload={handleUpload} />);

      expect(screen.getByTestId('empty-action')).toBeInTheDocument();
      expect(screen.getByTestId('button-md')).toBeInTheDocument();
    });

    it('空状态但未提供 onUpload 时不应该显示上传按钮', () => {
      render(<AssetGrid assets={[]} />);

      expect(screen.queryByTestId('empty-action')).not.toBeInTheDocument();
    });

    it('点击空状态上传按钮应该调用 onUpload', () => {
      const handleUpload = vi.fn();

      render(<AssetGrid assets={[]} onUpload={handleUpload} />);

      const uploadButton = screen.getByTestId('button-md');
      fireEvent.click(uploadButton);

      expect(handleUpload).toHaveBeenCalledTimes(1);
    });
  });

  describe('操作栏', () => {
    it('有 onAssetSelect 或 onUpload 时应该显示操作栏', () => {
      render(<AssetGrid assets={mockAssets} onUpload={vi.fn()} />);

      expect(screen.getByText(/共 3 个素材/)).toBeInTheDocument();
    });

    it('两者都没有时不应该显示操作栏', () => {
      render(<AssetGrid assets={mockAssets} />);

      expect(screen.queryByText(/共 \d+ 个素材/)).not.toBeInTheDocument();
    });

    it('应该显示已选择素材数量', () => {
      const selectedAssets = new Set(['asset-1', 'asset-2']);

      render(
        <AssetGrid assets={mockAssets} selectedAssets={selectedAssets} onUpload={vi.fn()} />
      );

      expect(screen.getByText(/已选择 2 个/)).toBeInTheDocument();
    });

    it('没有选择素材时不显示选择数量', () => {
      render(<AssetGrid assets={mockAssets} onUpload={vi.fn()} />);

      expect(screen.queryByText(/已选择/)).not.toBeInTheDocument();
    });

    it('操作栏应该包含上传按钮', () => {
      render(<AssetGrid assets={mockAssets} onUpload={vi.fn()} />);

      const uploadButtons = screen.getAllByTestId('button-sm');
      expect(uploadButtons.length).toBeGreaterThan(0);
    });

    it('没有 onUpload 时不应该显示操作栏上传按钮', () => {
      render(<AssetGrid assets={mockAssets} onAssetSelect={vi.fn()} />);

      const uploadButtons = screen.queryAllByTestId('button-sm');
      expect(uploadButtons.length).toBe(0);
    });
  });

  describe('不同素材类别', () => {
    it('应该渲染 image 类别素材', () => {
      const imageAsset = createMockAsset({
        id: 'img-1',
        category: 'image' as AssetCategory,
        name: 'xray.jpg',
      });

      render(<AssetGrid assets={[imageAsset]} />);

      expect(screen.getByTestId('asset-card-img-1')).toBeInTheDocument();
      expect(screen.getByTestId('asset-category')).toHaveTextContent('image');
    });

    it('应该渲染 model 类别素材', () => {
      const modelAsset = createMockAsset({
        id: 'model-1',
        category: 'model' as AssetCategory,
        name: 'heart.stl',
        format: 'stl',
      });

      render(<AssetGrid assets={[modelAsset]} />);

      expect(screen.getByTestId('asset-card-model-1')).toBeInTheDocument();
      expect(screen.getByTestId('asset-category')).toHaveTextContent('model');
    });

    it('应该渲染 document 类别素材', () => {
      const documentAsset = createMockAsset({
        id: 'doc-1',
        category: 'document' as AssetCategory,
        name: 'report.pdf',
        format: 'pdf',
      });

      render(<AssetGrid assets={[documentAsset]} />);

      expect(screen.getByTestId('asset-card-doc-1')).toBeInTheDocument();
      expect(screen.getByTestId('asset-category')).toHaveTextContent('document');
    });

    it('应该渲染混合类别素材', () => {
      const mixedAssets: Asset[] = [
        createMockAsset({ id: 'img-1', category: 'image' as AssetCategory, name: 'scan.jpg' }),
        createMockAsset({ id: 'model-1', category: 'model' as AssetCategory, name: 'mesh.stl', format: 'stl' }),
        createMockAsset({ id: 'doc-1', category: 'document' as AssetCategory, name: 'notes.pdf', format: 'pdf' }),
      ];

      render(<AssetGrid assets={mixedAssets} />);

      expect(screen.getByTestId('asset-card-img-1')).toBeInTheDocument();
      expect(screen.getByTestId('asset-card-model-1')).toBeInTheDocument();
      expect(screen.getByTestId('asset-card-doc-1')).toBeInTheDocument();
    });
  });

  describe('网格布局', () => {
    it('应该使用 grid 布局类', () => {
      const { container } = render(<AssetGrid assets={mockAssets} />);

      const grid = container.querySelector('.grid');
      expect(grid).toBeInTheDocument();
    });

    it('应该为每个素材渲染一个卡片', () => {
      render(<AssetGrid assets={mockAssets} />);

      expect(screen.getAllByTestId(/^asset-card-/).length).toBe(mockAssets.length);
    });
  });

  describe('边界情况', () => {
    it('应该处理单个素材', () => {
      const singleAsset = [createMockAsset({ id: 'single-1', name: 'only.jpg' })];

      render(<AssetGrid assets={singleAsset} />);

      expect(screen.getByTestId('asset-card-single-1')).toBeInTheDocument();
      expect(screen.getByText(/共 1 个素材/)).toBeInTheDocument();
    });

    it('应该处理大量素材', () => {
      const manyAssets = Array.from({ length: 100 }, (_, i) =>
        createMockAsset({ id: `asset-${i}`, name: `file-${i}.jpg` })
      );

      render(<AssetGrid assets={manyAssets} onUpload={vi.fn()} />);

      expect(screen.getByText(/共 100 个素材/)).toBeInTheDocument();
      expect(screen.getAllByTestId(/^asset-card-/).length).toBe(100);
    });

    it('所有素材都选中时应正确计数', () => {
      const allSelected = new Set(mockAssets.map(a => a.id));

      render(<AssetGrid assets={mockAssets} selectedAssets={allSelected} onUpload={vi.fn()} />);

      expect(screen.getByText(/已选择 3 个/)).toBeInTheDocument();
    });

    it('选择状态变化时应正确更新显示', () => {
      const { rerender } = render(
        <AssetGrid assets={mockAssets} selectedAssets={new Set()} onUpload={vi.fn()} />
      );

      expect(screen.queryByText(/已选择/)).not.toBeInTheDocument();

      rerender(
        <AssetGrid
          assets={mockAssets}
          selectedAssets={new Set(['asset-1'])}
          onUpload={vi.fn()}
        />
      );

      expect(screen.getByText(/已选择 1 个/)).toBeInTheDocument();
    });
  });

  describe('错误处理', () => {
    it('应该处理空 assets 数组且 loading=false', () => {
      render(<AssetGrid assets={[]} loading={false} />);

      expect(screen.getByTestId('empty-state')).toBeInTheDocument();
    });

    it('应该处理 undefined 回调', () => {
      expect(() => {
        render(<AssetGrid assets={mockAssets} />);
      }).not.toThrow();
    });

    it('应该处理 null className', () => {
      expect(() => {
        render(<AssetGrid assets={mockAssets} className={null as unknown as string} />);
      }).not.toThrow();
    });
  });

  describe('可访问性', () => {
    it('上传按钮应该有正确的 data-testid', () => {
      render(<AssetGrid assets={mockAssets} onUpload={vi.fn()} />);

      const uploadButtons = screen.getAllByTestId('button-sm');
      expect(uploadButtons.length).toBeGreaterThan(0);
    });

    it('素材卡片应该有唯一的 test id', () => {
      render(<AssetGrid assets={mockAssets} />);

      mockAssets.forEach(asset => {
        expect(screen.getByTestId(`asset-card-${asset.id}`)).toBeInTheDocument();
      });
    });
  });

  describe('组件组合', () => {
    it('应该同时渲染操作栏和素材网格', () => {
      render(<AssetGrid assets={mockAssets} onUpload={vi.fn()} />);

      expect(screen.getByText(/共 3 个素材/)).toBeInTheDocument();
      expect(screen.getByTestId('asset-card-asset-1')).toBeInTheDocument();
    });

    it('应该正确传递所有回调给 AssetCard', () => {
      const handleClick = vi.fn();
      const handleSelect = vi.fn();
      const handleDelete = vi.fn();

      render(
        <AssetGrid
          assets={mockAssets}
          onAssetClick={handleClick}
          onAssetSelect={handleSelect}
          onAssetDelete={handleDelete}
        />
      );

      const asset = mockAssets[0];

      fireEvent.click(screen.getByTestId(`view-btn-${asset.id}`));
      expect(handleClick).toHaveBeenCalledWith(asset);

      fireEvent.click(screen.getByTestId(`select-btn-${asset.id}`));
      expect(handleSelect).toHaveBeenCalledWith(asset);

      fireEvent.click(screen.getByTestId(`delete-btn-${asset.id}`));
      expect(handleDelete).toHaveBeenCalledWith(asset);
    });
  });
});
