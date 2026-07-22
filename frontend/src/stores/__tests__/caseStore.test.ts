import { renderHook, act } from '@testing-library/react';
import { useCaseStore } from '../caseStore';
import { CaseService } from '@/services/caseService';

// Mock the case service
jest.mock('@/services/caseService');
const mockedCaseService = CaseService as jest.Mocked<typeof CaseService>;

describe('caseStore', () => {
  beforeEach(() => {
    // Reset store state before each test
    const { result } = renderHook(() => useCaseStore());
    act(() => {
      result.current.reset();
    });
    jest.clearAllMocks();
  });

  describe('initial state', () => {
    it('should have empty cases array', () => {
      const { result } = renderHook(() => useCaseStore());
      expect(result.current.cases).toEqual([]);
    });

    it('should have loading as false', () => {
      const { result } = renderHook(() => useCaseStore());
      expect(result.current.loading).toBe(false);
    });

    it('should have error as null', () => {
      const { result } = renderHook(() => useCaseStore());
      expect(result.current.error).toBeNull();
    });

    it('should have empty filter', () => {
      const { result } = renderHook(() => useCaseStore());
      expect(result.current.filter).toEqual({
        search: '',
        status: undefined,
        priority: undefined,
        reviewType: undefined,
      });
    });

    it('should have pagination defaults', () => {
      const { result } = renderHook(() => useCaseStore());
      expect(result.current.pagination).toEqual({
        page: 1,
        limit: 20,
        total: 0,
      });
    });
  });

  describe('setLoading', () => {
    it('should set loading state', () => {
      const { result } = renderHook(() => useCaseStore());

      act(() => {
        result.current.setLoading(true);
      });

      expect(result.current.loading).toBe(true);
    });

    it('should unset loading state', () => {
      const { result } = renderHook(() => useCaseStore());

      act(() => {
        result.current.setLoading(true);
        result.current.setLoading(false);
      });

      expect(result.current.loading).toBe(false);
    });
  });

  describe('setError', () => {
    it('should set error message', () => {
      const { result } = renderHook(() => useCaseStore());
      const errorMessage = 'Failed to fetch cases';

      act(() => {
        result.current.setError(errorMessage);
      });

      expect(result.current.error).toBe(errorMessage);
    });

    it('should clear error', () => {
      const { result } = renderHook(() => useCaseStore());

      act(() => {
        result.current.setError('Some error');
        result.current.setError(null);
      });

      expect(result.current.error).toBeNull();
    });
  });

  describe('setCases', () => {
    it('should set cases array', () => {
      const { result } = renderHook(() => useCaseStore());
      const mockCases = [
        { id: '1', title: 'Case 1', status: 'draft' },
        { id: '2', title: 'Case 2', status: 'pending' },
      ];

      act(() => {
        result.current.setCases(mockCases as any);
      });

      expect(result.current.cases).toEqual(mockCases);
    });

    it('should replace existing cases', () => {
      const { result } = renderHook(() => useCaseStore());

      act(() => {
        result.current.setCases([{ id: '1', title: 'Old' }] as any);
        result.current.setCases([{ id: '2', title: 'New' }] as any);
      });

      expect(result.current.cases).toHaveLength(1);
      expect(result.current.cases[0].id).toBe('2');
    });
  });

  describe('setFilter', () => {
    it('should set filter values', () => {
      const { result } = renderHook(() => useCaseStore());

      act(() => {
        result.current.setFilter({
          search: 'test',
          status: 'pending',
          priority: 'high',
        });
      });

      expect(result.current.filter).toEqual({
        search: 'test',
        status: 'pending',
        priority: 'high',
        reviewType: undefined,
      });
    });

    it('should merge with existing filter', () => {
      const { result } = renderHook(() => useCaseStore());

      act(() => {
        result.current.setFilter({ search: 'first' });
        result.current.setFilter({ status: 'pending' });
      });

      expect(result.current.filter.search).toBe('first');
      expect(result.current.filter.status).toBe('pending');
    });

    it('should clear filter values when set to undefined', () => {
      const { result } = renderHook(() => useCaseStore());

      act(() => {
        result.current.setFilter({ search: 'test', status: 'pending' });
        result.current.setFilter({ search: undefined });
      });

      expect(result.current.filter.search).toBeUndefined();
      expect(result.current.filter.status).toBe('pending');
    });
  });

  describe('setPagination', () => {
    it('should set pagination values', () => {
      const { result } = renderHook(() => useCaseStore());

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
      const { result } = renderHook(() => useCaseStore());

      act(() => {
        result.current.setPagination({ page: 3, limit: 20, total: 50 });
        result.current.setPagination({ ...result.current.pagination, page: 5 });
      });

      expect(result.current.pagination.page).toBe(5);
      expect(result.current.pagination.limit).toBe(20);
    });
  });

  describe('reset', () => {
    it('should reset store to initial state', () => {
      const { result } = renderHook(() => useCaseStore());

      act(() => {
        result.current.setLoading(true);
        result.current.setError('error');
        result.current.setCases([{ id: '1' }] as any);
        result.current.setFilter({ search: 'test' });
        result.current.setPagination({ page: 5, limit: 10, total: 100 });
        result.current.reset();
      });

      expect(result.current.loading).toBe(false);
      expect(result.current.error).toBeNull();
      expect(result.current.cases).toEqual([]);
      expect(result.current.filter).toEqual({
        search: '',
        status: undefined,
        priority: undefined,
        reviewType: undefined,
      });
      expect(result.current.pagination).toEqual({
        page: 1,
        limit: 20,
        total: 0,
      });
    });
  });

  describe('fetchCases', () => {
    it('should fetch cases successfully', async () => {
      const mockCases = [
        { id: '1', title: 'Case 1' },
        { id: '2', title: 'Case 2' },
      ];
      mockedCaseService.fetchCases.mockResolvedValue({
        data: mockCases,
        total: 2,
        page: 1,
        limit: 20,
      });

      const { result } = renderHook(() => useCaseStore());

      await act(async () => {
        await result.current.fetchCases();
      });

      expect(result.current.loading).toBe(false);
      expect(result.current.cases).toEqual(mockCases);
      expect(result.current.error).toBeNull();
    });

    it('should set loading state during fetch', async () => {
      mockedCaseService.fetchCases.mockImplementation(
        () => new Promise((resolve) => {
          setTimeout(() => resolve({ data: [], total: 0, page: 1, limit: 20 }), 100);
        })
      );

      const { result } = renderHook(() => useCaseStore());

      act(() => {
        result.current.fetchCases();
      });

      expect(result.current.loading).toBe(true);
    });

    it('should handle fetch error', async () => {
      const error = new Error('Network error');
      mockedCaseService.fetchCases.mockRejectedValue(error);

      const { result } = renderHook(() => useCaseStore());

      await act(async () => {
        await result.current.fetchCases();
      });

      expect(result.current.loading).toBe(false);
      expect(result.current.error).toBe('Network error');
      expect(result.current.cases).toEqual([]);
    });
  });

  describe('createCase', () => {
    it('should create case successfully', async () => {
      const newCase = { id: '1', title: 'New Case' };
      mockedCaseService.createCase.mockResolvedValue(newCase as any);

      const { result } = renderHook(() => useCaseStore());

      await act(async () => {
        const created = await result.current.createCase({ title: 'New Case' } as any);
        expect(created).toEqual(newCase);
      });

      expect(mockedCaseService.createCase).toHaveBeenCalledWith({ title: 'New Case' });
    });

    it('should handle create error', async () => {
      const error = new Error('Create failed');
      mockedCaseService.createCase.mockRejectedValue(error);

      const { result } = renderHook(() => useCaseStore());

      await act(async () => {
        await expect(result.current.createCase({ title: 'Test' } as any)).rejects.toThrow('Create failed');
      });

      expect(result.current.error).toBeTruthy();
    });
  });

  describe('updateCase', () => {
    it('should update case successfully', async () => {
      const updatedCase = { id: '1', title: 'Updated Case' };
      mockedCaseService.updateCase.mockResolvedValue(updatedCase as any);

      const { result } = renderHook(() => useCaseStore());

      // Setup initial cases
      act(() => {
        result.current.setCases([{ id: '1', title: 'Original' }] as any);
      });

      await act(async () => {
        const updated = await result.current.updateCase('1', { title: 'Updated Case' });
        expect(updated).toEqual(updatedCase);
      });

      expect(mockedCaseService.updateCase).toHaveBeenCalledWith('1', { title: 'Updated Case' });
    });

    it('should handle update error', async () => {
      const error = new Error('Update failed');
      mockedCaseService.updateCase.mockRejectedValue(error);

      const { result } = renderHook(() => useCaseStore());

      await act(async () => {
        await expect(result.current.updateCase('1', { title: 'Test' } as any)).rejects.toThrow('Update failed');
      });

      expect(result.current.error).toBeTruthy();
    });
  });

  describe('deleteCase', () => {
    it('should delete case successfully', async () => {
      mockedCaseService.deleteCase.mockResolvedValue(undefined);

      const { result } = renderHook(() => useCaseStore());

      await act(async () => {
        await result.current.deleteCase('1');
      });

      expect(mockedCaseService.deleteCase).toHaveBeenCalledWith('1');
    });

    it('should handle delete error', async () => {
      const error = new Error('Delete failed');
      mockedCaseService.deleteCase.mockRejectedValue(error);

      const { result } = renderHook(() => useCaseStore());

      await act(async () => {
        await expect(result.current.deleteCase('1')).rejects.toThrow('Delete failed');
      });

      expect(result.current.error).toBeTruthy();
    });
  });

  describe('selectCase', () => {
    it('should select a case', () => {
      const { result } = renderHook(() => useCaseStore());

      act(() => {
        result.current.setCases([
          { id: '1', title: 'Case 1' },
          { id: '2', title: 'Case 2' },
        ] as any);
        result.current.selectCase('1');
      });

      expect(result.current.selectedCaseId).toBe('1');
    });

    it('should deselect when selecting same case', () => {
      const { result } = renderHook(() => useCaseStore());

      act(() => {
        result.current.setCases([{ id: '1', title: 'Case 1' }] as any);
        result.current.selectCase('1');
        result.current.selectCase('1');
      });

      expect(result.current.selectedCaseId).toBeNull();
    });

    it('should return selected case object', () => {
      const { result } = renderHook(() => useCaseStore());

      act(() => {
        result.current.setCases([
          { id: '1', title: 'Case 1' },
          { id: '2', title: 'Case 2' },
        ] as any);
        result.current.selectCase('1');
      });

      expect(result.current.selectedCase).toEqual({ id: '1', title: 'Case 1' });
    });

    it('should return undefined when no case selected', () => {
      const { result } = renderHook(() => useCaseStore());

      expect(result.current.selectedCase).toBeUndefined();
    });
  });
});
