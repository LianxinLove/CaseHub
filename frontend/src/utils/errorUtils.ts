/**
 * 错误处理工具
 */

export interface AppError {
  code: string;
  statusCode: number;
  message: string;
  details?: unknown;
}

/**
 * 错误码映射表
 */
const ERROR_MESSAGES: Record<string, string> = {
  NETWORK_ERROR: '网络连接失败，请检查网络设置',
  VALIDATION_ERROR: '请求参数错误，请检查输入',
  UNAUTHORIZED: '请先登录',
  FORBIDDEN: '无权限访问',
  NOT_FOUND: '请求的资源不存在',
  CONFLICT: '操作冲突，请刷新后重试',
  FILE_TOO_LARGE: '文件大小超过限制',
  UNSUPPORTED_FORMAT: '不支持的文件格式',
  SERVER_ERROR: '服务器错误，请稍后重试',
  UNKNOWN_ERROR: '发生未知错误',
};

/**
 * 处理错误
 */
export function handleError(error: unknown): AppError {
  // 已经是 AppError 格式
  if (error && typeof error === 'object' && 'code' in error) {
    return error as AppError;
  }

  // Axios 错误
  if (error && typeof error === 'object' && 'response' in error) {
    const response = (error as { response?: { status?: number; data?: AppError } }).response;
    const statusCode = response?.status || 500;
    const responseData = response?.data;

    return {
      code: responseData?.code || 'UNKNOWN_ERROR',
      statusCode,
      message: responseData?.message || '请求失败',
      details: responseData?.details,
    };
  }

  // 标准错误对象
  if (error instanceof Error) {
    return {
      code: 'UNKNOWN_ERROR',
      statusCode: 500,
      message: error.message,
    };
  }

  // 未知错误
  return {
    code: 'UNKNOWN_ERROR',
    statusCode: 500,
    message: '发生未知错误',
  };
}

/**
 * 获取错误信息
 */
export function getErrorMessage(error: AppError): string {
  return ERROR_MESSAGES[error.code] || error.message;
}

/**
 * 判断是否为网络错误
 */
export function isNetworkError(error: unknown): boolean {
  if (error && typeof error === 'object') {
    return 'code' in error && (error as { code: string }).code === 'NETWORK_ERROR';
  }
  return false;
}

/**
 * 判断是否为验证错误
 */
export function isValidationError(error: unknown): boolean {
  if (error && typeof error === 'object') {
    return 'code' in error && (error as { code: string }).code === 'VALIDATION_ERROR';
  }
  return false;
}
