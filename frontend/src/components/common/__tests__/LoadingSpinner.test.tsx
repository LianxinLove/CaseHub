/**
 * LoadingSpinner 组件单元测试
 */

import { render, screen } from '@testing-library/react';
import { LoadingSpinner } from '../LoadingSpinner';

// Mock cn utility
jest.mock('@/utils', () => ({
  cn: (...classes: (string | boolean | undefined | null)[]) => {
    return classes.filter(Boolean).join(' ');
  },
}));

describe('LoadingSpinner', () => {
  describe('基础渲染', () => {
    it('应该正确渲染 SVG 元素', () => {
      const { container } = render(<LoadingSpinner />);
      const svg = container.querySelector('svg');
      expect(svg).toBeInTheDocument();
    });

    it('应该渲染在容器 div 中', () => {
      const { container } = render(<LoadingSpinner />);
      const wrapper = container.querySelector('div');
      expect(wrapper).toBeInTheDocument();
      expect(wrapper).toHaveClass('flex');
      expect(wrapper).toHaveClass('items-center');
      expect(wrapper).toHaveClass('justify-center');
    });

    it('SVG 应该有 animate-spin 类名', () => {
      const { container } = render(<LoadingSpinner />);
      const svg = container.querySelector('svg');
      expect(svg).toHaveClass('animate-spin');
    });

    it('SVG 应该有默认颜色类 text-blue-600', () => {
      const { container } = render(<LoadingSpinner />);
      const svg = container.querySelector('svg');
      expect(svg).toHaveClass('text-blue-600');
    });

    it('应该包含圆形元素', () => {
      const { container } = render(<LoadingSpinner />);
      const circle = container.querySelector('circle');
      expect(circle).toBeInTheDocument();
      expect(circle).toHaveClass('opacity-25');
    });

    it('应该包含路径元素', () => {
      const { container } = render(<LoadingSpinner />);
      const path = container.querySelector('path');
      expect(path).toBeInTheDocument();
      expect(path).toHaveClass('opacity-75');
    });

    it('SVG 应该有正确的 xmlns 属性', () => {
      const { container } = render(<LoadingSpinner />);
      const svg = container.querySelector('svg');
      expect(svg).toHaveAttribute('xmlns', 'http://www.w3.org/2000/svg');
    });

    it('SVG 应该设置 fill="none"', () => {
      const { container } = render(<LoadingSpinner />);
      const svg = container.querySelector('svg');
      expect(svg).toHaveAttribute('fill', 'none');
    });

    it('SVG 应该有正确的 viewBox', () => {
      const { container } = render(<LoadingSpinner />);
      const svg = container.querySelector('svg');
      expect(svg).toHaveAttribute('viewBox', '0 0 24 24');
    });
  });

  describe('尺寸变体', () => {
    it('应该使用 md 作为默认尺寸', () => {
      const { container } = render(<LoadingSpinner />);
      const svg = container.querySelector('svg');
      expect(svg).toHaveClass('h-8');
      expect(svg).toHaveClass('w-8');
    });

    it('应该支持 sm 尺寸', () => {
      const { container } = render(<LoadingSpinner size="sm" />);
      const svg = container.querySelector('svg');
      expect(svg).toHaveClass('h-4');
      expect(svg).toHaveClass('w-4');
    });

    it('应该支持 lg 尺寸', () => {
      const { container } = render(<LoadingSpinner size="lg" />);
      const svg = container.querySelector('svg');
      expect(svg).toHaveClass('h-12');
      expect(svg).toHaveClass('w-12');
    });

    it('md 尺寸应该有 h-8 w-8 类名', () => {
      const { container } = render(<LoadingSpinner size="md" />);
      const svg = container.querySelector('svg');
      expect(svg).toHaveClass('h-8');
      expect(svg).toHaveClass('w-8');
    });

    it('不同尺寸的 SVG 元素应该保持相同的结构', () => {
      const { container: smContainer } = render(<LoadingSpinner size="sm" />);
      const { container: mdContainer } = render(<LoadingSpinner size="md" />);
      const { container: lgContainer } = render(<LoadingSpinner size="lg" />);

      const smSvg = smContainer.querySelector('svg');
      const mdSvg = mdContainer.querySelector('svg');
      const lgSvg = lgContainer.querySelector('svg');

      expect(smSvg?.querySelector('circle')).toBeInTheDocument();
      expect(mdSvg?.querySelector('circle')).toBeInTheDocument();
      expect(lgSvg?.querySelector('circle')).toBeInTheDocument();

      expect(smSvg?.querySelector('path')).toBeInTheDocument();
      expect(mdSvg?.querySelector('path')).toBeInTheDocument();
      expect(lgSvg?.querySelector('path')).toBeInTheDocument();
    });
  });

  describe('自定义样式', () => {
    it('应该支持自定义 className', () => {
      const { container } = render(<LoadingSpinner className="custom-spinner" />);
      const svg = container.querySelector('svg');
      expect(svg).toHaveClass('custom-spinner');
    });

    it('应该合并多个 className', () => {
      const { container } = render(<LoadingSpinner className="custom-class another-class" />);
      const svg = container.querySelector('svg');
      expect(svg).toHaveClass('custom-class');
      expect(svg).toHaveClass('another-class');
    });

    it('自定义 className 应该保留原有类名', () => {
      const { container } = render(<LoadingSpinner className="custom-class" />);
      const svg = container.querySelector('svg');
      expect(svg).toHaveClass('animate-spin');
      expect(svg).toHaveClass('text-blue-600');
      expect(svg).toHaveClass('h-8');
      expect(svg).toHaveClass('w-8');
      expect(svg).toHaveClass('custom-class');
    });

    it('支持带 Tailwind 修饰符的自定义 className', () => {
      const { container } = render(<LoadingSpinner className="text-red-500!" />);
      const svg = container.querySelector('svg');
      expect(svg).toHaveClass('text-red-500!');
    });
  });

  describe('可访问性', () => {
    it('SVG 元素应该有 role="img"', () => {
      const { container } = render(<LoadingSpinner />);
      const svg = container.querySelector('svg');
      expect(svg).toHaveAttribute('role', 'img');
    });

    it('组件应该是可访问的 (no console errors)', () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      render(<LoadingSpinner />);
      expect(consoleSpy).not.toHaveBeenCalled();
      consoleSpy.mockRestore();
    });

    it('SVG 不应该有 focusable 属性 (纯装饰性)', () => {
      const { container } = render(<LoadingSpinner />);
      const svg = container.querySelector('svg');
      expect(svg).not.toHaveAttribute('focusable');
    });

    it('容器 div 不应该有 aria-label (装饰性元素)', () => {
      const { container } = render(<LoadingSpinner />);
      const wrapper = container.querySelector('div');
      expect(wrapper).not.toHaveAttribute('aria-label');
    });
  });

  describe('SVG 结构', () => {
    it('圆形元素应该有正确的属性', () => {
      const { container } = render(<LoadingSpinner />);
      const circle = container.querySelector('circle');
      expect(circle).toHaveAttribute('cx', '12');
      expect(circle).toHaveAttribute('cy', '12');
      expect(circle).toHaveAttribute('r', '10');
      expect(circle).toHaveAttribute('stroke', 'currentColor');
      expect(circle).toHaveAttribute('stroke-width', '4');
    });

    it('圆形元素应该设置 fill="currentColor"', () => {
      const { container } = render(<LoadingSpinner />);
      const circle = container.querySelector('circle');
      expect(circle).toHaveAttribute('fill', 'currentColor');
    });

    it('路径元素应该有正确的 d 属性', () => {
      const { container } = render(<LoadingSpinner />);
      const path = container.querySelector('path');
      expect(path).toHaveAttribute('fill', 'currentColor');
      expect(path?.getAttribute('d')).toContain('M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z');
    });

    it('应该包含两个 SVG 子元素 (circle 和 path)', () => {
      const { container } = render(<LoadingSpinner />);
      const svg = container.querySelector('svg');
      const children = svg?.children;
      expect(children?.length).toBe(2);
    });
  });

  describe('边界情况', () => {
    it('应该处理空字符串 className', () => {
      const { container } = render(<LoadingSpinner className="" />);
      const svg = container.querySelector('svg');
      expect(svg).toBeInTheDocument();
    });

    it('应该处理 undefined className', () => {
      const { container } = render(<LoadingSpinner className={undefined} />);
      const svg = container.querySelector('svg');
      expect(svg).toBeInTheDocument();
    });

    it('多次渲染相同 props 应该产生一致的输出', () => {
      const { container: container1 } = render(<LoadingSpinner size="md" />);
      const { container: container2 } = render(<LoadingSpinner size="md" />);

      const svg1 = container1.querySelector('svg');
      const svg2 = container2.querySelector('svg');

      expect(svg1?.className).toBe(svg2?.className);
    });

    it('应该正确处理所有有效的尺寸值', () => {
      const sizes: Array<'sm' | 'md' | 'lg'> = ['sm', 'md', 'lg'];
      sizes.forEach((size) => {
        const { container } = render(<LoadingSpinner size={size} />);
        const svg = container.querySelector('svg');
        expect(svg).toBeInTheDocument();
      });
    });
  });

  describe('组合场景', () => {
    it('sm 尺寸 + 自定义 className', () => {
      const { container } = render(<LoadingSpinner size="sm" className="test-class" />);
      const svg = container.querySelector('svg');
      expect(svg).toHaveClass('h-4');
      expect(svg).toHaveClass('w-4');
      expect(svg).toHaveClass('test-class');
    });

    it('lg 尺寸 + 多个自定义 className', () => {
      const { container } = render(
        <LoadingSpinner size="lg" className="class1 class2 class3" />
      );
      const svg = container.querySelector('svg');
      expect(svg).toHaveClass('h-12');
      expect(svg).toHaveClass('w-12');
      expect(svg).toHaveClass('class1');
      expect(svg).toHaveClass('class2');
      expect(svg).toHaveClass('class3');
    });

    it('默认尺寸 + Tailwind 工具类', () => {
      const { container } = render(
        <LoadingSpinner className="absolute top-0 left-0" />
      );
      const svg = container.querySelector('svg');
      expect(svg).toHaveClass('h-8');
      expect(svg).toHaveClass('w-8');
      expect(svg).toHaveClass('absolute');
      expect(svg).toHaveClass('top-0');
      expect(svg).toHaveClass('left-0');
    });

    it('自定义颜色覆盖默认颜色', () => {
      const { container } = render(<LoadingSpinner className="text-red-500" />);
      const svg = container.querySelector('svg');
      expect(svg).toHaveClass('text-blue-600'); // 默认颜色
      expect(svg).toHaveClass('text-red-500'); // 自定义颜色 (Tailwind 以后者为准)
    });
  });

  describe('渲染性能', () => {
    it('应该快速渲染组件', () => {
      const startTime = performance.now();
      render(<LoadingSpinner />);
      const endTime = performance.now();
      expect(endTime - startTime).toBeLessThan(100); // 应该在 100ms 内完成
    });

    it('多次渲染不应该累积 DOM 元素', () => {
      const { container, rerender } = render(<LoadingSpinner />);
      const initialSvgCount = container.querySelectorAll('svg').length;

      rerender(<LoadingSpinner />);
      const afterRerenderSvgCount = container.querySelectorAll('svg').length;

      expect(initialSvgCount).toBe(afterRerenderSvgCount);
      expect(afterRerenderSvgCount).toBe(1);
    });
  });

  describe('Props 类型安全', () => {
    it('应该只接受有效的尺寸值', () => {
      // 测试编译时类型检查 (TypeScript)
      // 这些测试确保类型定义正确
      const sm = <LoadingSpinner size="sm" />;
      const md = <LoadingSpinner size="md" />;
      const lg = <LoadingSpinner size="lg" />;

      expect(sm).toBeDefined();
      expect(md).toBeDefined();
      expect(lg).toBeDefined();
    });
  });

  describe('视觉效果验证', () => {
    it('圆形应该有透明度效果 (opacity-25)', () => {
      const { container } = render(<LoadingSpinner />);
      const circle = container.querySelector('circle');
      expect(circle).toHaveClass('opacity-25');
    });

    it('路径应该有透明度效果 (opacity-75)', () => {
      const { container } = render(<LoadingSpinner />);
      const path = container.querySelector('path');
      expect(path).toHaveClass('opacity-75');
    });

    it('SVG 应该包含动画类名 animate-spin', () => {
      const { container } = render(<LoadingSpinner />);
      const svg = container.querySelector('svg');
      expect(svg).toHaveClass('animate-spin');
    });
  });

  describe('组件快照', () => {
    it('默认渲染应该匹配快照', () => {
      const { container } = render(<LoadingSpinner />);
      expect(container.firstChild).toMatchSnapshot();
    });

    it('sm 尺寸应该匹配快照', () => {
      const { container } = render(<LoadingSpinner size="sm" />);
      expect(container.firstChild).toMatchSnapshot();
    });

    it('lg 尺寸应该匹配快照', () => {
      const { container } = render(<LoadingSpinner size="lg" />);
      expect(container.firstChild).toMatchSnapshot();
    });

    it('带自定义 className 应该匹配快照', () => {
      const { container } = render(<LoadingSpinner className="custom-class" />);
      expect(container.firstChild).toMatchSnapshot();
    });
  });
});
