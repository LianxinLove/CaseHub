/**
 * EmptyState 组件单元测试
 */

import { render, screen } from '@testing-library/react';
import { EmptyState } from '../EmptyState';

// Mock lucide-react icons
jest.mock('lucide-react', () => ({
  FolderOpen: ({ className }: { className?: string }) => (
    <span data-testid="folder-icon" className={className} />
  ),
}));

// Mock cn utility
jest.mock('@/utils', () => ({
  cn: (...classes: (string | boolean | undefined | null)[]) => {
    return classes.filter(Boolean).join(' ');
  },
}));

describe('EmptyState', () => {
  describe('基础渲染', () => {
    it('应该渲染默认标题和描述', () => {
      render(<EmptyState />);

      expect(screen.getByText('暂无数据')).toBeInTheDocument();
      expect(screen.getByText('这里还没有任何内容')).toBeInTheDocument();
    });

    it('应该渲染自定义标题', () => {
      render(<EmptyState title="没有找到相关病例" />);

      expect(screen.getByText('没有找到相关病例')).toBeInTheDocument();
    });

    it('应该渲染自定义描述', () => {
      render(<EmptyState description="请尝试调整搜索条件" />);

      expect(screen.getByText('请尝试调整搜索条件')).toBeInTheDocument();
    });

    it('应该同时渲染自定义标题和描述', () => {
      render(
        <EmptyState
          title="暂无评审记录"
          description="该病例还没有任何评审记录"
        />
      );

      expect(screen.getByText('暂无评审记录')).toBeInTheDocument();
      expect(
        screen.getByText('该病例还没有任何评审记录')
      ).toBeInTheDocument();
    });

    it('应该渲染文件夹图标', () => {
      render(<EmptyState />);

      expect(screen.getByTestId('folder-icon')).toBeInTheDocument();
    });
  });

  describe('Action 按钮', () => {
    it('不传 action 时不应该渲染操作区域', () => {
      const { container } = render(<EmptyState />);

      // 检查是否没有额外的操作容器
      const actionContainer = container.querySelector('div > div > div');
      expect(actionContainer).toBeNull();
    });

    it('应该渲染 action 元素', () => {
      const actionButton = <button data-testid="create-btn">创建病例</button>;
      render(<EmptyState action={actionButton} />);

      expect(screen.getByTestId('create-btn')).toBeInTheDocument();
      expect(screen.getByText('创建病例')).toBeInTheDocument();
    });

    it('应该支持复杂的 action 元素', () => {
      const complexAction = (
        <div data-testid="complex-action">
          <button>创建</button>
          <button>导入</button>
        </div>
      );
      render(<EmptyState action={complexAction} />);

      expect(screen.getByTestId('complex-action')).toBeInTheDocument();
      expect(screen.getByText('创建')).toBeInTheDocument();
      expect(screen.getByText('导入')).toBeInTheDocument();
    });

    it('应该支持链接类型的 action', () => {
      const linkAction = (
        <a href="/cases/new" data-testid="link-action">
          前往创建
        </a>
      );
      render(<EmptyState action={linkAction} />);

      expect(screen.getByTestId('link-action')).toBeInTheDocument();
      expect(screen.getByText('前往创建')).toBeInTheDocument();
    });
  });

  describe('样式与类名', () => {
    it('应该应用默认样式类', () => {
      const { container } = render(<EmptyState />);

      const wrapper = container.firstChild as HTMLElement;
      expect(wrapper).toHaveClass('flex');
      expect(wrapper).toHaveClass('flex-col');
      expect(wrapper).toHaveClass('items-center');
      expect(wrapper).toHaveClass('justify-center');
    });

    it('应该应用自定义 className', () => {
      const { container } = render(<EmptyState className="custom-class" />);

      const wrapper = container.firstChild as HTMLElement;
      expect(wrapper).toHaveClass('custom-class');
    });

    it('应该合并多个 className', () => {
      const { container } = render(
        <EmptyState className="class1 class2" />
      );

      const wrapper = container.firstChild as HTMLElement;
      expect(wrapper).toHaveClass('class1');
      expect(wrapper).toHaveClass('class2');
    });

    it('图标容器应该有正确的样式', () => {
      const { container } = render(<EmptyState />);

      const iconContainer = container.querySelector(
        'div > div'
      ) as HTMLElement;
      expect(iconContainer).toHaveClass('rounded-full');
      expect(iconContainer).toHaveClass('bg-gray-100');
    });

    it('标题应该有正确的样式类', () => {
      const { container } = render(<EmptyState />);

      const title = screen.getByText('暂无数据');
      expect(title).toHaveClass('text-lg');
      expect(title).toHaveClass('font-medium');
    });

    it('描述应该有正确的样式类', () => {
      const description = screen.getByText('这里还没有任何内容');
      expect(description).toHaveClass('text-sm');
      expect(description).toHaveClass('text-gray-500');
    });
  });

  describe('边界情况', () => {
    it('应该处理空字符串标题', () => {
      render(<EmptyState title="" />);

      // 空字符串仍会被渲染，但内容为空
      const title = screen.getByText('');
      expect(title).toBeInTheDocument();
    });

    it('应该处理空字符串描述', () => {
      render(<EmptyState description="" />);

      const description = screen.getByText('');
      expect(description).toBeInTheDocument();
    });

    it('应该处理 null action', () => {
      const { container } = render(<EmptyState action={null} />);

      // 不应该渲染 action 区域
      const actionContainer = container.querySelector('div > div > div');
      expect(actionContainer).toBeNull();
    });

    it('应该处理 undefined action', () => {
      const { container } = render(<EmptyState action={undefined} />);

      // 不应该渲染 action 区域
      const actionContainer = container.querySelector('div > div > div');
      expect(actionContainer).toBeNull();
    });

    it('应该处理非常长的标题文本', () => {
      const longTitle = '这是一个非常非常非常非常非常非常非常非常长的标题文本用于测试边界情况';
      render(<EmptyState title={longTitle} />);

      expect(screen.getByText(longTitle)).toBeInTheDocument();
    });

    it('应该处理非常长的描述文本', () => {
      const longDescription =
        '这是一个非常非常非常非常非常非常非常非常长的描述文本用于测试边界情况，确保组件能够正确显示较长的描述内容而不出现布局问题。';
      render(<EmptyState description={longDescription} />);

      expect(screen.getByText(longDescription)).toBeInTheDocument();
    });

    it('应该处理特殊字符', () => {
      const specialTitle = '测试 <script>alert("xss")</script> 标题';
      render(<EmptyState title={specialTitle} />);

      // 应该转义 HTML，显示纯文本
      expect(screen.getByText(specialTitle)).toBeInTheDocument();
      expect(screen.queryByText(/alert/)).not.toBeInTheDocument();
    });

    it('应该处理包含 HTML 实体的文本', () => {
      const textWithEntities = '测试 &lt;tag&gt; 和 &amp; 符号';
      render(<EmptyState title={textWithEntities} />);

      expect(screen.getByText(textWithEntities)).toBeInTheDocument();
    });
  });

  describe('可访问性', () => {
    it('标题应该是 h3 标签', () => {
      const { container } = render(<EmptyState />);

      const heading = container.querySelector('h3');
      expect(heading).toBeInTheDocument();
      expect(heading).toHaveTextContent('暂无数据');
    });

    it('描述应该是 p 标签', () => {
      const description = screen.getByText('这里还没有任何内容');
      expect(description.tagName).toBe('P');
    });

    it('应该有正确的文本层级结构', () => {
      const { container } = render(<EmptyState />);

      // 验证 DOM 结构：div > div(icon) + h3 + p
      const mainContainer = container.firstChild as HTMLElement;
      expect(mainContainer?.childNodes).toHaveLength(3); // icon, h3, p (no action)
    });
  });

  describe('组合测试', () => {
    it('应该完整渲染所有元素', () => {
      const actionButton = <button data-testid="action-btn">操作</button>;
      const { container } = render(
        <EmptyState
          title="组合测试标题"
          description="组合测试描述"
          action={actionButton}
          className="test-wrapper"
        />
      );

      expect(screen.getByText('组合测试标题')).toBeInTheDocument();
      expect(screen.getByText('组合测试描述')).toBeInTheDocument();
      expect(screen.getByTestId('folder-icon')).toBeInTheDocument();
      expect(screen.getByTestId('action-btn')).toBeInTheDocument();
      expect(container.firstChild).toHaveClass('test-wrapper');
    });

    it('应该正确处理所有可选属性为空的情况', () => {
      const { container } = render(
        <EmptyState
          title=""
          description=""
          action={null}
          className=""
        />
      );

      expect(container.firstChild).toBeInTheDocument();
      expect(screen.getByTestId('folder-icon')).toBeInTheDocument();
    });
  });

  describe('常见使用场景', () => {
    it('应该正确显示病例列表为空的状态', () => {
      render(
        <EmptyState
          title="暂无病例"
          description="还没有创建任何病例，点击下方按钮开始创建"
          action={<button data-testid="create-case">创建病例</button>}
        />
      );

      expect(screen.getByText('暂无病例')).toBeInTheDocument();
      expect(
        screen.getByText('还没有创建任何病例，点击下方按钮开始创建')
      ).toBeInTheDocument();
      expect(screen.getByTestId('create-case')).toBeInTheDocument();
    });

    it('应该正确显示搜索无结果的状态', () => {
      render(
        <EmptyState
          title="未找到匹配的结果"
          description="尝试使用其他关键词搜索"
          action={<button data-testid="clear-search">清除搜索</button>}
        />
      );

      expect(screen.getByText('未找到匹配的结果')).toBeInTheDocument();
      expect(screen.getByText('尝试使用其他关键词搜索')).toBeInTheDocument();
      expect(screen.getByTestId('clear-search')).toBeInTheDocument();
    });

    it('应该正确显示素材为空的状态', () => {
      render(
        <EmptyState
          title="暂无素材"
          description="该病例还没有上传任何影像资料或 3D 模型"
          action={<button data-testid="upload-asset">上传素材</button>}
        />
      );

      expect(screen.getByText('暂无素材')).toBeInTheDocument();
      expect(
        screen.getByText('该病例还没有上传任何影像资料或 3D 模型')
      ).toBeInTheDocument();
      expect(screen.getByTestId('upload-asset')).toBeInTheDocument();
    });
  });
});
