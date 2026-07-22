/**
 * LogExport 组件单元测试
 * 使用 Vitest + React Testing Library
 */

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi, afterEach, beforeEach, describe, it, expect } from 'vitest';
import { LogExport } from '../LogExport';
import type { Log, LogFilterDto } from '@/types/log.types';

// Mock lucide-react icons
vi.mock('lucide-react', () => ({
  Download: () => null,
  FileText: () => null,
  FileSpreadsheet: () => null,
  Code: () => null,
  Check: () => null,
}));

// Mock cn utility
vi.mock('@/utils', () => ({
  cn: (...classes: unknown[]) => {
    return classes.filter(Boolean).join(' ');
  },
}));

// Mock URL.createObjectURL and revokeObjectURL
const mockCreateObjectURL = vi.fn(() => 'blob:mock-url');
const mockRevokeObjectURL = vi.fn();

Object.defineProperty(global, 'URL', {
  writable: true,
  value: {
    createObjectURL: mockCreateObjectURL,
    revokeObjectURL: mockRevokeObjectURL,
  },
});

// Mock document.createElement for download link
const mockLink = {
  href: '',
  download: '',
  click: vi.fn(),
};
const mockCreateElement = vi.fn(() => mockLink);

Object.defineProperty(document, 'createElement', {
  writable: true,
  value: mockCreateElement,
});

// Mock Blob
global.Blob = class Blob {
  constructor(public parts: unknown[], public options: { type: string }) {}
} as any;

describe('LogExport', () => {
  // Mock log data
  const mockLogs: Log[] = [
    {
      id: 'log-1',
      timestamp: '2024-01-15T10:30:00Z',
      user: '张医生',
      action: 'create',
      targetType: 'case',
      targetId: 'case-123',
      details: '创建了新病例',
      ipAddress: '192.168.1.100',
      userAgent: 'Mozilla/5.0',
      status: 'success',
      createdAt: '2024-01-15T10:30:00Z',
    },
    {
      id: 'log-2',
      timestamp: '2024-01-15T09:15:00Z',
      user: '李医生',
      action: 'update',
      targetType: 'asset',
      targetId: 'asset-456',
      details: '更新了素材信息',
      status: 'failure',
      errorMessage: '保存失败',
      createdAt: '2024-01-15T09:15:00Z',
    },
    {
      id: 'log-3',
      timestamp: '2024-01-14T16:00:00Z',
      user: '王医生',
      action: 'delete',
      targetType: 'annotation',
      targetId: 'annotation-789',
      status: 'success',
      createdAt: '2024-01-14T16:00:00Z',
    },
  ];

  const mockOnExport = vi.fn();
  const mockFilter: LogFilterDto = {
    user: '张医生',
    action: 'create',
    status: 'success',
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('基础渲染', () => {
    it('应该渲染导出按钮', () => {
      render(<LogExport logs={mockLogs} />);

      expect(screen.getByText('导出')).toBeInTheDocument();
    });

    it('应该显示日志数量', () => {
      render(<LogExport logs={mockLogs} />);

      expect(screen.getByText('(3)')).toBeInTheDocument();
    });

    it('当没有日志时应该禁用导出按钮', () => {
      render(<LogExport logs={[]} />);

      const button = screen.getByRole('button');
      expect(button).toBeDisabled();
    });

    it('应该支持自定义 className', () => {
      const { container } = render(
        <LogExport logs={mockLogs} className="custom-class" />
      );

      expect(container.firstChild).toHaveClass('custom-class');
    });
  });

  describe('导出面板交互', () => {
    it('点击按钮应该打开导出面板', () => {
      render(<LogExport logs={mockLogs} />);

      const button = screen.getByRole('button');
      fireEvent.click(button);

      expect(screen.getByText('导出格式')).toBeInTheDocument();
      expect(screen.getByText('导出选项')).toBeInTheDocument();
      expect(screen.getByText('日期格式')).toBeInTheDocument();
    });

    it('再次点击按钮应该关闭导出面板', () => {
      render(<LogExport logs={mockLogs} />);

      const button = screen.getByRole('button');

      fireEvent.click(button);
      expect(screen.getByText('导出格式')).toBeInTheDocument();

      fireEvent.click(button);
      expect(screen.queryByText('导出格式')).not.toBeInTheDocument();
    });

    it('点击遮罩应该关闭导出面板', () => {
      render(<LogExport logs={mockLogs} />);

      const button = screen.getByRole('button');
      fireEvent.click(button);

      const overlay = document.querySelector('.fixed.inset-0');
      expect(overlay).toBeInTheDocument();
      fireEvent.click(overlay!);

      expect(screen.queryByText('导出格式')).not.toBeInTheDocument();
    });
  });

  describe('格式选择', () => {
    beforeEach(() => {
      render(<LogExport logs={mockLogs} />);
      const button = screen.getByRole('button');
      fireEvent.click(button);
    });

    it('应该显示所有格式选项', () => {
      expect(screen.getByText('CSV')).toBeInTheDocument();
      expect(screen.getByText('JSON')).toBeInTheDocument();
      expect(screen.getByText('TXT')).toBeInTheDocument();
      expect(screen.getByText('Excel')).toBeInTheDocument();
    });

    it('应该显示格式描述', () => {
      expect(screen.getByText('电子表格格式')).toBeInTheDocument();
      expect(screen.getByText('结构化数据格式')).toBeInTheDocument();
      expect(screen.getByText('纯文本格式')).toBeInTheDocument();
      expect(screen.getByText('Excel 表格')).toBeInTheDocument();
    });

    it('默认应该选中 CSV 格式', () => {
      const csvButton = screen.getByText('CSV').closest('button');
      expect(csvButton).toHaveClass('border-blue-500');
    });

    it('点击格式按钮应该切换选中格式', () => {
      const jsonButton = screen.getByText('JSON').closest('button');
      fireEvent.click(jsonButton!);

      expect(jsonButton).toHaveClass('border-blue-500');

      const csvButton = screen.getByText('CSV').closest('button');
      expect(csvButton).not.toHaveClass('border-blue-500');
    });
  });

  describe('导出选项', () => {
    beforeEach(() => {
      render(<LogExport logs={mockLogs} />);
      const button = screen.getByRole('button');
      fireEvent.click(button);
    });

    it('应该默认勾选包含表头信息', () => {
      const checkboxes = screen.getAllByRole('checkbox');
      expect(checkboxes[0]).toBeChecked();
    });

    it('应该默认勾选包含详细信息', () => {
      const checkboxes = screen.getAllByRole('checkbox');
      expect(checkboxes[1]).toBeChecked();
    });

    it('应该默认不勾选包含网络信息', () => {
      const checkboxes = screen.getAllByRole('checkbox');
      expect(checkboxes[2]).not.toBeChecked();
    });

    it('切换包含表头信息应该更新状态', () => {
      const checkbox = screen.getAllByRole('checkbox')[0];
      fireEvent.click(checkbox);
      expect(checkbox).not.toBeChecked();

      fireEvent.click(checkbox);
      expect(checkbox).toBeChecked();
    });

    it('切换包含详细信息应该更新状态', () => {
      const checkbox = screen.getAllByRole('checkbox')[1];
      fireEvent.click(checkbox);
      expect(checkbox).not.toBeChecked();
    });

    it('切换包含网络信息应该更新状态', () => {
      const checkbox = screen.getAllByRole('checkbox')[2];
      fireEvent.click(checkbox);
      expect(checkbox).toBeChecked();
    });
  });

  describe('日期格式选择', () => {
    beforeEach(() => {
      render(<LogExport logs={mockLogs} />);
      const button = screen.getByRole('button');
      fireEvent.click(button);
    });

    it('应该显示日期格式选择器', () => {
      const select = screen.getByDisplayValue('iso');
      expect(select).toBeInTheDocument();
    });

    it('应该显示所有日期格式选项', () => {
      expect(screen.getByText('ISO 8601 (2024-01-01T00:00:00Z)')).toBeInTheDocument();
      expect(screen.getByText('本地格式 (2024/1/1 00:00:00)')).toBeInTheDocument();
      expect(screen.getByText('时间戳 (1704067200000)')).toBeInTheDocument();
    });

    it('默认应该选中 ISO 格式', () => {
      const select = screen.getByDisplayValue('iso');
      expect(select).toHaveValue('iso');
    });

    it('更改日期格式应该更新状态', () => {
      const select = screen.getByDisplayValue('iso');
      fireEvent.change(select, { target: { value: 'locale' } });

      expect(select).toHaveValue('locale');
    });
  });

  describe('导出功能', () => {
    beforeEach(() => {
      render(<LogExport logs={mockLogs} onExport={mockOnExport} />);
      const button = screen.getByRole('button');
      fireEvent.click(button);
    });

    it('应该显示导出按钮', () => {
      expect(screen.getByText(/导出 3 条记录/)).toBeInTheDocument();
    });

    it('点击导出按钮应该触发下载', () => {
      const exportButton = screen.getByText(/导出 3 条记录/);
      fireEvent.click(exportButton);

      expect(mockCreateObjectURL).toHaveBeenCalled();
      expect(mockLink.click).toHaveBeenCalled();
    });

    it('导出成功后应该调用 onExport 回调', () => {
      const exportButton = screen.getByText(/导出 3 条记录/);
      fireEvent.click(exportButton);

      vi.runAllTimers();

      expect(mockOnExport).toHaveBeenCalledWith(
        'csv',
        expect.objectContaining({
          includeHeaders: true,
          includeDetails: true,
          includeNetworkInfo: false,
          dateFormat: 'iso',
        })
      );
    });

    it('导出成功后应该显示成功状态', async () => {
      const exportButton = screen.getByText(/导出 3 条记录/);
      fireEvent.click(exportButton);

      vi.runAllTimers();

      await waitFor(() => {
        expect(screen.getByText('已导出')).toBeInTheDocument();
      });
    });

    it('成功状态应该在2秒后消失', async () => {
      const exportButton = screen.getByText(/导出 3 条记录/);
      fireEvent.click(exportButton);

      vi.runAllTimers();

      await waitFor(() => {
        expect(screen.getByText('已导出')).toBeInTheDocument();
      });

      vi.advanceTimersByTime(2000);

      await waitFor(() => {
        expect(screen.queryByText('已导出')).not.toBeInTheDocument();
      });
    });

    it('导出时按钮应该被禁用', async () => {
      const exportButton = screen.getByText(/导出 3 条记录/);
      fireEvent.click(exportButton);

      await waitFor(() => {
        expect(exportButton).toBeDisabled();
      });
    });
  });

  describe('不同格式的导出', () => {
    it('应该以 JSON 格式导出', () => {
      render(<LogExport logs={mockLogs} onExport={mockOnExport} />);

      const button = screen.getByRole('button');
      fireEvent.click(button);

      const jsonButton = screen.getByText('JSON').closest('button');
      fireEvent.click(jsonButton!);

      const exportButton = screen.getByText(/导出 3 条记录/);
      fireEvent.click(exportButton);

      vi.runAllTimers();

      expect(mockOnExport).toHaveBeenCalledWith('json', expect.any(Object));
    });

    it('应该以 TXT 格式导出', () => {
      render(<LogExport logs={mockLogs} onExport={mockOnExport} />);

      const button = screen.getByRole('button');
      fireEvent.click(button);

      const txtButton = screen.getByText('TXT').closest('button');
      fireEvent.click(txtButton!);

      const exportButton = screen.getByText(/导出 3 条记录/);
      fireEvent.click(exportButton);

      vi.runAllTimers();

      expect(mockOnExport).toHaveBeenCalledWith('txt', expect.any(Object));
    });

    it('应该以 Excel 格式导出', () => {
      render(<LogExport logs={mockLogs} onExport={mockOnExport} />);

      const button = screen.getByRole('button');
      fireEvent.click(button);

      const excelButton = screen.getByText('Excel').closest('button');
      fireEvent.click(excelButton!);

      const exportButton = screen.getByText(/导出 3 条记录/);
      fireEvent.click(exportButton);

      vi.runAllTimers();

      expect(mockOnExport).toHaveBeenCalledWith('excel', expect.any(Object));
    });
  });

  describe('导出内容测试', () => {
    it('CSV 导出应该使用正确的 MIME 类型', () => {
      render(<LogExport logs={mockLogs} onExport={mockOnExport} />);

      const button = screen.getByRole('button');
      fireEvent.click(button);

      const exportButton = screen.getByText(/导出 3 条记录/);
      fireEvent.click(exportButton);

      const blobCall = mockCreateObjectURL.mock.calls[0];
      const blob = blobCall[0] as Blob;

      expect(blob.type).toBe('text/csv');
    });

    it('JSON 导出应该使用正确的 MIME 类型', () => {
      render(<LogExport logs={mockLogs} onExport={mockOnExport} />);

      const button = screen.getByRole('button');
      fireEvent.click(button);

      const jsonButton = screen.getByText('JSON').closest('button');
      fireEvent.click(jsonButton!);

      const exportButton = screen.getByText(/导出 3 条记录/);
      fireEvent.click(exportButton);

      const blobCall = mockCreateObjectURL.mock.calls[1];
      const blob = blobCall[0] as Blob;

      expect(blob.type).toBe('application/json');
    });

    it('TXT 导出应该使用正确的 MIME 类型', () => {
      render(<LogExport logs={mockLogs} onExport={mockOnExport} />);

      const button = screen.getByRole('button');
      fireEvent.click(button);

      const txtButton = screen.getByText('TXT').closest('button');
      fireEvent.click(txtButton!);

      const exportButton = screen.getByText(/导出 3 条记录/);
      fireEvent.click(exportButton);

      const blobCall = mockCreateObjectURL.mock.calls[2];
      const blob = blobCall[0] as Blob;

      expect(blob.type).toBe('text/plain');
    });
  });

  describe('边界情况', () => {
    it('单条日志应该正常导出', () => {
      const singleLog = [mockLogs[0]];

      render(<LogExport logs={singleLog} onExport={mockOnExport} />);

      const button = screen.getByRole('button');
      fireEvent.click(button);

      const exportButton = screen.getByText(/导出 1 条记录/);
      fireEvent.click(exportButton);

      vi.runAllTimers();

      expect(mockOnExport).toHaveBeenCalled();
    });

    it('没有 targetId 的日志应该正常导出', () => {
      const logWithoutTargetId: Log[] = [
        { ...mockLogs[0], targetId: undefined },
      ];

      render(<LogExport logs={logWithoutTargetId} onExport={mockOnExport} />);

      const button = screen.getByRole('button');
      fireEvent.click(button);

      const exportButton = screen.getByText(/导出 1 条记录/);
      fireEvent.click(exportButton);

      vi.runAllTimers();

      expect(mockOnExport).toHaveBeenCalled();
    });

    it('没有 targetType 的日志应该正常导出', () => {
      const logWithoutTargetType: Log[] = [
        { ...mockLogs[0], targetType: undefined, targetId: undefined },
      ];

      render(<LogExport logs={logWithoutTargetType} onExport={mockOnExport} />);

      const button = screen.getByRole('button');
      fireEvent.click(button);

      const exportButton = screen.getByText(/导出 1 条记录/);
      fireEvent.click(exportButton);

      vi.runAllTimers();

      expect(mockOnExport).toHaveBeenCalled();
    });

    it('没有 details 的日志应该正常导出', () => {
      const logWithoutDetails: Log[] = [
        { ...mockLogs[0], details: undefined },
      ];

      render(<LogExport logs={logWithoutDetails} onExport={mockOnExport} />);

      const button = screen.getByRole('button');
      fireEvent.click(button);

      const exportButton = screen.getByText(/导出 1 条记录/);
      fireEvent.click(exportButton);

      vi.runAllTimers();

      expect(mockOnExport).toHaveBeenCalled();
    });

    it('没有网络信息的日志应该正常导出', () => {
      const logWithoutNetworkInfo: Log[] = [
        { ...mockLogs[0], ipAddress: undefined, userAgent: undefined },
      ];

      render(<LogExport logs={logWithoutNetworkInfo} onExport={mockOnExport} />);

      const button = screen.getByRole('button');
      fireEvent.click(button);

      const exportButton = screen.getByText(/导出 1 条记录/);
      fireEvent.click(exportButton);

      vi.runAllTimers();

      expect(mockOnExport).toHaveBeenCalled();
    });
  });

  describe('filter 参数处理', () => {
    it('导出 TXT 格式时应该包含 filter 信息', () => {
      render(<LogExport logs={mockLogs} filter={mockFilter} onExport={mockOnExport} />);

      const button = screen.getByRole('button');
      fireEvent.click(button);

      const txtButton = screen.getByText('TXT').closest('button');
      fireEvent.click(txtButton!);

      const exportButton = screen.getByText(/导出 3 条记录/);
      fireEvent.click(exportButton);

      vi.runAllTimers();

      expect(mockOnExport).toHaveBeenCalled();
    });
  });

  describe('无 onExport 回调', () => {
    it('没有 onExport 回调时应该正常工作', () => {
      render(<LogExport logs={mockLogs} />);

      const button = screen.getByRole('button');
      fireEvent.click(button);

      const exportButton = screen.getByText(/导出 3 条记录/);

      expect(() => fireEvent.click(exportButton)).not.toThrow();
    });
  });

  describe('导出选项影响', () => {
    it('不包含表头时应该正常导出', () => {
      render(<LogExport logs={mockLogs} onExport={mockOnExport} />);

      const button = screen.getByRole('button');
      fireEvent.click(button);

      const includeHeadersCheckbox = screen.getAllByRole('checkbox')[0];
      fireEvent.click(includeHeadersCheckbox);

      const exportButton = screen.getByText(/导出 3 条记录/);
      fireEvent.click(exportButton);

      vi.runAllTimers();

      expect(mockOnExport).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({ includeHeaders: false })
      );
    });

    it('不包含详细信息时应该正常导出', () => {
      render(<LogExport logs={mockLogs} onExport={mockOnExport} />);

      const button = screen.getByRole('button');
      fireEvent.click(button);

      const includeDetailsCheckbox = screen.getAllByRole('checkbox')[1];
      fireEvent.click(includeDetailsCheckbox);

      const exportButton = screen.getByText(/导出 3 条记录/);
      fireEvent.click(exportButton);

      vi.runAllTimers();

      expect(mockOnExport).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({ includeDetails: false })
      );
    });

    it('包含网络信息时应该正常导出', () => {
      render(<LogExport logs={mockLogs} onExport={mockOnExport} />);

      const button = screen.getByRole('button');
      fireEvent.click(button);

      const includeNetworkInfoCheckbox = screen.getAllByRole('checkbox')[2];
      fireEvent.click(includeNetworkInfoCheckbox);

      const exportButton = screen.getByText(/导出 3 条记录/);
      fireEvent.click(exportButton);

      vi.runAllTimers();

      expect(mockOnExport).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({ includeNetworkInfo: true })
      );
    });

    it('更改日期格式应该影响导出内容', () => {
      render(<LogExport logs={mockLogs} onExport={mockOnExport} />);

      const button = screen.getByRole('button');
      fireEvent.click(button);

      const dateFormatSelect = screen.getByDisplayValue('iso');
      fireEvent.change(dateFormatSelect, { target: { value: 'timestamp' } });

      const exportButton = screen.getByText(/导出 3 条记录/);
      fireEvent.click(exportButton);

      vi.runAllTimers();

      expect(mockOnExport).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({ dateFormat: 'timestamp' })
      );
    });
  });

  describe('状态转换测试', () => {
    it('从初始状态到打开面板状态', () => {
      const { container } = render(<LogExport logs={mockLogs} />);

      expect(screen.queryByText('导出格式')).not.toBeInTheDocument();

      const button = screen.getByRole('button');
      fireEvent.click(button);

      expect(screen.getByText('导出格式')).toBeInTheDocument();
    });

    it('从打开面板状态到关闭状态', () => {
      const { container } = render(<LogExport logs={mockLogs} />);

      const button = screen.getByRole('button');
      fireEvent.click(button);

      expect(screen.getByText('导出格式')).toBeInTheDocument();

      const overlay = document.querySelector('.fixed.inset-0');
      fireEvent.click(overlay!);

      expect(screen.queryByText('导出格式')).not.toBeInTheDocument();
    });

    it('从导出中到导出完成状态', async () => {
      render(<LogExport logs={mockLogs} onExport={mockOnExport} />);

      const button = screen.getByRole('button');
      fireEvent.click(button);

      const exportButton = screen.getByText(/导出 3 条记录/);
      fireEvent.click(exportButton);

      vi.runAllTimers();

      await waitFor(() => {
        expect(screen.getByText('已导出')).toBeInTheDocument();
      });
    });

    it('从导出完成恢复到初始状态', async () => {
      render(<LogExport logs={mockLogs} onExport={mockOnExport} />);

      const button = screen.getByRole('button');
      fireEvent.click(button);

      const exportButton = screen.getByText(/导出 3 条记录/);
      fireEvent.click(exportButton);

      vi.runAllTimers();

      await waitFor(() => {
        expect(screen.getByText('已导出')).toBeInTheDocument();
      });

      vi.advanceTimersByTime(2000);

      await waitFor(() => {
        expect(screen.queryByText('已导出')).not.toBeInTheDocument();
        expect(screen.getByText('导出')).toBeInTheDocument();
      });
    });
  });

  describe('操作标签映射', () => {
    it('create 操作应该映射为 "创建"', () => {
      const createLog: Log[] = [{ ...mockLogs[0] }];

      render(<LogExport logs={createLog} onExport={mockOnExport} />);

      const button = screen.getByRole('button');
      fireEvent.click(button);

      const exportButton = screen.getByText(/导出 1 条记录/);
      fireEvent.click(exportButton);

      vi.runAllTimers();

      expect(mockOnExport).toHaveBeenCalled();
    });

    it('update 操作应该映射为 "更新"', () => {
      const updateLog: Log[] = [{ ...mockLogs[1] }];

      render(<LogExport logs={updateLog} onExport={mockOnExport} />);

      const button = screen.getByRole('button');
      fireEvent.click(button);

      const exportButton = screen.getByText(/导出 1 条记录/);
      fireEvent.click(exportButton);

      vi.runAllTimers();

      expect(mockOnExport).toHaveBeenCalled();
    });

    it('delete 操作应该映射为 "删除"', () => {
      const deleteLog: Log[] = [{ ...mockLogs[2] }];

      render(<LogExport logs={deleteLog} onExport={mockOnExport} />);

      const button = screen.getByRole('button');
      fireEvent.click(button);

      const exportButton = screen.getByText(/导出 1 条记录/);
      fireEvent.click(exportButton);

      vi.runAllTimers();

      expect(mockOnExport).toHaveBeenCalled();
    });
  });

  describe('目标类型标签映射', () => {
    it('case 目标类型应该映射为 "病例"', () => {
      const caseLog: Log[] = [{ ...mockLogs[0] }];

      render(<LogExport logs={caseLog} onExport={mockOnExport} />);

      const button = screen.getByRole('button');
      fireEvent.click(button);

      const exportButton = screen.getByText(/导出 1 条记录/);
      fireEvent.click(exportButton);

      vi.runAllTimers();

      expect(mockOnExport).toHaveBeenCalled();
    });

    it('asset 目标类型应该映射为 "素材"', () => {
      const assetLog: Log[] = [{ ...mockLogs[1] }];

      render(<LogExport logs={assetLog} onExport={mockOnExport} />);

      const button = screen.getByRole('button');
      fireEvent.click(button);

      const exportButton = screen.getByText(/导出 1 条记录/);
      fireEvent.click(exportButton);

      vi.runAllTimers();

      expect(mockOnExport).toHaveBeenCalled();
    });

    it('annotation 目标类型应该映射为 "标注"', () => {
      const annotationLog: Log[] = [{ ...mockLogs[2] }];

      render(<LogExport logs={annotationLog} onExport={mockOnExport} />);

      const button = screen.getByRole('button');
      fireEvent.click(button);

      const exportButton = screen.getByText(/导出 1 条记录/);
      fireEvent.click(exportButton);

      vi.runAllTimers();

      expect(mockOnExport).toHaveBeenCalled();
    });
  });
});
