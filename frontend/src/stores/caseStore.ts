/**
 * 病例状态管理
 */

import { create } from 'zustand';
import type { Case, CaseFilterDto, CaseCreateDto, CaseUpdateDto } from '@/types/case.types';
import { caseService } from '@/services';

interface CaseState {
  // 状态
  cases: Case[];
  currentCase: Case | null;
  loading: boolean;
  error: string | null;

  // 操作
  fetchCases: (filter?: CaseFilterDto) => Promise<void>;
  fetchCaseById: (id: string) => Promise<void>;
  createCase: (data: CaseCreateDto) => Promise<void>;
  updateCase: (id: string, data: CaseUpdateDto) => Promise<void>;
  deleteCase: (id: string) => Promise<void>;
  setCurrentCase: (caseData: Case | null) => void;
  clearError: () => void;
}

export const useCaseStore = create<CaseState>((set) => ({
  // 初始状态
  cases: [],
  currentCase: null,
  loading: false,
  error: null,

  // 获取病例列表
  fetchCases: async (filter?: CaseFilterDto) => {
    set({ loading: true, error: null });
    try {
      const response = await caseService.getCases(filter);
      // 后端直接返回 { items, total, page, limit, totalPages }
      set({ cases: response.items, loading: false });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : '获取病例列表失败';
      set({ error: errorMessage, loading: false });
    }
  },

  // 获取病例详情
  fetchCaseById: async (id: string) => {
    set({ loading: true, error: null });
    try {
      const caseData = await caseService.getCaseById(id);
      set({ currentCase: caseData, loading: false });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : '获取病例详情失败';
      set({ error: errorMessage, loading: false });
    }
  },

  // 创建病例
  createCase: async (data: CaseCreateDto) => {
    set({ loading: true, error: null });
    try {
      const newCase = await caseService.createCase(data);
      set((state) => ({
        cases: [newCase, ...state.cases],
        loading: false,
      }));
      return newCase;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : '创建病例失败';
      set({ error: errorMessage, loading: false });
      throw error;
    }
  },

  // 更新病例
  updateCase: async (id: string, data: CaseUpdateDto) => {
    set({ loading: true, error: null });
    try {
      const updatedCase = await caseService.updateCase(id, data);
      set((state) => ({
        cases: state.cases.map((c) => (c.id === id ? updatedCase : c)),
        currentCase: state.currentCase?.id === id ? updatedCase : state.currentCase,
        loading: false,
      }));
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : '更新病例失败';
      set({ error: errorMessage, loading: false });
      throw error;
    }
  },

  // 删除病例
  deleteCase: async (id: string) => {
    set({ loading: true, error: null });
    try {
      await caseService.deleteCase(id);
      set((state) => ({
        cases: state.cases.filter((c) => c.id !== id),
        currentCase: state.currentCase?.id === id ? null : state.currentCase,
        loading: false,
      }));
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : '删除病例失败';
      set({ error: errorMessage, loading: false });
      throw error;
    }
  },

  // 设置当前病例
  setCurrentCase: (caseData: Case | null) => {
    set({ currentCase: caseData });
  },

  // 清除错误
  clearError: () => {
    set({ error: null });
  },
}));
