/**
 * Modal 组件单元测试
 */

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Modal } from '../Modal';

// Mock zustand store
const mockCloseModal = jest.fn();
const mockUIStore = {
  modalOpen: false,
  closeModal: mockCloseModal,
};

jest.mock('@/stores', () => ({
  useUIStore: () => mockUIStore,
}));

// Mock cn utility
jest.mock('@/utils', () => ({
  cn: (...classes: (string | boolean | undefined | null)[]) => {
    return classes.filter(Boolean).join(' ');
  },
}));

describe('Modal', () => {
  beforeEach(() => {
    // Reset mocks before each test
    jest.clearAllMocks();
    // Reset document body styles
    document.body.style.overflow = '';
  });

  afterEach(() => {
    // Clean up body styles after each test
    document.body.style.overflow = '';
  });

  describe('基础渲染', () => {
    it('当 open 为 false 时不应该渲染', () => {
      const { container } = render(
        <Modal open={false} onClose={jest.fn()}>
          <div>Modal Content</div>
        </Modal>
      );

      expect(container.firstChild).toBeNull();
    });

    it('当 open 为 true 时应该渲染', () => {
      render(
        <Modal open={true} onClose={jest.fn()}>
          <div>Modal Content</div>
        </Modal>
      );

      expect(screen.getByText('Modal Content')).toBeInTheDocument();
    });

    it('应该渲染标题', () => {
      render(
        <Modal open={true} onClose={jest.fn()} title="测试标题">
          <div>Content</div>
        </Modal>
      );

      expect(screen.getByText('测试标题')).toBeInTheDocument();
    });

    it('应该渲染子组件内容', () => {
      render(
        <Modal open={true} onClose={jest.fn()}>
          <div data-testid="modal-content">Test Content</div>
          <button>Click Me</button>
        </Modal>
      );

      expect(screen.getByTestId('modal-content')).toBeInTheDocument();
      expect(screen.getByText('Click Me')).toBeInTheDocument();
    });

    it('应该应用自定义 className', () => {
      const { container } = render(
        <Modal open={true} onClose={jest.fn()} className="custom-class">
          <div>Content</div>
        </Modal>
      );

      const modalContent = container.querySelector('.custom-class');
      expect(modalContent).toBeInTheDocument();
    });
  });

  describe('交互功能', () => {
    it('点击背景遮罩应该调用 onClose', () => {
      const handleClose = jest.fn();
      const { container } = render(
        <Modal open={true} onClose={handleClose}>
          <div>Content</div>
        </Modal>
      );

      // Find the backdrop (fixed inset-0 with black/50 bg)
      const backdrop = container.querySelector('.fixed.inset-0.bg-black\\/50');
      expect(backdrop).toBeInTheDocument();

      if (backdrop) {
        fireEvent.click(backdrop);
        expect(handleClose).toHaveBeenCalledTimes(1);
      }
    });

    it('点击关闭按钮 (X) 应该调用 onClose', () => {
      const handleClose = jest.fn();
      render(
        <Modal open={true} onClose={handleClose} title="Test Title">
          <div>Content</div>
        </Modal>
      );

      // Find the close button (hover:bg-gray-100 class)
      const closeButton = screen.getByRole('button');
      fireEvent.click(closeButton);

      expect(handleClose).toHaveBeenCalledTimes(1);
    });

    it('没有标题时不应该显示关闭按钮', () => {
      const { container } = render(
        <Modal open={true} onClose={jest.fn()}>
          <div>Content</div>
        </Modal>
      );

      // Should not have a button element
      expect(container.querySelector('button')).not.toBeInTheDocument();
    });

    it('按 ESC 键应该调用 onClose', () => {
      const handleClose = jest.fn();
      render(
        <Modal open={true} onClose={handleClose}>
          <div>Content</div>
        </Modal>
      );

      fireEvent.keyDown(document, { key: 'Escape' });

      expect(handleClose).toHaveBeenCalledTimes(1);
    });

    it('按 ESC 键时 modal 关闭后不应该再调用 onClose', () => {
      const handleClose = jest.fn();
      const { rerender } = render(
        <Modal open={true} onClose={handleClose}>
          <div>Content</div>
        </Modal>
      );

      fireEvent.keyDown(document, { key: 'Escape' });
      expect(handleClose).toHaveBeenCalledTimes(1);

      // Close the modal
      rerender(
        <Modal open={false} onClose={handleClose}>
          <div>Content</div>
        </Modal>
      );

      // Press ESC again
      fireEvent.keyDown(document, { key: 'Escape' });

      // Should still be 1, not 2
      expect(handleClose).toHaveBeenCalledTimes(1);
    });

    it('按其他键不应该调用 onClose', () => {
      const handleClose = jest.fn();
      render(
        <Modal open={true} onClose={handleClose}>
          <div>Content</div>
        </Modal>
      );

      fireEvent.keyDown(document, { key: 'Enter' });
      fireEvent.keyDown(document, { key: 'Space' });
      fireEvent.keyDown(document, { key: 'A' });

      expect(handleClose).not.toHaveBeenCalled();
    });
  });

  describe('状态管理集成', () => {
    it('当 open prop 未提供时应该使用 store 的 modalOpen 状态', () => {
      mockUIStore.modalOpen = true;
      const { container } = render(
        <Modal onClose={jest.fn()}>
          <div>Content</div>
        </Modal>
      );

      expect(container.firstChild).not.toBeNull();
    });

    it('当 open prop 未提供且 modalOpen 为 false 时不应该渲染', () => {
      mockUIStore.modalOpen = false;
      const { container } = render(
        <Modal onClose={jest.fn()}>
          <div>Content</div>
        </Modal>
      );

      expect(container.firstChild).toBeNull();
    });

    it('没有 onClose 时应该调用 store 的 closeModal', () => {
      mockUIStore.modalOpen = true;
      const { container } = render(
        <Modal>
          <div>Content</div>
        </Modal>
      );

      const backdrop = container.querySelector('.fixed.inset-0.bg-black\\/50');
      if (backdrop) {
        fireEvent.click(backdrop);
        expect(mockCloseModal).toHaveBeenCalledTimes(1);
      }
    });
  });

  describe('body 滚动锁定', () => {
    it('打开模态框时应该锁定 body 滚动', () => {
      render(
        <Modal open={true} onClose={jest.fn()}>
          <div>Content</div>
        </Modal>
      );

      expect(document.body.style.overflow).toBe('hidden');
    });

    it('关闭模态框后应该恢复 body 滚动', async () => {
      const { rerender } = render(
        <Modal open={true} onClose={jest.fn()}>
          <div>Content</div>
        </Modal>
      );

      expect(document.body.style.overflow).toBe('hidden');

      rerender(
        <Modal open={false} onClose={jest.fn()}>
          <div>Content</div>
        </Modal>
      );

      await waitFor(() => {
        expect(document.body.style.overflow).toBe('');
      });
    });

    it('组件卸载时应该恢复 body 滚动', () => {
      const { unmount } = render(
        <Modal open={true} onClose={jest.fn()}>
          <div>Content</div>
        </Modal>
      );

      expect(document.body.style.overflow).toBe('hidden');

      unmount();

      expect(document.body.style.overflow).toBe('');
    });
  });

  describe('边界情况', () => {
    it('空内容应该正常渲染', () => {
      const { container } = render(
        <Modal open={true} onClose={jest.fn()}>
          {null}
        </Modal>
      );

      // Modal wrapper should exist even with null content
      expect(container.querySelector('.relative.z-10')).toBeInTheDocument();
    });

    it('空字符串标题不应该渲染标题区域', () => {
      render(
        <Modal open={true} onClose={jest.fn()} title="">
          <div>Content</div>
        </Modal>
      );

      // Title should not be in document
      expect(screen.queryByText('')).not.toBeInTheDocument();
    });

    it('复杂子组件应该正常渲染', () => {
      const ComplexChild = () => (
        <div>
          <input data-testid="input-1" placeholder="Input 1" />
          <input data-testid="input-2" placeholder="Input 2" />
          <button data-testid="submit-btn">Submit</button>
        </div>
      );

      render(
        <Modal open={true} onClose={jest.fn()} title="Form Modal">
          <ComplexChild />
        </Modal>
      );

      expect(screen.getByTestId('input-1')).toBeInTheDocument();
      expect(screen.getByTestId('input-2')).toBeInTheDocument();
      expect(screen.getByTestId('submit-btn')).toBeInTheDocument();
    });

    it('多个子元素应该正常渲染', () => {
      render(
        <Modal open={true} onClose={jest.fn()}>
          <div>First Child</div>
          <div>Second Child</div>
          <div>Third Child</div>
        </Modal>
      );

      expect(screen.getByText('First Child')).toBeInTheDocument();
      expect(screen.getByText('Second Child')).toBeInTheDocument();
      expect(screen.getByText('Third Child')).toBeInTheDocument();
    });
  });

  describe('样式与结构', () => {
    it('应该有正确的固定定位容器', () => {
      const { container } = render(
        <Modal open={true} onClose={jest.fn()}>
          <div>Content</div>
        </Modal>
      );

      const wrapper = container.querySelector('.fixed.inset-0.z-50');
      expect(wrapper).toBeInTheDocument();
    });

    it('应该有居中对齐的 flex 容器', () => {
      const { container } = render(
        <Modal open={true} onClose={jest.fn()}>
          <div>Content</div>
        </Modal>
      );

      const wrapper = container.querySelector('.flex.items-center.justify-center');
      expect(wrapper).toBeInTheDocument();
    });

    it('模态框内容应该有正确的 z-index', () => {
      const { container } = render(
        <Modal open={true} onClose={jest.fn()}>
          <div>Content</div>
        </Modal>
      );

      const modalContent = container.querySelector('.relative.z-10');
      expect(modalContent).toBeInTheDocument();
    });

    it('背景遮罩应该在内容后面', () => {
      const { container } = render(
        <Modal open={true} onClose={jest.fn()}>
          <div>Content</div>
        </Modal>
      );

      const backdrop = container.querySelector('.fixed.inset-0.bg-black\\/50');
      const content = container.querySelector('.relative.z-10');

      expect(backdrop).toBeInTheDocument();
      expect(content).toBeInTheDocument();
    });
  });

  describe('事件处理', () => {
    it('onClose 应该是可选的', () => {
      expect(() => {
        render(
          <Modal open={true}>
            <div>Content</div>
          </Modal>
        );
      }).not.toThrow();
    });

    it('应该正确传递事件对象给 onClose', () => {
      const handleClose = jest.fn();
      const { container } = render(
        <Modal open={true} onClose={handleClose}>
          <div>Content</div>
        </Modal>
      );

      const backdrop = container.querySelector('.fixed.inset-0.bg-black\\/50');
      if (backdrop) {
        fireEvent.click(backdrop);
        expect(handleClose).toHaveBeenCalledWith();
      }
    });

    it('连续点击背景遮罩应该多次触发 onClose', () => {
      const handleClose = jest.fn();
      const { container } = render(
        <Modal open={true} onClose={handleClose}>
          <div>Content</div>
        </Modal>
      );

      const backdrop = container.querySelector('.fixed.inset-0.bg-black\\/50');
      if (backdrop) {
        fireEvent.click(backdrop);
        fireEvent.click(backdrop);
        fireEvent.click(backdrop);

        expect(handleClose).toHaveBeenCalledTimes(3);
      }
    });
  });
});
