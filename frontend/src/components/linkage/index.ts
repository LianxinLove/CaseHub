/**
 * 联动功能组件统一导出
 */

export { SliceSynchronizer } from './SliceSynchronizer';
export { AnnotationMapper } from './AnnotationMapper';
export { CameraController } from './CameraController';
export { useCameraPath } from './CameraController';

// 坐标映射工具函数
export {
  Point2D,
  Point3D,
  SlicePosition,
  MappingConfig,
  map2DTo3D,
  map3DTo2D,
  getModelBounds,
  project3DToScreen,
  unprojectScreenToRay,
  distance2D,
  distance3D,
  isPointInBounds,
  createDefaultMappingConfig,
} from './coordinateMapping';
