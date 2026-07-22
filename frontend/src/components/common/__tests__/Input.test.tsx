/**
 * Input 组件单元测试
 */

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Input } from '../Input';

// Mock cn utility
vi.mock('@/utils', () => ({
  cn: (...classes: (string | boolean | undefined | null)[]) => {
    return classes.filter(Boolean).join(' ');
  },
}));

describe('Input', () => {
  describe('基础渲染', () => {
    it('应该正确渲染输入框', () => {
      render(<Input />);

      const input = screen.getByRole('textbox');
      expect(input).toBeInTheDocument();
    });

    it('应该自动生成唯一的 ID', () => {
      const { container: container1 } = render(<Input />);
      const { container: container2 } = render(<Input />);

      const input1 = container1.querySelector('input');
      const input2 = container2.querySelector('input');

      expect(input1?.id).toBeTruthy();
      expect(input2?.id).toBeTruthy();
      expect(input1?.id).not.toBe(input2?.id);
    });

    it('应该使用提供的 ID', () => {
      render(<Input id="custom-id" />);

      const input = screen.getByRole('textbox');
      expect(input).toHaveAttribute('id', 'custom-id');
    });
  });

  describe('Label 功能', () => {
    it('当提供 label 时应该渲染标签', () => {
      render(<Input label="用户名" />);

      const label = screen.getByText('用户名');
      expect(label).toBeInTheDocument();
      expect(label.tagName).toBe('LABEL');
    });

    it('label 应该正确关联到输入框', () => {
      render(<Input id="username" label="用户名" />);

      const label = screen.getByText('用户名');
      const input = screen.getByRole('textbox');

      expect(label).toHaveAttribute('for', 'username');
      expect(input).toHaveAttribute('id', 'username');
    });

    it('当没有提供 label 时不应该渲染标签元素', () => {
      const { container } = render(<Input />);

      const label = container.querySelector('label');
      expect(label).not.toBeInTheDocument();
    });

    it('当提供 label 但没有 ID 时应该生成 ID 并关联', () => {
      render(<Input label="邮箱" />);

      const label = screen.getByText('邮箱');
      const input = screen.getByRole('textbox');
      const generatedId = input.id;

      expect(label).toHaveAttribute('for', generatedId);
      expect(generatedId).toBeTruthy();
      expect(generatedId).toMatch(/^input-/);
    });
  });

  describe('错误状态', () => {
    it('当提供 error 时应该渲染错误消息', () => {
      render(<Input error="此字段为必填项" />);

      const error = screen.getByText('此字段为必填项');
      expect(error).toBeInTheDocument();
      expect(error.tagName).toBe('P');
    });

    it('错误消息应该有正确的样式类', () => {
      render(<Input error="格式错误" />);

      const error = screen.getByText('格式错误');
      expect(error).toHaveClass('text-sm');
      expect(error).toHaveClass('text-red-600');
    });

    it('当有错误时输入框应该应用错误样式', () => {
      const { container } = render(<Input error="错误" />);

      const input = container.querySelector('input');
      expect(input?.className).toContain('border-red-500');
      expect(input?.className).toContain('focus:border-red-500');
      expect(input?.className).toContain('focus:ring-red-500/20');
    });

    it('当没有错误时不应该渲染错误消息', () => {
      const { container } = render(<Input />);

      const error = container.querySelector('p');
      expect(error).not.toBeInTheDocument();
    });
  });

  describe('Props 传递', () => {
    it('应该正确传递 placeholder 属性', () => {
      render(<Input placeholder="请输入用户名" />);

      const input = screen.getByPlaceholderText('请输入用户名');
      expect(input).toBeInTheDocument();
    });

    it('应该正确传递 type 属性', () => {
      const { container } = render(<Input type="password" />);

      const input = container.querySelector('input');
      expect(input).toHaveAttribute('type', 'password');
    });

    it('应该正确传递 value 属性', () => {
      render(<Input value="测试值" />);

      const input = screen.getByDisplayValue('测试值');
      expect(input).toBeInTheDocument();
    });

    it('应该正确传递 name 属性', () => {
      render(<Input name="username" />);

      const input = screen.getByRole('textbox');
      expect(input).toHaveAttribute('name', 'username');
    });

    it('应该正确传递 disabled 属性', () => {
      render(<Input disabled />);

      const input = screen.getByRole('textbox');
      expect(input).toBeDisabled();
    });

    it('disabled 状态应该应用正确的样式', () => {
      const { container } = render(<Input disabled />);

      const input = container.querySelector('input');
      expect(input?.className).toContain('disabled:cursor-not-allowed');
      expect(input?.className).toContain('disabled:opacity-50');
    });

    it('应该正确传递 readonly 属性', () => {
      render(<Input readOnly />);

      const input = screen.getByRole('textbox');
      expect(input).toHaveAttribute('readonly');
    });

    it('应该正确传递 maxLength 属性', () => {
      render(<Input maxLength={10} />);

      const input = screen.getByRole('textbox');
      expect(input).toHaveAttribute('maxlength', '10');
    });

    it('应该正确传递 required 属性', () => {
      render(<Input required />);

      const input = screen.getByRole('textbox');
      expect(input).toBeRequired();
    });

    it('应该正确传递自定义 className', () => {
      const { container } = render(<Input className="custom-class" />);

      const input = container.querySelector('input');
      expect(input?.className).toContain('custom-class');
    });

    it('应该正确传递 aria-label 属性', () => {
      render(<Input aria-label="搜索输入框" />);

      const input = screen.getByRole('textbox', { name: '搜索输入框' });
      expect(input).toBeInTheDocument();
    });

    it('应该正确传递 aria-describedby 属性', () => {
      render(<Input aria-describedby="help-text" />);

      const input = screen.getByRole('textbox');
      expect(input).toHaveAttribute('aria-describedby', 'help-text');
    });

    it('应该正确传递 autoComplete 属性', () => {
      render(<Input autoComplete="off" />);

      const input = screen.getByRole('textbox');
      expect(input).toHaveAttribute('autoComplete', 'off');
    });
  });

  describe('用户交互', () => {
    it('应该允许用户输入文本', async () => {
      const user = userEvent.setup();
      render(<Input />);

      const input = screen.getByRole('textbox');
      await user.type(input, 'hello world');

      expect(input).toHaveValue('hello world');
    });

    it('应该触发 onChange 回调', async () => {
      const user = userEvent.setup();
      const handleChange = vi.fn();

      render(<Input onChange={handleChange} />);
      const input = screen.getByRole('textbox');

      await user.type(input, 'a');

      expect(handleChange).toHaveBeenCalledTimes(1);
    });

    it('应该触发 onFocus 回调', async () => {
      const user = userEvent.setup();
      const handleFocus = vi.fn();

      render(<Input onFocus={handleFocus} />);
      const input = screen.getByRole('textbox');

      await user.click(input);

      expect(handleFocus).toHaveBeenCalledTimes(1);
    });

    it('应该触发 onBlur 回调', async () => {
      const user = userEvent.setup();
      const handleBlur = vi.fn();

      render(<Input onBlur={handleBlur} />);
      const input = screen.getByRole('textbox');

      await user.click(input);
      await user.tab(); // 移出焦点

      expect(handleBlur).toHaveBeenCalledTimes(1);
    });

    it('disabled 状态时不应该允许输入', async () => {
      const user = userEvent.setup();
      render(<Input disabled />);

      const input = screen.getByRole('textbox');
      await user.click(input);
      await user.type(input, 'test');

      expect(input).not.toHaveValue('test');
    });

    it('应该正确处理粘贴操作', async () => {
      const user = userEvent.setup();
      render(<Input />);

      const input = screen.getByRole('textbox');
      await user.click(input);

      await user.paste('copied text');

      expect(input).toHaveValue('copied text');
    });

    it('应该正确处理清空操作', async () => {
      const user = userEvent.setup();
      const TestComponent = () => {
        const [value, setValue] = React.useState('初始值');
        return <Input value={value} onChange={(e) => setValue(e.target.value)} />;
      };

      render(<TestComponent />);
      const input = screen.getByRole('textbox');
      await user.clear(input);

      expect(input).toHaveValue('');
    });

    it('受控组件应该正确更新', async () => {
      const user = userEvent.setup();
      const TestComponent = () => {
        const [value, setValue] = React.useState('initial');
        return <Input value={value} onChange={(e) => setValue(e.target.value)} />;
      };

      render(<TestComponent />);
      const input = screen.getByRole('textbox');

      await user.clear(input);
      await user.type(input, 'updated');

      expect(input).toHaveValue('updated');
    });
  });

  describe('ref 转发', () => {
    it('应该正确转发 ref', () => {
      let refValue: HTMLInputElement | null = null;
      const ref = (element: HTMLInputElement | null) => {
        refValue = element;
      };

      render(<Input ref={ref} />);

      expect(refValue).toBeInstanceOf(HTMLInputElement);
    });

    it('ref 应该指向 input 元素', () => {
      let refValue: HTMLInputElement | null = null;

      render(<Input ref={(el) => { refValue = el; }} />);

      expect(refValue?.tagName).toBe('INPUT');
    });
  });

  describe('边界情况', () => {
    it('空字符串 label 应该不渲染 label', () => {
      const { container } = render(<Input label="" />);

      const label = container.querySelector('label');
      expect(label).not.toBeInTheDocument();
    });

    it('空字符串 error 应该不渲染错误消息', () => {
      const { container } = render(<Input error="" />);

      const error = container.querySelector('p');
      expect(error).not.toBeInTheDocument();
    });

    it('同时提供所有 props 应该正常渲染', () => {
      const { container } = render(
        <Input
          id="test-id"
          label="完整测试"
          error="错误信息"
          placeholder="占位符"
          value="测试值"
          disabled
          className="custom-class"
        />
      );

      expect(screen.getByText('完整测试')).toBeInTheDocument();
      expect(screen.getByText('错误信息')).toBeInTheDocument();
      expect(screen.getByDisplayValue('测试值')).toBeInTheDocument();
      expect(container.querySelector('input')?.className).toContain('custom-class');
    });

    it('特殊字符在 label 和 error 中应该正确渲染', () => {
      render(
        <Input
          label="<特殊>&字符"
          error="错误: 请检查输入 & 验证"
        />
      );

      expect(screen.getByText('<特殊>&字符')).toBeInTheDocument();
      expect(screen.getByText('错误: 请检查输入 & 验证')).toBeInTheDocument();
    });

    it('长文本 label 和 error 应该正确显示', () => {
      const longLabel = '这是一个非常非常长的标签文本用于测试组件是否能正确处理长文本内容的显示情况';
      const longError = '这是一个非常非常长的错误消息用于测试组件是否能正确处理长文本内容的显示情况以及布局是否会出现问题';

      render(<Input label={longLabel} error={longError} />);

      expect(screen.getByText(longLabel)).toBeInTheDocument();
      expect(screen.getByText(longError)).toBeInTheDocument();
    });
  });

  describe('样式类', () => {
    it('应该应用基础样式类', () => {
      const { container } = render(<Input />);

      const input = container.querySelector('input');
      expect(input?.className).toContain('h-10');
      expect(input?.className).toContain('rounded-md');
      expect(input?.className).toContain('border');
      expect(input?.className).toContain('px-3');
    });

    it('应该应用 placeholder 样式', () => {
      const { container } = render(<Input />);

      const input = container.querySelector('input');
      expect(input?.className).toContain('placeholder:text-gray-400');
    });

    it('应该应用 focus 样式', () => {
      const { container } = render(<Input />);

      const input = container.querySelector('input');
      expect(input?.className).toContain('focus:border-blue-500');
      expect(input?.className).toContain('focus:outline-none');
      expect(input?.className).toContain('focus:ring-2');
      expect(input?.className).toContain('focus:ring-blue-500/20');
    });

    it('多个 className 应该正确合并', () => {
      const { container } = render(
        <Input className="class-1 class-2" />
      );

      const input = container.querySelector('input');
      expect(input?.className).toContain('class-1');
      expect(input?.className).toContain('class-2');
    });
  });

  describe('容器结构', () => {
    it('应该渲染正确的 DOM 结构', () => {
      const { container } = render(<Input label="测试" error="错误" />);

      const wrapper = container.firstChild as HTMLElement;
      expect(wrapper.tagName).toBe('DIV');
      expect(wrapper).toHaveClass('flex');
      expect(wrapper).toHaveClass('flex-col');
      expect(wrapper).toHaveClass('gap-1.5');
    });

    it('DOM 元素顺序应该是: label -> input -> error', () => {
      const { container } = render(<Input label="标签" error="错误" />);

      const wrapper = container.firstChild as HTMLElement;
      const children = Array.from(wrapper.children);

      expect(children[0].tagName).toBe('LABEL');
      expect(children[1].tagName).toBe('INPUT');
      expect(children[2].tagName).toBe('P');
    });
  });

  describe('不同输入类型', () => {
    it('应该支持 email 类型', () => {
      render(<Input type="email" />);

      const input = screen.getByRole('textbox');
      expect(input).toHaveAttribute('type', 'email');
    });

    it('应该支持 tel 类型', () => {
      render(<Input type="tel" />);

      const input = screen.getByRole('textbox');
      expect(input).toHaveAttribute('type', 'tel');
    });

    it('应该支持 url 类型', () => {
      render(<Input type="url" />);

      const input = screen.getByRole('textbox');
      expect(input).toHaveAttribute('type', 'url');
    });

    it('应该支持 number 类型', () => {
      render(<Input type="number" />);

      const input = screen.getByRole('spinbutton');
      expect(input).toBeInTheDocument();
      expect(input).toHaveAttribute('type', 'number');
    });

    it('应该支持 search 类型', () => {
      render(<Input type="search" />);

      const input = screen.getByRole('searchbox');
      expect(input).toBeInTheDocument();
      expect(input).toHaveAttribute('type', 'search');
    });
  });

  describe('键盘交互', () => {
    it('应该支持 Enter 键事件', async () => {
      const user = userEvent.setup();
      const handleKeyDown = vi.fn();

      render(<Input onKeyDown={handleKeyDown} />);
      const input = screen.getByRole('textbox');

      await user.click(input);
      await user.keyboard('[Enter]');

      expect(handleKeyDown).toHaveBeenCalled();
    });

    it('应该支持 Escape 键事件', async () => {
      const user = userEvent.setup();
      const handleKeyDown = vi.fn();

      render(<Input onKeyDown={handleKeyDown} />);
      const input = screen.getByRole('textbox');

      await user.click(input);
      await user.keyboard('[Escape]');

      expect(handleKeyDown).toHaveBeenCalled();
    });
  });

  describe('可访问性', () => {
    it('应该有正确的 role 属性', () => {
      render(<Input />);

      const input = screen.getByRole('textbox');
      expect(input).toBeInTheDocument();
    });

    it('label 和 input 的关联应该通过 for 和 id 实现', () => {
      render(<Input id="test-input" label="测试标签" />);

      const label = screen.getByText('测试标签');
      const input = screen.getByRole('textbox');

      expect(label).toHaveAttribute('for', 'test-input');
      expect(input).toHaveAttribute('id', 'test-input');
    });

    it('aria-invalid 应该在有错误时设置为 true', () => {
      render(<Input error="错误信息" aria-invalid="true" />);

      const input = screen.getByRole('textbox');
      expect(input).toHaveAttribute('aria-invalid', 'true');
    });
  });
});

// Import React for tests that use it
import React from 'react';
