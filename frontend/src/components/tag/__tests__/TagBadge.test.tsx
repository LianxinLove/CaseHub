/**
 * TagBadge 组件单元测试
 */

import { render, screen, fireEvent } from '@testing-library/react';
import { TagBadge, TagBadgeList } from '../TagBadge';
import type { Tag } from '@/types/tag.types';

// Mock lucide-react icons
jest.mock('lucide-react', () => ({
  X: ({ className }: { className?: string }) => (
    <span data-testid="x-icon" className={className} />
  ),
}));

// Mock cn utility
jest.mock('@/utils', () => ({
  cn: (...classes: (string | boolean | undefined | null)[]) => {
    return classes.filter(Boolean).join(' ');
  },
}));

describe('TagBadge', () => {
  const mockTag: Tag = {
    id: 'tag-1',
    name: '测试标签',
    color: '#ef4444',
    category: 'custom',
    createdAt: '2024-01-15T10:00:00Z',
  };

  describe('基础渲染', () => {
    it('应该正确渲染标签名称', () => {
      render(<TagBadge tag={mockTag} />);
      expect(screen.getByText('测试标签')).toBeInTheDocument();
    });

    it('应该应用正确的颜色样式', () => {
      const { container } = render(<TagBadge tag={mockTag} />);
      const badge = container.querySelector('span');
      expect(badge).toHaveStyle({
        backgroundColor: '#ef444420',
        color: '#ef4444',
        border: '1px solid #ef444440',
      });
    });

    it('应该支持不同尺寸', () => {
      const { container: smContainer } = render(<TagBadge tag={mockTag} size="sm" />);
      const { container: mdContainer } = render(<TagBadge tag={mockTag} size="md" />);
      const { container: lgContainer } = render(<TagBadge tag={mockTag} size="lg" />);

      expect(smContainer.querySelector('span')).toHaveClass('text-xs');
      expect(mdContainer.querySelector('span')).toHaveClass('text-sm');
      expect(lgContainer.querySelector('span')).toHaveClass('text-base');
    });
  });

  describe('可移除标签', () => {
    it('当 removable=true 时应该显示移除按钮', () => {
      render(<TagBadge tag={mockTag} removable onRemove={jest.fn()} />);
      expect(screen.getByTestId('x-icon')).toBeInTheDocument();
    });

    it('点击移除按钮应该调用 onRemove 回调', () => {
      const onRemove = jest.fn();
      render(<TagBadge tag={mockTag} removable onRemove={onRemove} />);

      const removeButton = screen.getByTestId('x-icon').closest('button');
      fireEvent.click(removeButton!);

      expect(onRemove).toHaveBeenCalledTimes(1);
    });

    it('点击移除按钮应该阻止事件冒泡', () => {
      const onRemove = jest.fn();
      const onClick = jest.fn();

      render(
        <div onClick={onClick}>
          <TagBadge tag={mockTag} removable onRemove={onRemove} />
        </div>
      );

      const removeButton = screen.getByTestId('x-icon').closest('button');
      fireEvent.click(removeButton!, { bubbles: true });

      expect(onRemove).toHaveBeenCalledTimes(1);
      expect(onClick).not.toHaveBeenCalled();
    });
  });

  describe('自定义样式', () => {
    it('应该支持自定义 className', () => {
      const { container } = render(
        <TagBadge tag={mockTag} className="custom-class" />
      );
      const badge = container.querySelector('span');
      expect(badge).toHaveClass('custom-class');
    });
  });
});

describe('TagBadgeList', () => {
  const mockTags: Tag[] = [
    {
      id: 'tag-1',
      name: '标签1',
      color: '#ef4444',
      category: 'custom',
      createdAt: '2024-01-15T10:00:00Z',
    },
    {
      id: 'tag-2',
      name: '标签2',
      color: '#22c55e',
      category: 'predefined',
      createdAt: '2024-01-15T10:00:00Z',
    },
  ];

  describe('列表渲染', () => {
    it('应该渲染所有标签', () => {
      render(<TagBadgeList tags={mockTags} />);
      expect(screen.getByText('标签1')).toBeInTheDocument();
      expect(screen.getByText('标签2')).toBeInTheDocument();
    });

    it('应该显示空状态当没有标签时', () => {
      render(<TagBadgeList tags={[]} />);
      expect(screen.getByText('暂无标签')).toBeInTheDocument();
    });
  });

  describe('maxDisplay 限制', () => {
    it('应该限制显示的标签数量', () => {
      render(<TagBadgeList tags={mockTags} maxDisplay={1} />);
      expect(screen.getByText('标签1')).toBeInTheDocument();
      expect(screen.queryByText('标签2')).not.toBeInTheDocument();
    });

    it('应该显示剩余标签数量', () => {
      render(<TagBadgeList tags={mockTags} maxDisplay={1} />);
      expect(screen.getByText('+1')).toBeInTheDocument();
    });
  });

  describe('可移除标签列表', () => {
    it('所有标签应该支持移除', () => {
      const onRemove = jest.fn();
      render(<TagBadgeList tags={mockTags} removable onRemove={onRemove} />);

      const removeButtons = screen.getAllByTestId('x-icon');
      expect(removeButtons).toHaveLength(2);
    });

    it('点击移除应该调用正确的回调', () => {
      const onRemove = jest.fn();
      render(<TagBadgeList tags={mockTags} removable onRemove={onRemove} />);

      const removeButtons = screen.getAllByTestId('x-icon');
      fireEvent.click(removeButtons[0].closest('button')!);

      expect(onRemove).toHaveBeenCalledWith('tag-1');
    });
  });

  describe('自定义样式', () => {
    it('应该支持自定义 className', () => {
      const { container } = render(
        <TagBadgeList tags={mockTags} className="custom-class" />
      );
      const wrapper = container.firstChild as HTMLElement;
      expect(wrapper).toHaveClass('custom-class');
    });
  });
});
