import { renderHook, act } from '@testing-library/react';
import { useAssetStore } from '../assetStore';
import { AssetService } from '@/services/assetService';

// Mock the asset service
jest.mock('@/services/assetService');
const mockedAssetService = AssetService as jest.Mocked<typeof AssetService>;

describe('assetStore', () => {
  beforeEach(() => {
    // Reset store state before each test
    const { result } = renderHook(() => useAssetStore());
    act(() => {
      result.current.reset();
    });
    jest.clearAllMocks();
  });

  describe('initial state', () => {
    it('should have empty assets array', () => {
      const { result } = renderHook(() => useAssetStore());
      expect(result.current.assets).toEqual([]);
    });

    it('should have loading as false', () => {
      const { result } = renderHook(() => useAssetStore());
      expect(result.current.loading).toBe(false);
    });

    it('should have error as null', () => {
      const { result } = renderHook(() => useAssetStore());
      expect(result.current.error).toBeNull();
    });

    it('should have empty selectedAssets set', () => {
      const { result } = renderHook(() => useAssetStore());
      expect(result.current.selectedAssets).toEqual(new Set());
    });

    it('should have empty filter', () => {
      const { result } = renderHook(() => useAssetStore());
      expect(result.current.filter).toEqual({
        caseId: undefined,
        category: undefined,
        search: '',
      });
    });

    it('should have pagination defaults', () => {
      const { result } = renderHook(() => useAssetStore());
      expect(result.current.pagination).toEqual({
        page: 1,
        limit: 20,
        total: 0,
      });
    });
  });

  describe('setLoading', () => {
    it('should set loading state', () => {
      const { result } = renderHook(() => useAssetStore());

      act(() => {
        result.current.setLoading(true);
      });

      expect(result.current.loading).toBe(true);
    });

    it('should unset loading state', () => {
      const { result } = renderHook(() => useAssetStore());

      act(() => {
        result.current.setLoading(true);
        result.current.setLoading(false);
      });

      expect(result.current.loading).toBe(false);
    });
  });

  describe('setError', () => {
    it('should set error message', () => {
      const { result } = renderHook(() => useAssetStore());
      const errorMessage = 'Failed to fetch assets';

      act(() => {
        result.current.setError(errorMessage);
      });

      expect(result.current.error).toBe(errorMessage);
    });

    it('should clear error', () => {
      const { result } = renderHook(() => useAssetStore());

      act(() => {
        result.current.setError('Some error');
        result.current.setError(null);
      });

      expect(result.current.error).toBeNull();
    });
  });

  describe('setAssets', () => {
    it('should set assets array', () => {
      const { result } = renderHook(() => useAssetStore());
      const mockAssets = [
        { id: '1', name: 'Asset 1', category: 'image' },
        { id: '2', name: 'Asset 2', category: 'model' },
      ];

      act(() => {
        result.current.setAssets(mockAssets as any);
      });

      expect(result.current.assets).toEqual(mockAssets);
    });

    it('should replace existing assets', () => {
      const { result } = renderHook(() => useAssetStore());

      act(() => {
        result.current.setAssets([{ id: '1', name: 'Old' }] as any);
        result.current.setAssets([{ id: '2', name: 'New' }] as any);
      });

      expect(result.current.assets).toHaveLength(1);
      expect(result.current.assets[0].id).toBe('2');
    });
  });

  describe('setFilter', () => {
    it('should set filter values', () => {
      const { result } = renderHook(() => useAssetStore());

      act(() => {
        result.current.setFilter({
          caseId: 'case-1',
          category: 'model',
          search: 'heart',
        });
      });

      expect(result.current.filter).toEqual({
        caseId: 'case-1',
        category: 'model',
        search: 'heart',
      });
    });

    it('should merge with existing filter', () => {
      const { result } = renderHook(() => useAssetStore());

      act(() => {
        result.current.setFilter({ search: 'first' });
        result.current.setFilter({ category: 'image' });
      });

      expect(result.current.filter.search).toBe('first');
      expect(result.current.filter.category).toBe('image');
    });

    it('should clear filter values when set to undefined', () => {
      const { result } = renderHook(() => useAssetStore());

      act(() => {
        result.current.setFilter({ search: 'test', category: 'model' });
        result.current.setFilter({ search: undefined });
      });

      expect(result.current.filter.search).toBeUndefined();
      expect(result.current.filter.category).toBe('model');
    });
  });

  describe('setPagination', () => {
    it('should set pagination values', () => {
      const { result } = renderHook(() => useAssetStore());

      act(() => {
        result.current.setPagination({ page: 2, limit: 50, total: 100 });
      });

      expect(result.current.pagination).toEqual({
        page: 2,
        limit: 50,
        total: 100,
      });
    });

    it('should update page independently', () => {
      const { result } = renderHook(() => useAssetStore());

      act(() => {
        result.current.setPagination({ page: 3, limit: 20, total: 50 });
        result.current.setPagination({ ...result.current.pagination, page: 5 });
      });

      expect(result.current.pagination.page).toBe(5);
      expect(result.current.pagination.limit).toBe(20);
    });
  });

  describe('toggleAssetSelection', () => {
    it('should add asset to selection', () => {
      const { result } = renderHook(() => useAssetStore());

      act(() => {
        result.current.toggleAssetSelection('asset-1');
      });

      expect(result.current.selectedAssets.has('asset-1')).toBe(true);
    });

    it('should remove asset from selection when already selected', () => {
      const { result } = renderHook(() => useAssetStore());

      act(() => {
        result.current.toggleAssetSelection('asset-1');
        result.current.toggleAssetSelection('asset-1');
      });

      expect(result.current.selectedAssets.has('asset-1')).toBe(false);
    });

    it('should handle multiple selections', () => {
      const { result } = renderHook(() => useAssetStore());

      act(() => {
        result.current.toggleAssetSelection('asset-1');
        result.current.toggleAssetSelection('asset-2');
        result.current.toggleAssetSelection('asset-3');
      });

      expect(result.current.selectedAssets.size).toBe(3);
      expect(result.current.selectedAssets.has('asset-1')).toBe(true);
      expect(result.current.selectedAssets.has('asset-2')).toBe(true);
      expect(result.current.selectedAssets.has('asset-3')).toBe(true);
    });
  });

  describe('clearSelection', () => {
    it('should clear all selected assets', () => {
      const { result } = renderHook(() => useAssetStore());

      act(() => {
        result.current.toggleAssetSelection('asset-1');
        result.current.toggleAssetSelection('asset-2');
        result.current.clearSelection();
      });

      expect(result.current.selectedAssets.size).toBe(0);
    });

    it('should handle clearing empty selection', () => {
      const { result } = renderHook(() => useAssetStore());

      act(() => {
        result.current.clearSelection();
      });

      expect(result.current.selectedAssets.size).toBe(0);
    });
  });

  describe('selectAll', () => {
    it('should select all assets', () => {
      const { result } = renderHook(() => useAssetStore());

      act(() => {
        result.current.setAssets([
          { id: 'asset-1' },
          { id: 'asset-2' },
          { id: 'asset-3' },
        ] as any);
        result.current.selectAll();
      });

      expect(result.current.selectedAssets.size).toBe(3);
      expect(result.current.selectedAssets.has('asset-1')).toBe(true);
      expect(result.current.selectedAssets.has('asset-2')).toBe(true);
      expect(result.current.selectedAssets.has('asset-3')).toBe(true);
    });

    it('should handle empty assets array', () => {
      const { result } = renderHook(() => useAssetStore());

      act(() => {
        result.current.selectAll();
      });

      expect(result.current.selectedAssets.size).toBe(0);
    });
  });

  describe('isAssetSelected', () => {
    it('should return true when asset is selected', () => {
      const { result } = renderHook(() => useAssetStore());

      act(() => {
        result.current.toggleAssetSelection('asset-1');
      });

      expect(result.current.isAssetSelected('asset-1')).toBe(true);
    });

    it('should return false when asset is not selected', () => {
      const { result } = renderHook(() => useAssetStore());

      expect(result.current.isAssetSelected('asset-1')).toBe(false);
    });
  });

  describe('selectedAssetsCount', () => {
    it('should return count of selected assets', () => {
      const { result } = renderHook(() => useAssetStore());

      act(() => {
        result.current.toggleAssetSelection('asset-1');
        result.current.toggleAssetSelection('asset-2');
        result.current.toggleAssetSelection('asset-3');
      });

      expect(result.current.selectedAssetsCount).toBe(3);
    });

    it('should return 0 when no assets selected', () => {
      const { result } = renderHook(() => useAssetStore());

      expect(result.current.selectedAssetsCount).toBe(0);
    });
  });

  describe('isAllSelected', () => {
    it('should return true when all assets are selected', () => {
      const { result } = renderHook(() => useAssetStore());

      act(() => {
        result.current.setAssets([
          { id: 'asset-1' },
          { id: 'asset-2' },
        ] as any);
        result.current.selectAll();
      });

      expect(result.current.isAllSelected).toBe(true);
    });

    it('should return false when not all assets are selected', () => {
      const { result } = renderHook(() => useAssetStore());

      act(() => {
        result.current.setAssets([
          { id: 'asset-1' },
          { id: 'asset-2' },
        ] as any);
        result.current.toggleAssetSelection('asset-1');
      });

      expect(result.current.isAllSelected).toBe(false);
    });

    it('should return true when no assets exist', () => {
      const { result } = renderHook(() => useAssetStore());

      expect(result.current.isAllSelected).toBe(true);
    });
  });

  describe('isSomeSelected', () => {
    it('should return true when some but not all assets are selected', () => {
      const { result } = renderHook(() => useAssetStore());

      act(() => {
        result.current.setAssets([
          { id: 'asset-1' },
          { id: 'asset-2' },
        ] as any);
        result.current.toggleAssetSelection('asset-1');
      });

      expect(result.current.isSomeSelected).toBe(true);
    });

    it('should return false when no assets are selected', () => {
      const { result } = renderHook(() => useAssetStore());

      act(() => {
        result.current.setAssets([{ id: 'asset-1' }] as any);
      });

      expect(result.current.isSomeSelected).toBe(false);
    });

    it('should return false when all assets are selected', () => {
      const { result } = renderHook(() => useAssetStore());

      act(() => {
        result.current.setAssets([{ id: 'asset-1' }] as any);
        result.current.selectAll();
      });

      expect(result.current.isSomeSelected).toBe(false);
    });
  });

  describe('reset', () => {
    it('should reset store to initial state', () => {
      const { result } = renderHook(() => useAssetStore());

      act(() => {
        result.current.setLoading(true);
        result.current.setError('error');
        result.current.setAssets([{ id: '1' }] as any);
        result.current.setFilter({ search: 'test' });
        result.current.setPagination({ page: 5, limit: 10, total: 100 });
        result.current.toggleAssetSelection('asset-1');
        result.current.reset();
      });

      expect(result.current.loading).toBe(false);
      expect(result.current.error).toBeNull();
      expect(result.current.assets).toEqual([]);
      expect(result.current.filter).toEqual({
        caseId: undefined,
        category: undefined,
        search: '',
      });
      expect(result.current.pagination).toEqual({
        page: 1,
        limit: 20,
        total: 0,
      });
      expect(result.current.selectedAssets.size).toBe(0);
    });
  });

  describe('fetchAssets', () => {
    it('should fetch assets successfully', async () => {
      const mockAssets = [
        { id: '1', name: 'Asset 1' },
        { id: '2', name: 'Asset 2' },
      ];
      mockedAssetService.fetchAssets.mockResolvedValue({
        data: mockAssets,
        total: 2,
        page: 1,
        limit: 20,
      });

      const { result } = renderHook(() => useAssetStore());

      await act(async () => {
        await result.current.fetchAssets();
      });

      expect(result.current.loading).toBe(false);
      expect(result.current.assets).toEqual(mockAssets);
      expect(result.current.error).toBeNull();
    });

    it('should set loading state during fetch', async () => {
      mockedAssetService.fetchAssets.mockImplementation(
        () => new Promise((resolve) => {
          setTimeout(() => resolve({ data: [], total: 0, page: 1, limit: 20 }), 100);
        })
      );

      const { result } = renderHook(() => useAssetStore());

      act(() => {
        result.current.fetchAssets();
      });

      expect(result.current.loading).toBe(true);
    });

    it('should handle fetch error', async () => {
      const error = new Error('Network error');
      mockedAssetService.fetchAssets.mockRejectedValue(error);

      const { result } = renderHook(() => useAssetStore());

      await act(async () => {
        await result.current.fetchAssets();
      });

      expect(result.current.loading).toBe(false);
      expect(result.current.error).toBe('Network error');
      expect(result.current.assets).toEqual([]);
    });

    it('should fetch assets by case ID', async () => {
      const mockAssets = [{ id: '1', name: 'Asset 1', caseId: 'case-1' }];
      mockedAssetService.fetchAssetsByCase.mockResolvedValue(mockAssets as any);

      const { result } = renderHook(() => useAssetStore());

      await act(async () => {
        await result.current.fetchAssetsByCase('case-1');
      });

      expect(result.current.assets).toEqual(mockAssets);
      expect(result.current.filter.caseId).toBe('case-1');
    });
  });

  describe('createAsset', () => {
    it('should create asset successfully', async () => {
      const newAsset = { id: '1', name: 'New Asset' };
      mockedAssetService.createAsset.mockResolvedValue(newAsset as any);

      const { result } = renderHook(() => useAssetStore());

      await act(async () => {
        const created = await result.current.createAsset({ name: 'New Asset' } as any);
        expect(created).toEqual(newAsset);
      });

      expect(mockedAssetService.createAsset).toHaveBeenCalledWith({ name: 'New Asset' });
    });

    it('should handle create error', async () => {
      const error = new Error('Create failed');
      mockedAssetService.createAsset.mockRejectedValue(error);

      const { result } = renderHook(() => useAssetStore());

      await act(async () => {
        await expect(result.current.createAsset({ name: 'Test' } as any)).rejects.toThrow('Create failed');
      });

      expect(result.current.error).toBeTruthy();
    });
  });

  describe('updateAsset', () => {
    it('should update asset successfully', async () => {
      const updatedAsset = { id: '1', name: 'Updated Asset' };
      mockedAssetService.updateAsset.mockResolvedValue(updatedAsset as any);

      const { result } = renderHook(() => useAssetStore());

      await act(async () => {
        const updated = await result.current.updateAsset('1', { name: 'Updated Asset' });
        expect(updated).toEqual(updatedAsset);
      });

      expect(mockedAssetService.updateAsset).toHaveBeenCalledWith('1', { name: 'Updated Asset' });
    });

    it('should handle update error', async () => {
      const error = new Error('Update failed');
      mockedAssetService.updateAsset.mockRejectedValue(error);

      const { result } = renderHook(() => useAssetStore());

      await act(async () => {
        await expect(result.current.updateAsset('1', { name: 'Test' } as any)).rejects.toThrow('Update failed');
      });

      expect(result.current.error).toBeTruthy();
    });
  });

  describe('deleteAsset', () => {
    it('should delete asset successfully', async () => {
      mockedAssetService.deleteAsset.mockResolvedValue(undefined);

      const { result } = renderHook(() => useAssetStore());

      await act(async () => {
        await result.current.deleteAsset('1');
      });

      expect(mockedAssetService.deleteAsset).toHaveBeenCalledWith('1');
    });

    it('should handle delete error', async () => {
      const error = new Error('Delete failed');
      mockedAssetService.deleteAsset.mockRejectedValue(error);

      const { result } = renderHook(() => useAssetStore());

      await act(async () => {
        await expect(result.current.deleteAsset('1')).rejects.toThrow('Delete failed');
      });

      expect(result.current.error).toBeTruthy();
    });

    it('should delete multiple assets', async () => {
      mockedAssetService.deleteBatch.mockResolvedValue(undefined);

      const { result } = renderHook(() => useAssetStore());

      await act(async () => {
        await result.current.deleteBatch(['asset-1', 'asset-2', 'asset-3']);
      });

      expect(mockedAssetService.deleteBatch).toHaveBeenCalledWith(['asset-1', 'asset-2', 'asset-3']);
    });
  });
});
