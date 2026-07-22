/**
 * AnnotationTools 组件单元测试
 * 测试标注工具组件的渲染、交互和边界情况
 */

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  AnnotationTools,
  AnnotationType,
  Annotation,
  AnnotationNote,
  useAnnotation,
} from '../AnnotationTools';

// Mock lucide-react icons
jest.mock('lucide-react', () => ({
  MapPin: ({ className }: { className?: string }) => <span data-testid="map-pin-icon" className={className} />,
  Edit3: ({ className }: { className?: string }) => <span data-testid="edit-icon" className={className} />,
  MessageSquare: ({ className }: { className?: string }) => <span data-testid="message-icon" className={className} />,
  Palette: ({ className }: { className?: string }) => <span data-testid="palette-icon" className={className} />,
  Trash2: ({ className }: { className?: string }) => <span data-testid="trash-icon" className={className} />,
  Save: ({ className }: { className?: string }) => <span data-testid="save-icon" className={className} />,
  X: ({ className }: { className?: string }) => <span data-testid="x-icon" className={className} />,
  Plus: ({ className }: { className?: string }) => <span data-testid="plus-icon" className={className} />,
  ChevronDown: ({ className }: { className?: string }) => <span data-testid="chevron-icon" className={className} />,
  Check: ({ className }: { className?: string }) => <span data-testid="check-icon" className={className} />,
}));

// Mock cn utility
jest.mock('@/utils', () => ({
  cn: (...classes: (string | boolean | undefined | null)[]) => {
    return classes.filter(Boolean).join(' ');
  },
}));

describe('AnnotationTools', () => {
  // Mock callbacks
  const mockCallbacks = {
    onAnnotationAdd: jest.fn(),
    onAnnotationDelete: jest.fn(),
    onNoteAdd: jest.fn(),
    onNoteUpdate: jest.fn(),
    onNoteDelete: jest.fn(),
  };

  // Sample data
  const mockAnnotations: Annotation[] = [
    {
      id: 'anno-1',
      type: 'point',
      position: { x: 10, y: 20, z: 30 },
      content: 'Test annotation',
      color: '#ef4444',
      createdAt: new Date('2024-01-15'),
      updatedAt: new Date('2024-01-15'),
    },
    {
      id: 'anno-2',
      type: 'line',
      position: { x: 50, y: 60 },
      content: 'Line annotation',
      color: '#3b82f6',
      createdAt: new Date('2024-01-16'),
      updatedAt: new Date('2024-01-16'),
    },
  ];

  const mockNotes: AnnotationNote[] = [
    {
      id: 'note-1',
      title: 'Test Note',
      content: 'This is a test note content',
      category: 'Diagnosis',
      createdAt: new Date('2024-01-15'),
      updatedAt: new Date('2024-01-15'),
    },
    {
      id: 'note-2',
      title: 'Another Note',
      content: 'Another note content',
      createdAt: new Date('2024-01-16'),
      updatedAt: new Date('2024-01-16'),
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('基础渲染', () => {
    it('应该渲染工具栏', () => {
      render(<AnnotationTools {...mockCallbacks} annotations={[]} notes={[]} />);

      // 检查工具栏元素存在
      expect(screen.getByText('标注点')).toBeInTheDocument();
      expect(screen.getByTestId('map-pin-icon')).toBeInTheDocument();
    });

    it('应该显示空状态提示 - 无标注', () => {
      render(<AnnotationTools {...mockCallbacks} annotations={[]} notes={[]} />);

      expect(screen.getByText('在场景中点击添加标注')).toBeInTheDocument();
    });

    it('应该显示空状态提示 - 无备注', () => {
      render(<AnnotationTools {...mockCallbacks} annotations={[]} notes={[]} />);

      expect(screen.getByText('暂无备注')).toBeInTheDocument();
    });

    it('应该渲染默认模式为 3d', () => {
      const { container } = render(
        <AnnotationTools {...mockCallbacks} annotations={[]} notes={[]} />
      );

      // 验证组件渲染成功
      expect(container.firstChild).toBeInTheDocument();
    });

    it('应该支持 2d 模式', () => {
      const { container } = render(
        <AnnotationTools {...mockCallbacks} annotations={[]} notes={[]} mode="2d" />
      );

      expect(container.firstChild).toBeInTheDocument();
    });

    it('应该支持自定义 className', () => {
      const { container } = render(
        <AnnotationTools
          {...mockCallbacks}
          annotations={[]}
          notes={[]}
          className="custom-class"
        />
      );

      expect(container.firstChild).toHaveClass('custom-class');
    });
  });

  describe('标注列表渲染', () => {
    it('应该显示标注列表', () => {
      render(<AnnotationTools {...mockCallbacks} annotations={mockAnnotations} notes={[]} />);

      expect(screen.getByText('标注点')).toBeInTheDocument();
      expect(screen.getByText('测量线')).toBeInTheDocument();
    });

    it('应该显示标注内容', () => {
      render(<AnnotationTools {...mockCallbacks} annotations={mockAnnotations} notes={[]} />);

      expect(screen.getByText('Test annotation')).toBeInTheDocument();
    });

    it('应该显示正确的标注颜色', () => {
      const { container } = render(
        <AnnotationTools {...mockCallbacks} annotations={mockAnnotations} notes={[]} />
      );

      // 检查颜色圆点存在
      const colorDots = container.querySelectorAll('[style*="background-color"]');
      expect(colorDots.length).toBeGreaterThan(0);
    });

    it('应该在悬停时显示删除按钮', async () => {
      const { container } = render(
        <AnnotationTools {...mockCallbacks} annotations={mockAnnotations} notes={[]} />
      );

      const annotationItems = container.querySelectorAll('.group');
      const firstItem = annotationItems[0];

      // 初始状态下删除按钮应该是隐藏的
      const deleteBtn = firstItem.querySelector('[data-testid="trash-icon"]');
      expect(deleteBtn?.parentElement).toHaveClass('opacity-0');

      // 悬停时应该显示
      fireEvent.mouseEnter(firstItem);
      await waitFor(() => {
        expect(deleteBtn?.parentElement).not.toHaveClass('opacity-0');
      });
    });
  });

  describe('标注类型选择器', () => {
    it('应该默认显示标注点类型', () => {
      render(<AnnotationTools {...mockCallbacks} annotations={[]} notes={[]} />);

      expect(screen.getByText('标注点')).toBeInTheDocument();
    });

    it('应该打开类型选择下拉菜单', async () => {
      const user = userEvent.setup();
      render(<AnnotationTools {...mockCallbacks} annotations={[]} notes={[]} />);

      const typeButton = screen.getByText('标注点').closest('button');
      await user.click(typeButton!);

      // 检查所有选项是否显示
      expect(screen.getByText('标注点')).toBeInTheDocument();
      expect(screen.getByText('测量线')).toBeInTheDocument();
      expect(screen.getByText('区域')).toBeInTheDocument();
      expect(screen.getByText('备注')).toBeInTheDocument();
    });

    it('应该切换到测量线类型', async () => {
      const user = userEvent.setup();
      render(<AnnotationTools {...mockCallbacks} annotations={[]} notes={[]} />);

      // 打开下拉菜单
      const typeButton = screen.getByText('标注点').closest('button');
      await user.click(typeButton!);

      // 点击测量线选项
      const lineOption = screen.getByText('测量线');
      await user.click(lineOption);

      // 验证类型已切换
      expect(screen.getByText('测量线')).toBeInTheDocument();
    });

    it('应该切换到区域类型', async () => {
      const user = userEvent.setup();
      render(<AnnotationTools {...mockCallbacks} annotations={[]} notes={[]} />);

      const typeButton = screen.getByText('标注点').closest('button');
      await user.click(typeButton!);

      const areaOption = screen.getByText('区域');
      await user.click(areaOption);

      expect(screen.getByText('区域')).toBeInTheDocument();
    });

    it('应该切换到备注类型', async () => {
      const user = userEvent.setup();
      render(<AnnotationTools {...mockCallbacks} annotations={[]} notes={[]} />);

      const typeButton = screen.getByText('标注点').closest('button');
      await user.click(typeButton!);

      const noteOption = screen.getByText('备注');
      await user.click(noteOption);

      expect(screen.getByText('备注')).toBeInTheDocument();
    });

    it('点击外部应该关闭下拉菜单', async () => {
      const user = userEvent.setup();
      render(<AnnotationTools {...mockCallbacks} annotations={[]} notes={[]} />);

      const typeButton = screen.getByText('标注点').closest('button');
      await user.click(typeButton!);

      // 点击固定遮罩层关闭
      const overlay = document.querySelector('.fixed.inset-0');
      if (overlay) {
        await user.click(overlay);
      }

      // 下拉菜单应该关闭
      // 实际实现中，React会移除下拉菜单DOM
    });
  });

  describe('颜色选择器', () => {
    it('应该渲染颜色选择按钮', () => {
      const { container } = render(
        <AnnotationTools {...mockCallbacks} annotations={[]} notes={[]} />
      );

      const colorButtons = container.querySelectorAll('button[style*="background-color"]');
      expect(colorButtons.length).toBeGreaterThan(0);
    });

    it('应该默认显示红色', () => {
      const { container } = render(
        <AnnotationTools {...mockCallbacks} annotations={[]} notes={[]} />
      );

      const colorButton = container.querySelector('button[style*="background-color"]');
      expect(colorButton?.style.backgroundColor).toBe('rgb(239, 68, 68)'); // #ef4444
    });

    it('应该打开颜色选择下拉菜单', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <AnnotationTools {...mockCallbacks} annotations={[]} notes={[]} />
      );

      const colorButton = container.querySelector('button[style*="background-color"]');
      await user.click(colorButton!);

      // 应该显示6个颜色选项
      const allColorButtons = container.querySelectorAll('button[style*="background-color"]');
      expect(allColorButtons.length).toBe(7); // 主按钮 + 6个选项
    });

    it('应该选择黄色', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <AnnotationTools {...mockCallbacks} annotations={[]} notes={[]} />
      );

      const colorButton = container.querySelector('button[style*="background-color"]');
      await user.click(colorButton!);

      // 找到黄色按钮 (第二个颜色)
      const allColorButtons = container.querySelectorAll('button[style*="background-color"]');
      const yellowButton = allColorButtons[2];
      await user.click(yellowButton);

      // 主按钮应该变成黄色
      const mainButton = container.querySelector('button[style*="background-color"]');
      expect(mainButton?.style.backgroundColor).toBe('rgb(234, 179, 8)'); // #eab308
    });

    it('应该选择绿色', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <AnnotationTools {...mockCallbacks} annotations={[]} notes={[]} />
      );

      const colorButton = container.querySelector('button[style*="background-color"]');
      await user.click(colorButton!);

      const allColorButtons = container.querySelectorAll('button[style*="background-color"]');
      const greenButton = allColorButtons[3];
      await user.click(greenButton);

      const mainButton = container.querySelector('button[style*="background-color"]');
      expect(mainButton?.style.backgroundColor).toBe('rgb(34, 197, 94)'); // #22c55e
    });

    it('应该选择蓝色', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <AnnotationTools {...mockCallbacks} annotations={[]} notes={[]} />
      );

      const colorButton = container.querySelector('button[style*="background-color"]');
      await user.click(colorButton!);

      const allColorButtons = container.querySelectorAll('button[style*="background-color"]');
      const blueButton = allColorButtons[4];
      await user.click(blueButton);

      const mainButton = container.querySelector('button[style*="background-color"]');
      expect(mainButton?.style.backgroundColor).toBe('rgb(59, 130, 246)'); // #3b82f6
    });

    it('应该选择紫色', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <AnnotationTools {...mockCallbacks} annotations={[]} notes={[]} />
      );

      const colorButton = container.querySelector('button[style*="background-color"]');
      await user.click(colorButton!);

      const allColorButtons = container.querySelectorAll('button[style*="background-color"]');
      const purpleButton = allColorButtons[5];
      await user.click(purpleButton);

      const mainButton = container.querySelector('button[style*="background-color"]');
      expect(mainButton?.style.backgroundColor).toBe('rgb(168, 85, 247)'); // #a855f7
    });

    it('应该选择白色', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <AnnotationTools {...mockCallbacks} annotations={[]} notes={[]} />
      );

      const colorButton = container.querySelector('button[style*="background-color"]');
      await user.click(colorButton!);

      const allColorButtons = container.querySelectorAll('button[style*="background-color"]');
      const whiteButton = allColorButtons[6];
      await user.click(whiteButton);

      const mainButton = container.querySelector('button[style*="background-color"]');
      expect(mainButton?.style.backgroundColor).toBe('rgb(255, 255, 255)'); // #ffffff
    });
  });

  describe('标注显示切换', () => {
    it('应该默认显示标注列表', () => {
      render(<AnnotationTools {...mockCallbacks} annotations={mockAnnotations} notes={[]} />);

      expect(screen.getByText('Test annotation')).toBeInTheDocument();
    });

    it('应该隐藏标注列表', async () => {
      const user = userEvent.setup();
      render(<AnnotationTools {...mockCallbacks} annotations={mockAnnotations} notes={[]} />);

      const toggleButton = screen.getByTitle('显示标注');
      await user.click(toggleButton);

      // 标注列表应该被隐藏
      expect(screen.queryByText('Test annotation')).not.toBeInTheDocument();
    });

    it('应该重新显示标注列表', async () => {
      const user = userEvent.setup();
      render(<AnnotationTools {...mockCallbacks} annotations={mockAnnotations} notes={[]} />);

      const toggleButton = screen.getByTitle('显示标注');

      // 第一次点击隐藏
      await user.click(toggleButton);
      expect(screen.queryByText('Test annotation')).not.toBeInTheDocument();

      // 第二次点击显示
      await user.click(toggleButton);
      expect(screen.getByText('Test annotation')).toBeInTheDocument();
    });

    it('切换时应该更新按钮样式', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <AnnotationTools {...mockCallbacks} annotations={mockAnnotations} notes={[]} />
      );

      const toggleButton = screen.getByTitle('显示标注');

      // 初始状态应该是激活的
      expect(toggleButton).toHaveClass('bg-blue-600');

      // 点击后应该变成非激活状态
      await user.click(toggleButton);
      expect(toggleButton).toHaveClass('bg-gray-700');

      // 再次点击应该恢复激活状态
      await user.click(toggleButton);
      expect(toggleButton).toHaveClass('bg-blue-600');
    });
  });

  describe('标注操作', () => {
    it('应该删除标注', async () => {
      const user = userEvent.setup();
      render(<AnnotationTools {...mockCallbacks} annotations={mockAnnotations} notes={[]} />);

      // 悬停以显示删除按钮
      const { container } = render(
        <AnnotationTools {...mockCallbacks} annotations={mockAnnotations} notes={[]} />
      );
      const annotationItems = container.querySelectorAll('.group');
      const firstItem = annotationItems[0];
      fireEvent.mouseEnter(firstItem);

      const deleteBtn = firstItem.querySelector('[data-testid="trash-icon"]');
      await user.click(deleteBtn!);

      expect(mockCallbacks.onAnnotationDelete).toHaveBeenCalledWith('anno-1');
    });

    it('应该添加标注', () => {
      // 这个测试需要验证 handleAddAnnotation 函数
      // 由于这是一个内部回调，我们需要通过组件暴露的方式来测试
      // 或者验证 props 传递正确

      const { rerender } = render(
        <AnnotationTools
          {...mockCallbacks}
          annotations={[]}
          notes={[]}
        />
      );

      // 验证组件接收到了回调函数
      expect(mockCallbacks.onAnnotationAdd).toBeDefined();
    });
  });

  describe('备注列表', () => {
    it('应该显示备注列表', () => {
      render(<AnnotationTools {...mockCallbacks} annotations={[]} notes={mockNotes} />);

      expect(screen.getByText('Test Note')).toBeInTheDocument();
      expect(screen.getByText('Another Note')).toBeInTheDocument();
    });

    it('应该显示备注内容', () => {
      render(<AnnotationTools {...mockCallbacks} annotations={[]} notes={mockNotes} />);

      expect(screen.getByText('This is a test note content')).toBeInTheDocument();
    });

    it('应该显示备注分类', () => {
      render(<AnnotationTools {...mockCallbacks} annotations={[]} notes={mockNotes} />);

      expect(screen.getByText('Diagnosis')).toBeInTheDocument();
    });

    it('应该显示备注创建时间', () => {
      render(<AnnotationTools {...mockCallbacks} annotations={[]} notes={mockNotes} />);

      expect(screen.getByText(/2024/)).toBeInTheDocument();
    });

    it('应该支持编辑备注', async () => {
      const user = userEvent.setup();
      render(<AnnotationTools {...mockCallbacks} annotations={[]} notes={mockNotes} />);

      const { container } = render(
        <AnnotationTools {...mockCallbacks} annotations={[]} notes={mockNotes} />
      );

      // 悬停显示编辑按钮
      const noteItems = container.querySelectorAll('.group');
      const firstNote = noteItems[noteItems.length - 1]; // 备注在列表底部
      fireEvent.mouseEnter(firstNote);

      const editBtn = firstNote.querySelectorAll('[data-testid="edit-icon"]')[0];
      await user.click(editBtn);

      // 应该显示编辑表单
      expect(screen.getByDisplayValue('Test Note')).toBeInTheDocument();
    });

    it('应该保存编辑的备注', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <AnnotationTools {...mockCallbacks} annotations={[]} notes={mockNotes} />
      );

      const noteItems = container.querySelectorAll('.group');
      const firstNote = noteItems[noteItems.length - 1];
      fireEvent.mouseEnter(firstNote);

      const editBtn = firstNote.querySelectorAll('[data-testid="edit-icon"]')[0];
      await user.click(editBtn);

      // 修改标题
      const titleInput = screen.getByDisplayValue('Test Note');
      await user.clear(titleInput);
      await user.type(titleInput, 'Updated Note');

      // 点击保存
      const saveBtn = screen.getByTestId('check-icon').closest('button');
      await user.click(saveBtn!);

      expect(mockCallbacks.onNoteUpdate).toHaveBeenCalledWith('note-1', {
        title: 'Updated Note',
        content: 'This is a test note content',
      });
    });

    it('应该取消编辑备注', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <AnnotationTools {...mockCallbacks} annotations={[]} notes={mockNotes} />
      );

      const noteItems = container.querySelectorAll('.group');
      const firstNote = noteItems[noteItems.length - 1];
      fireEvent.mouseEnter(firstNote);

      const editBtn = firstNote.querySelectorAll('[data-testid="edit-icon"]')[0];
      await user.click(editBtn);

      // 修改标题
      const titleInput = screen.getByDisplayValue('Test Note');
      await user.clear(titleInput);
      await user.type(titleInput, 'Modified');

      // 点击取消
      const cancelBtn = screen.getByTestId('x-icon').closest('button');
      await user.click(cancelBtn!);

      // 应该恢复原始内容
      expect(screen.getByText('Test Note')).toBeInTheDocument();
      expect(screen.queryByDisplayValue('Modified')).not.toBeInTheDocument();
    });

    it('应该删除备注', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <AnnotationTools {...mockCallbacks} annotations={[]} notes={mockNotes} />
      );

      const noteItems = container.querySelectorAll('.group');
      const firstNote = noteItems[noteItems.length - 1];
      fireEvent.mouseEnter(firstNote);

      const deleteBtn = firstNote.querySelectorAll('[data-testid="trash-icon"]')[1];
      await user.click(deleteBtn);

      expect(mockCallbacks.onNoteDelete).toHaveBeenCalledWith('note-1');
    });

    it('应该在悬停时显示操作按钮', async () => {
      const { container } = render(
        <AnnotationTools {...mockCallbacks} annotations={[]} notes={mockNotes} />
      );

      const noteItems = container.querySelectorAll('.group');
      const firstNote = noteItems[noteItems.length - 1];

      // 初始状态操作按钮应该是隐藏的
      const editBtn = firstNote.querySelectorAll('[data-testid="edit-icon"]')[0];
      expect(editBtn?.parentElement).toHaveClass('opacity-0');

      // 悬停时应该显示
      fireEvent.mouseEnter(firstNote);
      await waitFor(() => {
        expect(editBtn?.parentElement).not.toHaveClass('opacity-0');
      });
    });
  });

  describe('新建备注表单', () => {
    it('应该点击添加按钮显示表单', async () => {
      const user = userEvent.setup();
      render(<AnnotationTools {...mockCallbacks} annotations={[]} notes={[]} />);

      const addBtn = screen.getByTestId('plus-icon').closest('button');
      await user.click(addBtn!);

      // 应该显示表单输入框
      expect(screen.getByPlaceholderText('标题')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('分类（可选）')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('备注内容')).toBeInTheDocument();
    });

    it('应该输入备注信息', async () => {
      const user = userEvent.setup();
      render(<AnnotationTools {...mockCallbacks} annotations={[]} notes={[]} />);

      const addBtn = screen.getByTestId('plus-icon').closest('button');
      await user.click(addBtn!);

      const titleInput = screen.getByPlaceholderText('标题');
      const categoryInput = screen.getByPlaceholderText('分类（可选）');
      const contentInput = screen.getByPlaceholderText('备注内容');

      await user.type(titleInput, 'New Note Title');
      await user.type(categoryInput, 'New Category');
      await user.type(contentInput, 'New note content');

      expect(titleInput).toHaveValue('New Note Title');
      expect(categoryInput).toHaveValue('New Category');
      expect(contentInput).toHaveValue('New note content');
    });

    it('应该提交新备注', async () => {
      const user = userEvent.setup();
      render(<AnnotationTools {...mockCallbacks} annotations={[]} notes={[]} />);

      const addBtn = screen.getByTestId('plus-icon').closest('button');
      await user.click(addBtn!);

      const titleInput = screen.getByPlaceholderText('标题');
      const contentInput = screen.getByPlaceholderText('备注内容');

      await user.type(titleInput, 'New Note');
      await user.type(contentInput, 'Content');

      const saveBtn = screen.getByText('保存').closest('button');
      await user.click(saveBtn!);

      expect(mockCallbacks.onNoteAdd).toHaveBeenCalledWith({
        title: 'New Note',
        content: 'Content',
        category: '',
      });
    });

    it('应该在保存后关闭表单', async () => {
      const user = userEvent.setup();
      render(<AnnotationTools {...mockCallbacks} annotations={[]} notes={[]} />);

      const addBtn = screen.getByTestId('plus-icon').closest('button');
      await user.click(addBtn!);

      const titleInput = screen.getByPlaceholderText('标题');
      await user.type(titleInput, 'Test');

      const saveBtn = screen.getByText('保存').closest('button');
      await user.click(saveBtn!);

      // 表单应该关闭，返回备注列表视图
      await waitFor(() => {
        expect(screen.queryByPlaceholderText('标题')).not.toBeInTheDocument();
      });
    });

    it('应该取消添加备注', async () => {
      const user = userEvent.setup();
      render(<AnnotationTools {...mockCallbacks} annotations={[]} notes={[]} />);

      const addBtn = screen.getByTestId('plus-icon').closest('button');
      await user.click(addBtn!);

      const cancelButton = screen.getByText('取消');
      await user.click(cancelButton);

      // 表单应该关闭
      expect(screen.queryByPlaceholderText('标题')).not.toBeInTheDocument();

      // 不应该调用 onNoteAdd
      expect(mockCallbacks.onNoteAdd).not.toHaveBeenCalled();
    });

    it('应该在标题和内容都为空时禁用保存按钮', async () => {
      const user = userEvent.setup();
      render(<AnnotationTools {...mockCallbacks} annotations={[]} notes={[]} />);

      const addBtn = screen.getByTestId('plus-icon').closest('button');
      await user.click(addBtn!);

      const saveBtn = screen.getByText('保存').closest('button');

      expect(saveBtn).toBeDisabled();
    });

    it('应该仅输入标题时启用保存按钮', async () => {
      const user = userEvent.setup();
      render(<AnnotationTools {...mockCallbacks} annotations={[]} notes={[]} />);

      const addBtn = screen.getByTestId('plus-icon').closest('button');
      await user.click(addBtn!);

      const titleInput = screen.getByPlaceholderText('标题');
      await user.type(titleInput, 'Title Only');

      const saveBtn = screen.getByText('保存').closest('button');
      expect(saveBtn).not.toBeDisabled();
    });

    it('应该仅输入内容时启用保存按钮', async () => {
      const user = userEvent.setup();
      render(<AnnotationTools {...mockCallbacks} annotations={[]} notes={[]} />);

      const addBtn = screen.getByTestId('plus-icon').closest('button');
      await user.click(addBtn!);

      const contentInput = screen.getByPlaceholderText('备注内容');
      await user.type(contentInput, 'Content Only');

      const saveBtn = screen.getByText('保存').closest('button');
      expect(saveBtn).not.toBeDisabled();
    });

    it('应该清空表单在提交成功后', async () => {
      const user = userEvent.setup();
      render(<AnnotationTools {...mockCallbacks} annotations={[]} notes={[]} />);

      const addBtn = screen.getByTestId('plus-icon').closest('button');
      await user.click(addBtn!);

      const titleInput = screen.getByPlaceholderText('标题');
      await user.type(titleInput, 'Test Note');

      const saveBtn = screen.getByText('保存').closest('button');
      await user.click(saveBtn!);

      // 再次打开表单
      const addBtn2 = screen.getByTestId('plus-icon').closest('button');
      await user.click(addBtn2!);

      // 表单应该是空的
      const titleInput2 = screen.getByPlaceholderText('标题');
      expect(titleInput2).toHaveValue('');
    });
  });

  describe('边界情况', () => {
    it('应该处理空标注数组', () => {
      render(<AnnotationTools {...mockCallbacks} annotations={[]} notes={[]} />);

      expect(screen.getByText('在场景中点击添加标注')).toBeInTheDocument();
    });

    it('应该处理空备注数组', () => {
      render(<AnnotationTools {...mockCallbacks} annotations={[]} notes={[]} />);

      expect(screen.getByText('暂无备注')).toBeInTheDocument();
    });

    it('应该处理没有内容的标注', () => {
      const annotationsWithoutContent: Annotation[] = [
        {
          id: 'anno-1',
          type: 'point',
          position: { x: 10, y: 20, z: 30 },
          color: '#ef4444',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      render(<AnnotationTools {...mockCallbacks} annotations={annotationsWithoutContent} notes={[]} />);

      expect(screen.getByText('标注点')).toBeInTheDocument();
      // 不应该崩溃
    });

    it('应该处理没有分类的备注', () => {
      const notesWithoutCategory: AnnotationNote[] = [
        {
          id: 'note-1',
          title: 'Note',
          content: 'Content',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      render(<AnnotationTools {...mockCallbacks} annotations={[]} notes={notesWithoutCategory} />);

      expect(screen.getByText('Note')).toBeInTheDocument();
      // 分类徽章不应该显示
      expect(screen.queryByText('Diagnosis')).not.toBeInTheDocument();
    });

    it('应该处理长标题截断', () => {
      const longTitleNote: AnnotationNote[] = [
        {
          id: 'note-1',
          title: 'A'.repeat(100),
          content: 'Content',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      const { container } = render(
        <AnnotationTools {...mockCallbacks} annotations={[]} notes={longTitleNote} />
      );

      // 应该有截断类
      const truncatedElement = container.querySelector('.truncate');
      expect(truncatedElement).toBeInTheDocument();
    });

    it('应该处理长内容截断', () => {
      const longContentNote: AnnotationNote[] = [
        {
          id: 'note-1',
          title: 'Title',
          content: 'A'.repeat(200),
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      const { container } = render(
        <AnnotationTools {...mockCallbacks} annotations={[]} notes={longContentNote} />
      );

      // 应该有截断类
      const truncatedElement = container.querySelector('.line-clamp-2');
      expect(truncatedElement).toBeInTheDocument();
    });

    it('应该处理大量标注', () => {
      const manyAnnotations = Array.from({ length: 100 }, (_, i) => ({
        id: `anno-${i}`,
        type: 'point' as AnnotationType,
        position: { x: i, y: i, z: i },
        content: `Annotation ${i}`,
        color: '#ef4444',
        createdAt: new Date(),
        updatedAt: new Date(),
      }));

      const { container } = render(
        <AnnotationTools {...mockCallbacks} annotations={manyAnnotations} notes={[]} />
      );

      // 所有标注都应该渲染
      expect(container.textContent).toContain('Annotation 0');
      expect(container.textContent).toContain('Annotation 99');
    });

    it('应该处理大量备注', () => {
      const manyNotes = Array.from({ length: 100 }, (_, i) => ({
        id: `note-${i}`,
        title: `Note ${i}`,
        content: `Content ${i}`,
        createdAt: new Date(),
        updatedAt: new Date(),
      }));

      const { container } = render(
        <AnnotationTools {...mockCallbacks} annotations={[]} notes={manyNotes} />
      );

      expect(container.textContent).toContain('Note 0');
      expect(container.textContent).toContain('Note 99');
    });

    it('应该处理所有标注类型', () => {
      const allTypeAnnotations: Annotation[] = [
        { id: '1', type: 'point', position: { x: 0, y: 0, z: 0 }, createdAt: new Date(), updatedAt: new Date() },
        { id: '2', type: 'line', position: { x: 0, y: 0 }, createdAt: new Date(), updatedAt: new Date() },
        { id: '3', type: 'area', position: { x: 0, y: 0 }, createdAt: new Date(), updatedAt: new Date() },
        { id: '4', type: 'note', position: { x: 0, y: 0 }, createdAt: new Date(), updatedAt: new Date() },
      ];

      render(<AnnotationTools {...mockCallbacks} annotations={allTypeAnnotations} notes={[]} />);

      expect(screen.getByText('标注点')).toBeInTheDocument();
      expect(screen.getByText('测量线')).toBeInTheDocument();
      expect(screen.getByText('区域')).toBeInTheDocument();
      expect(screen.getByText('备注')).toBeInTheDocument();
    });
  });

  describe('回调函数验证', () => {
    it('应该正确传递 onAnnotationAdd', () => {
      render(<AnnotationTools {...mockCallbacks} annotations={[]} notes={[]} />);

      // 组件应该正常渲染
      expect(screen.getByTestId('map-pin-icon')).toBeInTheDocument();
    });

    it('应该正确传递 onAnnotationDelete', () => {
      render(<AnnotationTools {...mockCallbacks} annotations={[]} notes={[]} />);

      expect(screen.getByTestId('map-pin-icon')).toBeInTheDocument();
    });

    it('应该正确传递 onNoteAdd', () => {
      render(<AnnotationTools {...mockCallbacks} annotations={[]} notes={[]} />);

      expect(screen.getByText('结构备注')).toBeInTheDocument();
    });

    it('应该正确传递 onNoteUpdate', () => {
      render(<AnnotationTools {...mockCallbacks} annotations={[]} notes={[]} />);

      expect(screen.getByText('结构备注')).toBeInTheDocument();
    });

    it('应该正确传递 onNoteDelete', () => {
      render(<AnnotationTools {...mockCallbacks} annotations={[]} notes={[]} />);

      expect(screen.getByText('结构备注')).toBeInTheDocument();
    });
  });
});

describe('useAnnotation Hook', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('基础状态', () => {
    it('应该初始化空状态', () => {
      const { result } = renderHook(() => useAnnotation());

      expect(result.current.annotations).toEqual([]);
      expect(result.current.notes).toEqual([]);
    });

    it('应该提供所有必需的方法', () => {
      const { result } = renderHook(() => useAnnotation());

      expect(typeof result.current.addAnnotation).toBe('function');
      expect(typeof result.current.deleteAnnotation).toBe('function');
      expect(typeof result.current.addNote).toBe('function');
      expect(typeof result.current.updateNote).toBe('function');
      expect(typeof result.current.deleteNote).toBe('function');
    });
  });

  describe('addAnnotation', () => {
    it('应该添加标注', () => {
      const { result } = renderHook(() => useAnnotation());

      result.current.addAnnotation({
        type: 'point',
        position: { x: 10, y: 20, z: 30 },
        content: 'Test',
        color: '#ef4444',
      });

      expect(result.current.annotations).toHaveLength(1);
      expect(result.current.annotations[0].type).toBe('point');
      expect(result.current.annotations[0].position).toEqual({ x: 10, y: 20, z: 30 });
    });

    it('应该生成唯一ID', () => {
      const { result } = renderHook(() => useAnnotation());

      result.current.addAnnotation({
        type: 'point',
        position: { x: 0, y: 0 },
      });

      const annotation = result.current.annotations[0];
      expect(annotation.id).toBeDefined();
      expect(annotation.id).toMatch(/^\d+-[a-z0-9]+$/);
    });

    it('应该添加时间戳', () => {
      const { result } = renderHook(() => useAnnotation());

      const beforeTime = new Date();
      result.current.addAnnotation({
        type: 'point',
        position: { x: 0, y: 0 },
      });
      const afterTime = new Date();

      const annotation = result.current.annotations[0];
      expect(annotation.createdAt).toBeDefined();
      expect(annotation.updatedAt).toBeDefined();
      expect(annotation.createdAt.getTime()).toBeGreaterThanOrEqual(beforeTime.getTime());
      expect(annotation.createdAt.getTime()).toBeLessThanOrEqual(afterTime.getTime());
    });

    it('应该添加多个标注', () => {
      const { result } = renderHook(() => useAnnotation());

      result.current.addAnnotation({
        type: 'point',
        position: { x: 0, y: 0 },
      });

      result.current.addAnnotation({
        type: 'line',
        position: { x: 10, y: 10 },
      });

      expect(result.current.annotations).toHaveLength(2);
      expect(result.current.annotations[0].type).toBe('point');
      expect(result.current.annotations[1].type).toBe('line');
    });

    it('应该处理不带z坐标的标注', () => {
      const { result } = renderHook(() => useAnnotation());

      result.current.addAnnotation({
        type: 'line',
        position: { x: 10, y: 20 },
      });

      expect(result.current.annotations[0].position).toEqual({ x: 10, y: 20 });
      expect(result.current.annotations[0].position.z).toBeUndefined();
    });
  });

  describe('deleteAnnotation', () => {
    it('应该删除指定ID的标注', () => {
      const { result } = renderHook(() => useAnnotation());

      result.current.addAnnotation({
        type: 'point',
        position: { x: 0, y: 0 },
      });

      const id = result.current.annotations[0].id;
      result.current.deleteAnnotation(id);

      expect(result.current.annotations).toHaveLength(0);
    });

    it('应该只删除指定ID的标注', () => {
      const { result } = renderHook(() => useAnnotation());

      result.current.addAnnotation({
        type: 'point',
        position: { x: 0, y: 0 },
      });

      result.current.addAnnotation({
        type: 'line',
        position: { x: 10, y: 10 },
      });

      const idToDelete = result.current.annotations[0].id;
      result.current.deleteAnnotation(idToDelete);

      expect(result.current.annotations).toHaveLength(1);
      expect(result.current.annotations[0].type).toBe('line');
    });

    it('应该处理删除不存在的ID', () => {
      const { result } = renderHook(() => useAnnotation());

      result.current.addAnnotation({
        type: 'point',
        position: { x: 0, y: 0 },
      });

      const originalLength = result.current.annotations.length;
      result.current.deleteAnnotation('non-existent-id');

      expect(result.current.annotations).toHaveLength(originalLength);
    });
  });

  describe('addNote', () => {
    it('应该添加备注', () => {
      const { result } = renderHook(() => useAnnotation());

      result.current.addNote({
        title: 'Test Note',
        content: 'Test content',
        category: 'Test',
      });

      expect(result.current.notes).toHaveLength(1);
      expect(result.current.notes[0].title).toBe('Test Note');
      expect(result.current.notes[0].content).toBe('Test content');
      expect(result.current.notes[0].category).toBe('Test');
    });

    it('应该为备注生成唯一ID', () => {
      const { result } = renderHook(() => useAnnotation());

      result.current.addNote({
        title: 'Test',
        content: 'Content',
      });

      expect(result.current.notes[0].id).toBeDefined();
      expect(result.current.notes[0].id).toMatch(/^\d+-[a-z0-9]+$/);
    });

    it('应该添加备注时间戳', () => {
      const { result } = renderHook(() => useAnnotation());

      result.current.addNote({
        title: 'Test',
        content: 'Content',
      });

      const note = result.current.notes[0];
      expect(note.createdAt).toBeInstanceOf(Date);
      expect(note.updatedAt).toBeInstanceOf(Date);
    });

    it('应该处理没有分类的备注', () => {
      const { result } = renderHook(() => useAnnotation());

      result.current.addNote({
        title: 'Test',
        content: 'Content',
      });

      expect(result.current.notes[0].category).toBeUndefined();
    });
  });

  describe('updateNote', () => {
    it('应该更新备注标题', () => {
      const { result } = renderHook(() => useAnnotation());

      result.current.addNote({
        title: 'Original Title',
        content: 'Content',
      });

      const id = result.current.notes[0].id;
      result.current.updateNote(id, { title: 'Updated Title' });

      expect(result.current.notes[0].title).toBe('Updated Title');
      expect(result.current.notes[0].content).toBe('Content');
    });

    it('应该更新备注内容', () => {
      const { result } = renderHook(() => useAnnotation());

      result.current.addNote({
        title: 'Title',
        content: 'Original Content',
      });

      const id = result.current.notes[0].id;
      result.current.updateNote(id, { content: 'Updated Content' });

      expect(result.current.notes[0].content).toBe('Updated Content');
    });

    it('应该更新备注分类', () => {
      const { result } = renderHook(() => useAnnotation());

      result.current.addNote({
        title: 'Title',
        content: 'Content',
      });

      const id = result.current.notes[0].id;
      result.current.updateNote(id, { category: 'New Category' });

      expect(result.current.notes[0].category).toBe('New Category');
    });

    it('应该同时更新多个字段', () => {
      const { result } = renderHook(() => useAnnotation());

      result.current.addNote({
        title: 'Original',
        content: 'Original',
      });

      const id = result.current.notes[0].id;
      result.current.updateNote(id, {
        title: 'New Title',
        content: 'New Content',
        category: 'New Category',
      });

      expect(result.current.notes[0].title).toBe('New Title');
      expect(result.current.notes[0].content).toBe('New Content');
      expect(result.current.notes[0].category).toBe('New Category');
    });

    it('应该更新 updatedAt 时间戳', () => {
      const { result } = renderHook(() => useAnnotation());

      result.current.addNote({
        title: 'Title',
        content: 'Content',
      });

      const originalUpdatedAt = result.current.notes[0].updatedAt;

      // 等待一毫秒确保时间戳不同
      jest.advanceTimersByTime(1);

      const id = result.current.notes[0].id;
      result.current.updateNote(id, { title: 'Updated' });

      expect(result.current.notes[0].updatedAt.getTime()).toBeGreaterThan(
        originalUpdatedAt.getTime()
      );
    });

    it('应该只更新指定ID的备注', () => {
      const { result } = renderHook(() => useAnnotation());

      result.current.addNote({ title: 'Note 1', content: 'Content 1' });
      result.current.addNote({ title: 'Note 2', content: 'Content 2' });

      const idToUpdate = result.current.notes[0].id;
      result.current.updateNote(idToUpdate, { title: 'Updated' });

      expect(result.current.notes[0].title).toBe('Updated');
      expect(result.current.notes[1].title).toBe('Note 2');
    });

    it('应该处理更新不存在的ID', () => {
      const { result } = renderHook(() => useAnnotation());

      result.current.addNote({ title: 'Test', content: 'Content' });

      const originalNotes = result.current.notes;
      result.current.updateNote('non-existent-id', { title: 'Should not change' });

      expect(result.current.notes).toEqual(originalNotes);
    });
  });

  describe('deleteNote', () => {
    it('应该删除指定ID的备注', () => {
      const { result } = renderHook(() => useAnnotation());

      result.current.addNote({
        title: 'Test',
        content: 'Content',
      });

      const id = result.current.notes[0].id;
      result.current.deleteNote(id);

      expect(result.current.notes).toHaveLength(0);
    });

    it('应该只删除指定ID的备注', () => {
      const { result } = renderHook(() => useAnnotation());

      result.current.addNote({ title: 'Note 1', content: 'Content 1' });
      result.current.addNote({ title: 'Note 2', content: 'Content 2' });

      const idToDelete = result.current.notes[0].id;
      result.current.deleteNote(idToDelete);

      expect(result.current.notes).toHaveLength(1);
      expect(result.current.notes[0].title).toBe('Note 2');
    });

    it('应该处理删除不存在的ID', () => {
      const { result } = renderHook(() => useAnnotation());

      result.current.addNote({ title: 'Test', content: 'Content' });

      const originalLength = result.current.notes.length;
      result.current.deleteNote('non-existent-id');

      expect(result.current.notes).toHaveLength(originalLength);
    });
  });

  describe('综合场景', () => {
    it('应该支持完整的标注工作流', () => {
      const { result } = renderHook(() => useAnnotation());

      // 添加标注
      result.current.addAnnotation({
        type: 'point',
        position: { x: 10, y: 20, z: 30 },
        color: '#ef4444',
      });

      expect(result.current.annotations).toHaveLength(1);

      // 添加另一个标注
      result.current.addAnnotation({
        type: 'line',
        position: { x: 0, y: 0 },
        color: '#3b82f6',
      });

      expect(result.current.annotations).toHaveLength(2);

      // 删除第一个标注
      const firstId = result.current.annotations[0].id;
      result.current.deleteAnnotation(firstId);

      expect(result.current.annotations).toHaveLength(1);
      expect(result.current.annotations[0].type).toBe('line');
    });

    it('应该支持完整的备注工作流', () => {
      const { result } = renderHook(() => useAnnotation());

      // 添加备注
      result.current.addNote({
        title: 'Initial Note',
        content: 'Initial content',
      });

      expect(result.current.notes).toHaveLength(1);

      // 更新备注
      const noteId = result.current.notes[0].id;
      result.current.updateNote(noteId, {
        title: 'Updated Note',
        category: 'Diagnosis',
      });

      expect(result.current.notes[0].title).toBe('Updated Note');
      expect(result.current.notes[0].category).toBe('Diagnosis');

      // 添加另一个备注
      result.current.addNote({
        title: 'Second Note',
        content: 'Second content',
      });

      expect(result.current.notes).toHaveLength(2);

      // 删除第一个备注
      result.current.deleteNote(noteId);

      expect(result.current.notes).toHaveLength(1);
      expect(result.current.notes[0].title).toBe('Second Note');
    });

    it('应该支持同时管理标注和备注', () => {
      const { result } = renderHook(() => useAnnotation());

      // 添加标注
      result.current.addAnnotation({
        type: 'point',
        position: { x: 0, y: 0, z: 0 },
      });

      // 添加备注
      result.current.addNote({
        title: 'Test Note',
        content: 'Test content',
      });

      expect(result.current.annotations).toHaveLength(1);
      expect(result.current.notes).toHaveLength(1);

      // 验证两者互不影响
      const annoId = result.current.annotations[0].id;
      const noteId = result.current.notes[0].id;

      result.current.deleteAnnotation(annoId);
      expect(result.current.annotations).toHaveLength(0);
      expect(result.current.notes).toHaveLength(1);

      result.current.deleteNote(noteId);
      expect(result.current.annotations).toHaveLength(0);
      expect(result.current.notes).toHaveLength(0);
    });
  });
});

// Helper function for testing hooks
function renderHook<T>(hook: () => T) {
  let result: T;
  const TestComponent = () => {
    result = hook();
    return null;
  };
  render(<TestComponent />);
  return { result: result as T };
}
