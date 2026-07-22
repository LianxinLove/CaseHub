/**
 * 坐标映射工具
 * 用于 2D 图片坐标和 3D 模型坐标之间的转换
 */

import * as THREE from 'three';

/**
 * 2D 坐标点
 */
export interface Point2D {
  x: number;
  y: number;
}

/**
 * 3D 坐标点
 */
export interface Point3D {
  x: number;
  y: number;
  z: number;
}

/**
 * 切片位置
 */
export interface SlicePosition {
  axis: 'x' | 'y' | 'z';
  index: number;
  value: number;
}

/**
 * 坐标映射配置
 */
export interface MappingConfig {
  // 2D 图片尺寸
  imageSize: {
    width: number;
    height: number;
  };
  // 3D 模型边界框
  modelBounds: {
    min: Point3D;
    max: Point3D;
  };
  // 切片方向 (2D 图片对应的 3D 轴)
  sliceAxis: 'x' | 'y' | 'z';
  // 坐标缩放因子
  scaleFactors?: {
    x: number;
    y: number;
  };
}

/**
 * 将 2D 图片坐标转换为 3D 模型坐标
 * @param point2D 2D 坐标 (图片像素坐标)
 * @param config 映射配置
 * @returns 3D 坐标
 */
export function map2DTo3D(point2D: Point2D, config: MappingConfig): Point3D {
  const { imageSize, modelBounds, sliceAxis, scaleFactors = { x: 1, y: 1 } } = config;

  // 归一化 2D 坐标到 [0, 1] 范围
  const normalizedX = (point2D.x / imageSize.width) * scaleFactors.x;
  const normalizedY = (point2D.y / imageSize.height) * scaleFactors.y;

  // 计算 3D 坐标范围
  const rangeX = modelBounds.max.x - modelBounds.min.x;
  const rangeY = modelBounds.max.y - modelBounds.min.y;
  const rangeZ = modelBounds.max.z - modelBounds.min.z;

  let point3D: Point3D;

  // 根据切片方向映射坐标
  switch (sliceAxis) {
    case 'z':
      // XY 平面切片
      point3D = {
        x: modelBounds.min.x + normalizedX * rangeX,
        y: modelBounds.min.y + (1 - normalizedY) * rangeY, // Y 轴翻转
        z: (modelBounds.min.z + modelBounds.max.z) / 2, // 中间位置
      };
      break;
    case 'y':
      // XZ 平面切片
      point3D = {
        x: modelBounds.min.x + normalizedX * rangeX,
        y: (modelBounds.min.y + modelBounds.max.y) / 2, // 中间位置
        z: modelBounds.min.z + (1 - normalizedY) * rangeZ, // Z 轴翻转
      };
      break;
    case 'x':
      // YZ 平面切片
      point3D = {
        x: (modelBounds.min.x + modelBounds.max.x) / 2, // 中间位置
        y: modelBounds.min.y + (1 - normalizedY) * rangeY, // Y 轴翻转
        z: modelBounds.min.z + normalizedX * rangeZ,
      };
      break;
    default:
      throw new Error(`Invalid slice axis: ${sliceAxis}`);
  }

  return point3D;
}

/**
 * 将 3D 模型坐标转换为 2D 图片坐标
 * @param point3D 3D 坐标
 * @param config 映射配置
 * @returns 2D 坐标或 null (如果点不在切片平面上)
 */
export function map3DTo2D(point3D: Point3D, config: MappingConfig): Point2D | null {
  const { imageSize, modelBounds, sliceAxis, scaleFactors = { x: 1, y: 1 } } = config;

  const rangeX = modelBounds.max.x - modelBounds.min.x;
  const rangeY = modelBounds.max.y - modelBounds.min.y;
  const rangeZ = modelBounds.max.z - modelBounds.min.z;

  let normalizedX: number;
  let normalizedY: number;

  // 根据切片方向提取坐标
  switch (sliceAxis) {
    case 'z':
      // XY 平面切片
      normalizedX = (point3D.x - modelBounds.min.x) / rangeX;
      normalizedY = 1 - (point3D.y - modelBounds.min.y) / rangeY; // Y 轴翻转
      break;
    case 'y':
      // XZ 平面切片
      normalizedX = (point3D.x - modelBounds.min.x) / rangeX;
      normalizedY = 1 - (point3D.z - modelBounds.min.z) / rangeZ; // Z 轴翻转
      break;
    case 'x':
      // YZ 平面切片
      normalizedX = (point3D.z - modelBounds.min.z) / rangeZ;
      normalizedY = 1 - (point3D.y - modelBounds.min.y) / rangeY; // Y 轴翻转
      break;
    default:
      return null;
  }

  // 检查归一化坐标是否在有效范围内
  if (normalizedX < 0 || normalizedX > 1 || normalizedY < 0 || normalizedY > 1) {
    return null;
  }

  // 转换为像素坐标
  return {
    x: (normalizedX / scaleFactors.x) * imageSize.width,
    y: (normalizedY / scaleFactors.y) * imageSize.height,
  };
}

/**
 * 计算 3D 模型的边界框
 * @param mesh Three.js Mesh 对象
 * @returns 边界框
 */
export function getModelBounds(mesh: THREE.Object3D): { min: Point3D; max: Point3D } {
  const box = new THREE.Box3().setFromObject(mesh);
  const min = box.min.clone();
  const max = box.max.clone();

  // 稍微扩展边界框以包含整个模型
  const padding = 0.01;
  min.subScalar(padding);
  max.addScalar(padding);

  return {
    min: { x: min.x, y: min.y, z: min.z },
    max: { x: max.x, y: max.y, z: max.z },
  };
}

/**
 * 将 3D 坐标投影到 2D 屏幕坐标
 * @param point3D 3D 坐标
 * @param camera Three.js 相机
 * @param rendererWidth 渲染器宽度
 * @param rendererHeight 渲染器高度
 * @returns 2D 屏幕坐标或 null (如果点在相机后面)
 */
export function project3DToScreen(
  point3D: Point3D,
  camera: THREE.Camera,
  rendererWidth: number,
  rendererHeight: number
): Point2D | null {
  const vector = new THREE.Vector3(point3D.x, point3D.y, point3D.z);

  // 投影到标准化设备坐标 (NDC)
  vector.project(camera);

  // 检查点是否在相机后面
  if (vector.z > 1) {
    return null;
  }

  // 转换为屏幕坐标
  return {
    x: (vector.x * 0.5 + 0.5) * rendererWidth,
    y: (-(vector.y * 0.5) + 0.5) * rendererHeight,
  };
}

/**
 * 将 2D 屏幕坐标反投影到 3D 射线
 * @param point2D 2D 屏幕坐标
 * @param camera Three.js 相机
 * @param rendererWidth 渲染器宽度
 * @param rendererHeight 渲染器高度
 * @returns 3D 射线
 */
export function unprojectScreenToRay(
  point2D: Point2D,
  camera: THREE.Camera,
  rendererWidth: number,
  rendererHeight: number
): THREE.Ray {
  // 归一化设备坐标
  const ndc = {
    x: (point2D.x / rendererWidth) * 2 - 1,
    y: -(point2D.y / rendererHeight) * 2 + 1,
  };

  // 创建射线
  const raycaster = new THREE.Raycaster();
  raycaster.setFromCamera(
    new THREE.Vector2(ndc.x, ndc.y),
    camera
  );

  return raycaster.ray;
}

/**
 * 计算两个 2D 点之间的距离
 */
export function distance2D(p1: Point2D, p2: Point2D): number {
  return Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2));
}

/**
 * 计算两个 3D 点之间的距离
 */
export function distance3D(p1: Point3D, p2: Point3D): number {
  return Math.sqrt(
    Math.pow(p2.x - p1.x, 2) +
    Math.pow(p2.y - p1.y, 2) +
    Math.pow(p2.z - p1.z, 2)
  );
}

/**
 * 判断 3D 点是否在模型的边界框内
 */
export function isPointInBounds(point3D: Point3D, bounds: { min: Point3D; max: Point3D }): boolean {
  return (
    point3D.x >= bounds.min.x &&
    point3D.x <= bounds.max.x &&
    point3D.y >= bounds.min.y &&
    point3D.y <= bounds.max.y &&
    point3D.z >= bounds.min.z &&
    point3D.z <= bounds.max.z
  );
}

/**
 * 创建默认映射配置
 */
export function createDefaultMappingConfig(
  imageSize: { width: number; height: number },
  modelBounds: { min: Point3D; max: Point3D },
  sliceAxis: 'x' | 'y' | 'z' = 'z'
): MappingConfig {
  return {
    imageSize,
    modelBounds,
    sliceAxis,
    scaleFactors: { x: 1, y: 1 },
  };
}
