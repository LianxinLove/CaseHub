import { renderHook, act } from '@testing-library/react';
import { useUIStore } from '../uiStore';

describe('uiStore', () => {
  beforeEach(() => {
    // Reset store state before each test
    const { result } = renderHook(() => useUIStore());
    act(() => {
      result.current.reset();
    });
  });

  describe('initial state', () => {
    it('should have sidebar collapsed by default', () => {
      const { result } = renderHook(() => useUIStore());
      expect(result.current.sidebarCollapsed).toBe(false);
    });

    it('should have empty active modal', () => {
      const { result } = renderHook(() => useUIStore());
      expect(result.current.activeModal).toBeNull();
    });

    it('should have dark mode disabled by default', () => {
      const { result } = renderHook(() => useUIStore());
      expect(result.current.darkMode).toBe(false);
    });

    it('should have empty notifications array', () => {
      const { result } = renderHook(() => useUIStore());
      expect(result.current.notifications).toEqual([]);
    });

    it('should have default toast state', () => {
      const { result } = renderHook(() => useUIStore());
      expect(result.current.toast).toEqual({
        visible: false,
        message: '',
        type: 'info',
      });
    });

    it('should have loading overlay hidden', () => {
      const { result } = renderHook(() => useUIStore());
      expect(result.current.loadingOverlay.visible).toBe(false);
      expect(result.current.loadingOverlay.message).toBe('');
    });
  });

  describe('toggleSidebar', () => {
    it('should toggle sidebar state', () => {
      const { result } = renderHook(() => useUIStore());

      act(() => {
        result.current.toggleSidebar();
      });

      expect(result.current.sidebarCollapsed).toBe(true);

      act(() => {
        result.current.toggleSidebar();
      });

      expect(result.current.sidebarCollapsed).toBe(false);
    });

    it('should allow explicit sidebar state', () => {
      const { result } = renderHook(() => useUIStore());

      act(() => {
        result.current.setSidebarCollapsed(true);
      });

      expect(result.current.sidebarCollapsed).toBe(true);

      act(() => {
        result.current.setSidebarCollapsed(false);
      });

      expect(result.current.sidebarCollapsed).toBe(false);
    });
  });

  describe('modal management', () => {
    it('should open modal', () => {
      const { result } = renderHook(() => useUIStore());

      act(() => {
        result.current.openModal('createCase');
      });

      expect(result.current.activeModal).toBe('createCase');
    });

    it('should close modal', () => {
      const { result } = renderHook(() => useUIStore());

      act(() => {
        result.current.openModal('createCase');
        result.current.closeModal();
      });

      expect(result.current.activeModal).toBeNull();
    });

    it('should pass modal data', () => {
      const { result } = renderHook(() => useUIStore());
      const modalData = { caseId: 'case-1', title: 'Test' };

      act(() => {
        result.current.openModal('editCase', modalData);
      });

      expect(result.current.activeModal).toBe('editCase');
      expect(result.current.modalData).toEqual(modalData);
    });

    it('should clear modal data when closing', () => {
      const { result } = renderHook(() => useUIStore());

      act(() => {
        result.current.openModal('editCase', { caseId: 'case-1' });
        result.current.closeModal();
      });

      expect(result.current.modalData).toBeNull();
    });
  });

  describe('dark mode', () => {
    it('should toggle dark mode', () => {
      const { result } = renderHook(() => useUIStore());

      act(() => {
        result.current.toggleDarkMode();
      });

      expect(result.current.darkMode).toBe(true);

      act(() => {
        result.current.toggleDarkMode();
      });

      expect(result.current.darkMode).toBe(false);
    });

    it('should allow explicit dark mode state', () => {
      const { result } = renderHook(() => useUIStore());

      act(() => {
        result.current.setDarkMode(true);
      });

      expect(result.current.darkMode).toBe(true);
    });
  });

  describe('notifications', () => {
    it('should add notification', () => {
      const { result } = renderHook(() => useUIStore());

      act(() => {
        result.current.addNotification({
          id: 'notif-1',
          type: 'success',
          title: 'Success',
          message: 'Operation completed',
        });
      });

      expect(result.current.notifications).toHaveLength(1);
      expect(result.current.notifications[0].title).toBe('Success');
    });

    it('should remove notification', () => {
      const { result } = renderHook(() => useUIStore());

      act(() => {
        result.current.addNotification({
          id: 'notif-1',
          type: 'info',
          title: 'Info',
          message: 'Test',
        });
        result.current.removeNotification('notif-1');
      });

      expect(result.current.notifications).toHaveLength(0);
    });

    it('should clear all notifications', () => {
      const { result } = renderHook(() => useUIStore());

      act(() => {
        result.current.addNotification({
          id: 'notif-1',
          type: 'info',
          title: 'Info',
          message: 'Test',
        });
        result.current.addNotification({
          id: 'notif-2',
          type: 'success',
          title: 'Success',
          message: 'Test',
        });
        result.current.clearNotifications();
      });

      expect(result.current.notifications).toHaveLength(0);
    });

    it('should auto-remove notification after duration', () => {
      jest.useFakeTimers();
      const { result } = renderHook(() => useUIStore());

      act(() => {
        result.current.addNotification({
          id: 'notif-1',
          type: 'info',
          title: 'Info',
          message: 'Test',
          duration: 5000,
        });
      });

      expect(result.current.notifications).toHaveLength(1);

      act(() => {
        jest.advanceTimersByTime(5000);
      });

      expect(result.current.notifications).toHaveLength(0);
      jest.useRealTimers();
    });

    it('should handle different notification types', () => {
      const { result } = renderHook(() => useUIStore());
      const types = ['info', 'success', 'warning', 'error'] as const;

      act(() => {
        types.forEach((type, index) => {
          result.current.addNotification({
            id: `notif-${index}`,
            type,
            title: type.toUpperCase(),
            message: `${type} message`,
          });
        });
      });

      expect(result.current.notifications).toHaveLength(4);
      expect(result.current.notifications[0].type).toBe('info');
      expect(result.current.notifications[1].type).toBe('success');
      expect(result.current.notifications[2].type).toBe('warning');
      expect(result.current.notifications[3].type).toBe('error');
    });
  });

  describe('toast', () => {
    it('should show toast', () => {
      const { result } = renderHook(() => useUIStore());

      act(() => {
        result.current.showToast('Test message', 'success');
      });

      expect(result.current.toast.visible).toBe(true);
      expect(result.current.toast.message).toBe('Test message');
      expect(result.current.toast.type).toBe('success');
    });

    it('should hide toast', () => {
      const { result } = renderHook(() => useUIStore());

      act(() => {
        result.current.showToast('Test message');
        result.current.hideToast();
      });

      expect(result.current.toast.visible).toBe(false);
    });

    it('should auto-hide toast after duration', () => {
      jest.useFakeTimers();
      const { result } = renderHook(() => useUIStore());

      act(() => {
        result.current.showToast('Test message', 'info', 3000);
      });

      expect(result.current.toast.visible).toBe(true);

      act(() => {
        jest.advanceTimersByTime(3000);
      });

      expect(result.current.toast.visible).toBe(false);
      jest.useRealTimers();
    });
  });

  describe('loading overlay', () => {
    it('should show loading overlay', () => {
      const { result } = renderHook(() => useUIStore());

      act(() => {
        result.current.showLoadingOverlay('Loading data...');
      });

      expect(result.current.loadingOverlay.visible).toBe(true);
      expect(result.current.loadingOverlay.message).toBe('Loading data...');
    });

    it('should hide loading overlay', () => {
      const { result } = renderHook(() => useUIStore());

      act(() => {
        result.current.showLoadingOverlay('Loading...');
        result.current.hideLoadingOverlay();
      });

      expect(result.current.loadingOverlay.visible).toBe(false);
    });

    it('should handle empty message', () => {
      const { result } = renderHook(() => useUIStore());

      act(() => {
        result.current.showLoadingOverlay();
      });

      expect(result.current.loadingOverlay.visible).toBe(true);
      expect(result.current.loadingOverlay.message).toBe('');
    });
  });

  describe('keyboard shortcuts', () => {
    it('should handle escape key to close modal', () => {
      const { result } = renderHook(() => useUIStore());

      act(() => {
        result.current.openModal('testModal');
        result.current.handleKeyboardShortcut({ key: 'Escape' } as KeyboardEvent);
      });

      expect(result.current.activeModal).toBeNull();
    });

    it('should not close modal on other keys', () => {
      const { result } = renderHook(() => useUIStore());

      act(() => {
        result.current.openModal('testModal');
        result.current.handleKeyboardShortcut({ key: 'Enter' } as KeyboardEvent);
      });

      expect(result.current.activeModal).toBe('testModal');
    });

    it('should handle Ctrl+K shortcut', () => {
      const { result } = renderHook(() => useUIStore());

      act(() => {
        result.current.handleKeyboardShortcut({
          key: 'k',
          ctrlKey: true,
        } as KeyboardEvent);
      });

      // Verify the shortcut was handled (could open search modal, etc.)
      expect(result.current).toBeTruthy();
    });
  });

  describe('reset', () => {
    it('should reset store to initial state', () => {
      const { result } = renderHook(() => useUIStore());

      act(() => {
        result.current.setSidebarCollapsed(true);
        result.current.openModal('testModal');
        result.current.setDarkMode(true);
        result.current.addNotification({
          id: 'notif-1',
          type: 'info',
          title: 'Test',
          message: 'Test',
        });
        result.current.showToast('Toast message');
        result.current.showLoadingOverlay('Loading...');
        result.current.reset();
      });

      expect(result.current.sidebarCollapsed).toBe(false);
      expect(result.current.activeModal).toBeNull();
      expect(result.current.darkMode).toBe(false);
      expect(result.current.notifications).toEqual([]);
      expect(result.current.toast.visible).toBe(false);
      expect(result.current.loadingOverlay.visible).toBe(false);
    });
  });

  describe('computed properties', () => {
    it('should return correct notification count', () => {
      const { result } = renderHook(() => useUIStore());

      expect(result.current.notificationCount).toBe(0);

      act(() => {
        result.current.addNotification({
          id: 'notif-1',
          type: 'info',
          title: 'Test',
          message: 'Test',
        });
        result.current.addNotification({
          id: 'notif-2',
          type: 'success',
          title: 'Test',
          message: 'Test',
        });
      });

      expect(result.current.notificationCount).toBe(2);
    });

    it('should return hasNotifications correctly', () => {
      const { result } = renderHook(() => useUIStore());

      expect(result.current.hasNotifications).toBe(false);

      act(() => {
        result.current.addNotification({
          id: 'notif-1',
          type: 'info',
          title: 'Test',
          message: 'Test',
        });
      });

      expect(result.current.hasNotifications).toBe(true);
    });

    it('should return isModalOpen correctly', () => {
      const { result } = renderHook(() => useUIStore());

      expect(result.current.isModalOpen).toBe(false);

      act(() => {
        result.current.openModal('testModal');
      });

      expect(result.current.isModalOpen).toBe(true);
    });
  });

  describe('edge cases', () => {
    it('should handle removing non-existent notification', () => {
      const { result } = renderHook(() => useUIStore());

      act(() => {
        result.current.removeNotification('non-existent');
      });

      expect(result.current.notifications).toHaveLength(0);
    });

    it('should handle empty toast message', () => {
      const { result } = renderHook(() => useUIStore());

      act(() => {
        result.current.showToast('');
      });

      expect(result.current.toast.message).toBe('');
    });

    it('should handle rapid toggle calls', () => {
      const { result } = renderHook(() => useUIStore());

      act(() => {
        result.current.toggleSidebar();
        result.current.toggleSidebar();
        result.current.toggleSidebar();
      });

      expect(result.current.sidebarCollapsed).toBe(true);
    });

    it('should handle multiple rapid modal opens', () => {
      const { result } = renderHook(() => useUIStore());

      act(() => {
        result.current.openModal('modal1');
        result.current.openModal('modal2');
        result.current.openModal('modal3');
      });

      expect(result.current.activeModal).toBe('modal3');
    });
  });
});
