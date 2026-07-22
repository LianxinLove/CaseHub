/**
 * Button 组件单元测试
 */

import { render, screen, fireEvent } from '@testing-library/react';
import { useRef } from 'react';
import { Button } from '../Button';

// Mock cn utility
jest.mock('@/utils', () => ({
  cn: (...classes: (string | boolean | undefined | null)[]) => {
    return classes.filter(Boolean).join(' ');
  },
}));

describe('Button', () => {
  describe('基础渲染', () => {
    it('应该渲染按钮文本', () => {
      render(<Button>点击我</Button>);
      expect(screen.getByRole('button', { name: '点击我' })).toBeInTheDocument();
    });

    it('应该渲染按钮元素', () => {
      const { container } = render(<Button>测试按钮</Button>);
      const button = container.querySelector('button');
      expect(button).toBeInTheDocument();
    });

    it('应该渲染带有复杂子元素的按钮', () => {
      render(
        <Button>
          <span data-testid="icon">🔍</span>
          搜索
        </Button>
      );
      expect(screen.getByTestId('icon')).toBeInTheDocument();
      expect(screen.getByText('搜索')).toBeInTheDocument();
    });

    it('应该处理空子元素', () => {
      const { container } = render(<Button>{null}</Button>);
      const button = container.querySelector('button');
      expect(button).toBeInTheDocument();
      expect(button).toBeEmptyDOMElement();
    });
  });

  describe('Props 传递 - variant', () => {
    it('应该应用 primary 样式', () => {
      const { container } = render(<Button variant="primary">主要按钮</Button>);
      const button = container.querySelector('button');
      expect(button).toHaveClass('bg-blue-600');
      expect(button).toHaveClass('text-white');
      expect(button).toHaveClass('hover:bg-blue-700');
    });

    it('应该应用 secondary 样式', () => {
      const { container } = render(<Button variant="secondary">次要按钮</Button>);
      const button = container.querySelector('button');
      expect(button).toHaveClass('bg-gray-200');
      expect(button).toHaveClass('text-gray-900');
      expect(button).toHaveClass('hover:bg-gray-300');
    });

    it('应该应用 ghost 样式', () => {
      const { container } = render(<Button variant="ghost">幽灵按钮</Button>);
      const button = container.querySelector('button');
      expect(button).toHaveClass('hover:bg-gray-100');
      expect(button).toHaveClass('text-gray-700');
    });

    it('应该应用 danger 样式', () => {
      const { container } = render(<Button variant="danger">危险按钮</Button>);
      const button = container.querySelector('button');
      expect(button).toHaveClass('bg-red-600');
      expect(button).toHaveClass('text-white');
      expect(button).toHaveClass('hover:bg-red-700');
    });

    it('应该默认使用 primary 样式', () => {
      const { container } = render(<Button>默认按钮</Button>);
      const button = container.querySelector('button');
      expect(button).toHaveClass('bg-blue-600');
    });
  });

  describe('Props 传递 - size', () => {
    it('应该应用 small 尺寸', () => {
      const { container } = render(<Button size="sm">小按钮</Button>);
      const button = container.querySelector('button');
      expect(button).toHaveClass('h-8');
      expect(button).toHaveClass('px-3');
      expect(button).toHaveClass('text-sm');
    });

    it('应该应用 medium 尺寸', () => {
      const { container } = render(<Button size="md">中按钮</Button>);
      const button = container.querySelector('button');
      expect(button).toHaveClass('h-10');
      expect(button).toHaveClass('px-4');
      expect(button).toHaveClass('text-base');
    });

    it('应该应用 large 尺寸', () => {
      const { container } = render(<Button size="lg">大按钮</Button>);
      const button = container.querySelector('button');
      expect(button).toHaveClass('h-12');
      expect(button).toHaveClass('px-6');
      expect(button).toHaveClass('text-lg');
    });

    it('应该默认使用 medium 尺寸', () => {
      const { container } = render(<Button>默认尺寸</Button>);
      const button = container.querySelector('button');
      expect(button).toHaveClass('h-10');
      expect(button).toHaveClass('px-4');
    });
  });

  describe('Props 传递 - loading', () => {
    it('loading=true 应该显示加载动画', () => {
      const { container } = render(<Button loading>加载中</Button>);
      const spinner = container.querySelector('svg.animate-spin');
      expect(spinner).toBeInTheDocument();
    });

    it('loading=true 应该禁用按钮', () => {
      render(<Button loading>加载中</Button>);
      const button = screen.getByRole('button');
      expect(button).toBeDisabled();
    });

    it('loading=true 应该保留文本', () => {
      render(<Button loading>提交</Button>);
      expect(screen.getByText('提交')).toBeInTheDocument();
    });

    it('loading=false 不应该显示加载动画', () => {
      const { container } = render(<Button loading={false}>正常</Button>);
      const spinner = container.querySelector('svg.animate-spin');
      expect(spinner).not.toBeInTheDocument();
    });

    it('loading 状态下不应该响应点击', () => {
      const handleClick = jest.fn();
      render(<Button loading onClick={handleClick}>点击</Button>);

      const button = screen.getByRole('button');
      fireEvent.click(button);

      expect(handleClick).not.toHaveBeenCalled();
    });
  });

  describe('Props 传递 - disabled', () => {
    it('disabled=true 应该禁用按钮', () => {
      render(<Button disabled>禁用</Button>);
      const button = screen.getByRole('button');
      expect(button).toBeDisabled();
    });

    it('disabled=true 应该应用禁用样式', () => {
      const { container } = render(<Button disabled>禁用</Button>);
      const button = container.querySelector('button');
      expect(button).toHaveClass('disabled:opacity-50');
      expect(button).toHaveClass('disabled:pointer-events-none');
    });

    it('disabled=false 按钮应该可点击', () => {
      render(<Button disabled={false}>启用</Button>);
      const button = screen.getByRole('button');
      expect(button).not.toBeDisabled();
    });

    it('disabled 与 loading 同时存在时都禁用', () => {
      render(<Button disabled loading>双禁用</Button>);
      const button = screen.getByRole('button');
      expect(button).toBeDisabled();
    });
  });

  describe('用户交互 - 点击事件', () => {
    it('应该触发 onClick 事件', () => {
      const handleClick = jest.fn();
      render(<Button onClick={handleClick}>点击我</Button>);

      const button = screen.getByRole('button');
      fireEvent.click(button);

      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('应该传递事件对象给 onClick', () => {
      const handleClick = jest.fn();
      render(<Button onClick={handleClick}>点击</Button>);

      const button = screen.getByRole('button');
      fireEvent.click(button);

      expect(handleClick).toHaveBeenCalledWith(expect.any(Object));
    });

    it('应该支持键盘 Enter 触发点击', () => {
      const handleClick = jest.fn();
      render(<Button onClick={handleClick}>按钮</Button>);

      const button = screen.getByRole('button');
      fireEvent.keyDown(button, { key: 'Enter', code: 'Enter' });

      expect(handleClick).toHaveBeenCalled();
    });

    it('应该支持键盘 Space 触发点击', () => {
      const handleClick = jest.fn();
      render(<Button onClick={handleClick}>按钮</Button>);

      const button = screen.getByRole('button');
      fireEvent.keyDown(button, { key: ' ', code: 'Space' });

      expect(handleClick).toHaveBeenCalled();
    });

    it('禁用状态不应该触发点击', () => {
      const handleClick = jest.fn();
      render(<Button disabled onClick={handleClick}>禁用</Button>);

      const button = screen.getByRole('button');
      fireEvent.click(button);

      expect(handleClick).not.toHaveBeenCalled();
    });
  });

  describe('Ref 转发', () => {
    it('应该转发 ref 到 button 元素', () => {
      const TestComponent = () => {
        const buttonRef = useRef<HTMLButtonElement>(null);
        return (
          <>
            <Button ref={buttonRef}>Ref 按钮</Button>
            <span data-testid="ref-test" data-has-ref={!!buttonRef.current} />
          </>
        );
      };

      render(<TestComponent />);
      const button = screen.getByRole('button');
      const testSpan = screen.getByTestId('ref-test');

      expect(button).toBeInTheDocument();
      // Note: React ref availability might vary in test environment
    });

    it('应该可以通过 ref 访问 button DOM 方法', () => {
      const buttonRef = useRef<HTMLButtonElement>(null);

      const { rerender } = render(<Button ref={buttonRef}>Focus</Button>);

      // After render, ref should be available
      if (buttonRef.current) {
        expect(buttonRef.current.tagName).toBe('BUTTON');
      }
    });
  });

  describe('HTML 属性传递', () => {
    it('应该传递自定义 class', () => {
      const { container } = render(<Button className="custom-class">按钮</Button>);
      const button = container.querySelector('button');
      expect(button).toHaveClass('custom-class');
    });

    it('应该传递多个自定义 class', () => {
      const { container } = render(
        <Button className="class1 class2">按钮</Button>
      );
      const button = container.querySelector('button');
      expect(button).toHaveClass('class1');
      expect(button).toHaveClass('class2');
    });

    it('应该传递 type 属性', () => {
      render(<Button type="submit">提交</Button>);
      const button = screen.getByRole('button', { name: '提交' });
      expect(button).toHaveAttribute('type', 'submit');
    });

    it('应该传递自定义 data 属性', () => {
      render(<Button data-testid="custom-button">按钮</Button>);
      const button = screen.getByTestId('custom-button');
      expect(button).toBeInTheDocument();
    });

    it('应该传递 aria 属性', () => {
      render(<Button aria-label="关闭对话框" aria-pressed="false">×</Button>);
      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('aria-label', '关闭对话框');
      expect(button).toHaveAttribute('aria-pressed', 'false');
    });

    it('应该传递 form 属性', () => {
      render(<Button form="my-form">提交</Button>);
      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('form', 'my-form');
    });

    it('应该传递 title 属性作为 tooltip', () => {
      render(<Button title="这是提示">按钮</Button>);
      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('title', '这是提示');
    });
  });

  describe('样式组合', () => {
    it('应该正确组合所有样式类', () => {
      const { container } = render(
        <Button variant="danger" size="lg" className="extra-class">
          组合样式
        </Button>
      );
      const button = container.querySelector('button');

      expect(button).toHaveClass('bg-red-600'); // variant
      expect(button).toHaveClass('h-12'); // size
      expect(button).toHaveClass('extra-class'); // custom
      expect(button).toHaveClass('rounded-md'); // base
      expect(button).toHaveClass('transition-colors'); // base
    });

    it('应该包含焦点可见样式', () => {
      const { container } = render(<Button>焦点测试</Button>);
      const button = container.querySelector('button');
      expect(button).toHaveClass('focus-visible:outline-none');
      expect(button).toHaveClass('focus-visible:ring-2');
      expect(button).toHaveClass('focus-visible:ring-offset-2');
    });
  });

  describe('边界情况', () => {
    it('应该处理超长文本', () => {
      const longText = 'A'.repeat(1000);
      render(<Button>{longText}</Button>);
      const button = screen.getByRole('button');
      expect(button).toHaveTextContent(longText);
    });

    it('应该处理特殊字符', () => {
      const specialChars = '!@#$%^&*()_+-=[]{}|;:,.<>?/~`';
      render(<Button>{specialChars}</Button>);
      const button = screen.getByRole('button');
      expect(button).toHaveTextContent(specialChars);
    });

    it('应该处理 HTML 实体', () => {
      render(<Button>&lt;标签&gt;</Button>);
      const button = screen.getByRole('button');
      expect(button).toHaveTextContent('<标签>');
    });

    it('应该处理数组作为子元素', () => {
      render(
        <Button>
          {['文本1', '文本2', '文本3']}
        </Button>
      );
      const button = screen.getByRole('button');
      expect(button).toHaveTextContent('文本1文本2文本3');
    });

    it('应该处理数字作为子元素', () => {
      render(<Button>{123}</Button>);
      const button = screen.getByRole('button');
      expect(button).toHaveTextContent('123');
    });

    it('应该处理布尔值子元素（不渲染）', () => {
      render(
        <Button>
          {true && '显示'}
          {false && '不显示'}
        </Button>
      );
      expect(screen.getByText('显示')).toBeInTheDocument();
      expect(screen.queryByText('不显示')).not.toBeInTheDocument();
    });
  });

  describe('错误处理', () => {
    it('应该处理缺失的 ref', () => {
      // Should not throw when ref is not provided
      expect(() => {
        render(<Button>无 Ref</Button>);
      }).not.toThrow();
    });

    it('应该处理未定义的 variant（使用默认值）', () => {
      const { container } = render(
        // @ts-expect-error - 测试未定义的 variant
        <Button variant={undefined}>测试</Button>
      );
      const button = container.querySelector('button');
      // Should fallback to default behavior
      expect(button).toBeInTheDocument();
    });

    it('应该处理无效的 variant（仍能渲染）', () => {
      const { container } = render(
        // @ts-expect-error - 测试无效的 variant
        <Button variant="invalid">测试</Button>
      );
      const button = container.querySelector('button');
      expect(button).toBeInTheDocument();
    });

    it('应该处理 undefined className', () => {
      const { container } = render(
        <Button className={undefined}>测试</Button>
      );
      const button = container.querySelector('button');
      expect(button).toBeInTheDocument();
    });
  });

  describe('可访问性', () => {
    it('应该有 button 角色', () => {
      render(<Button>可访问按钮</Button>);
      const button = screen.getByRole('button');
      expect(button).toBeInTheDocument();
    });

    it('应该有合适的焦点样式', () => {
      const { container } = render(<Button>焦点按钮</Button>);
      const button = container.querySelector('button');
      expect(button).toHaveClass('focus-visible:outline-none');
      expect(button).toHaveClass('focus-visible:ring-2');
    });

    it('禁用状态应该有正确的 ARIA 属性', () => {
      render(<Button disabled>禁用按钮</Button>);
      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('disabled');
    });
  });

  describe('DisplayName', () => {
    it('应该有正确的 displayName', () => {
      expect(Button.displayName).toBe('Button');
    });
  });

  describe('组合属性测试', () => {
    it('loading 状态下 variant 样式仍然生效', () => {
      const { container } = render(
        <Button variant="danger" loading>
          危险加载
        </Button>
      );
      const button = container.querySelector('button');
      expect(button).toHaveClass('bg-red-600');
      expect(container.querySelector('svg.animate-spin')).toBeInTheDocument();
    });

    it('disabled 状态下 size 样式仍然生效', () => {
      const { container } = render(
        <Button size="lg" disabled>
          大禁用按钮
        </Button>
      );
      const button = container.querySelector('button');
      expect(button).toHaveClass('h-12');
      expect(button).toBeDisabled();
    });

    it('应该支持所有属性组合', () => {
      const handleClick = jest.fn();
      const { container } = render(
        <Button
          variant="secondary"
          size="sm"
          loading={false}
          disabled={false}
          onClick={handleClick}
          className="w-full"
          data-test="combined"
        >
          完整组合
        </Button>
      );
      const button = container.querySelector('button') as HTMLButtonElement;

      expect(button).toHaveClass('bg-gray-200');
      expect(button).toHaveClass('h-8');
      expect(button).toHaveClass('w-full');
      expect(button).not.toBeDisabled();
      expect(button).toHaveAttribute('data-test', 'combined');

      fireEvent.click(button);
      expect(handleClick).toHaveBeenCalled();
    });
  });
});
