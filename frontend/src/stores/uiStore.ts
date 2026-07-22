/**
 * UI 状态管理
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

type ViewMode = 'list' | 'grid' | 'detail';
type Theme = 'light' | 'dark' | 'auto';

interface UIState {
  // 视图模式
  viewMode: ViewMode;

  // 主题
  theme: Theme;

  // 侧边栏
  sidebarOpen: boolean;

  // 模态框
  modalOpen: boolean;
  modalContent: string | null;
  modalData?: unknown;

  // 通知
  notifications: Array<{
    id: string;
    type: 'success' | 'error' | 'warning' | 'info';
    message: string;
    duration?: number;
  }>;

  // 操作
  setViewMode: (mode: ViewMode) => void;
  setTheme: (theme: Theme) => void;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  openModal: (content: string, data?: unknown) => void;
  closeModal: () => void;
  addNotification: (
    type: 'success' | 'error' | 'warning' | 'info',
    message: string,
    duration?: number
  ) => void;
  removeNotification: (id: string) => void;
  clearNotifications: () => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      // 初始状态
      viewMode: 'list',
      theme: 'light',
      sidebarOpen: true,
      modalOpen: false,
      modalContent: null,
      notifications: [],

      // 设置视图模式
      setViewMode: (mode) => set({ viewMode: mode }),

      // 设置主题
      setTheme: (theme) => set({ theme }),

      // 切换侧边栏
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),

      // 设置侧边栏状态
      setSidebarOpen: (open) => set({ sidebarOpen: open }),

      // 打开模态框
      openModal: (content, data) => set({ modalOpen: true, modalContent: content, modalData: data }),

      // 关闭模态框
      closeModal: () => set({ modalOpen: false, modalContent: null, modalData: undefined }),

      // 添加通知
      addNotification: (type, message, duration = 3000) => {
        const id = Date.now().toString();
        set((state) => ({
          notifications: [...state.notifications, { id, type, message, duration }],
        }));

        // 自动移除通知
        if (duration > 0) {
          setTimeout(() => {
            set((state) => ({
              notifications: state.notifications.filter((n) => n.id !== id),
            }));
          }, duration);
        }
      },

      // 移除通知
      removeNotification: (id) =>
        set((state) => ({
          notifications: state.notifications.filter((n) => n.id !== id),
        })),

      // 清除所有通知
      clearNotifications: () => set({ notifications: [] }),
    }),
    {
      name: 'medical-review-ui',
      storage: createJSONStorage(() => localStorage),
      // 只持久化部分状态
      partialize: (state) => ({
        theme: state.theme,
        sidebarOpen: state.sidebarOpen,
        viewMode: state.viewMode,
      }),
    }
  )
);
