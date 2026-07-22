/**
 * 坐标映射工具单元测试
 */

import {
  Point2D,
  Point3D,
  MappingConfig,
  map2DTo3D,
  map3DTo2D,
  distance2D,
  distance3D,
  isPointInBounds,
  createDefaultMappingConfig,
} from '../coordinateMapping';

describe('坐标映射工具', () => {
  // 测试配置
  const mockConfig: MappingConfig = {
    imageSize: { width: 1000, height: 800 },
    modelBounds: {
      min: { x: -10, y: -10, z: -10 },
      max: { x: 10, y: 10, z: 10 },
    },
    sliceAxis: 'z',
    scaleFactors: { x: 1, y: 1 },
  };

  describe('map2DTo3D', () => {
    it('应该将 2D 中心点映射到 3D 中心点', () => {
      const point2D: Point2D = { x: 500, y: 400 };
      const point3D = map2DTo3D(point2D, mockConfig);

      expect(point3D.x).toBeCloseTo(0);
      expect(point3D.y).toBeCloseTo(0);
      expect(point3D.z).toBeCloseTo(0);
    });

    it('应该将 2D 左上角映射到 3D 对应位置', () => {
      const point2D: Point2D = { x: 0, y: 0 };
      const point3D = map2DTo3D(point2D, mockConfig);

      expect(point3D.x).toBeCloseTo(-10);
      expect(point3D.y).toBeCloseTo(10); // Y 轴翻转
      expect(point3D.z).toBeCloseTo(0);
    });

    it('应该将 2D 右下角映射到 3D 对应位置', () => {
      const point2D: Point2D = { x: 1000, y: 800 };
      const point3D = map2DTo3D(point2D, mockConfig);

      expect(point3D.x).toBeCloseTo(10);
      expect(point3D.y).toBeCloseTo(-10); // Y 轴翻转
      expect(point3D.z).toBeCloseTo(0);
    });

    it('应该支持不同的切片轴 (Y 轴)', () => {
      const configY: MappingConfig = { ...mockConfig, sliceAxis: 'y' };
      const point2D: Point2D = { x: 500, y: 400 };
      const point3D = map2DTo3D(point2D, configY);

      expect(point3D.x).toBeCloseTo(0);
      expect(point3D.y).toBeCloseTo(0); // 中间位置
      expect(point3D.z).toBeCloseTo(0);
    });

    it('应该支持不同的切片轴 (X 轴)', () => {
      const configX: MappingConfig = { ...mockConfig, sliceAxis: 'x' };
      const point2D: Point2D = { x: 500, y: 400 };
      const point3D = map2DTo3D(point2D, configX);

      expect(point3D.x).toBeCloseTo(0); // 中间位置
      expect(point3D.y).toBeCloseTo(0);
      expect(point3D.z).toBeCloseTo(0);
    });

    it('应该支持缩放因子', () => {
      const configWithScale: MappingConfig = {
        ...mockConfig,
        scaleFactors: { x: 0.5, y: 0.5 },
      };
      const point2D: Point2D = { x: 500, y: 400 };
      const point3D = map2DTo3D(point2D, configWithScale);

      // 缩放后应该映射到更小的范围
      expect(point3D.x).toBeCloseTo(0);
      expect(point3D.y).toBeCloseTo(0);
    });
  });

  describe('map3DTo2D', () => {
    it('应该将 3D 中心点映射到 2D 中心点', () => {
      const point3D: Point3D = { x: 0, y: 0, z: 0 };
      const point2D = map3DTo2D(point3D, mockConfig);

      expect(point2D).not.toBeNull();
      expect(point2D!.x).toBeCloseTo(500);
      expect(point2D!.y).toBeCloseTo(400);
    });

    it('应该将 3D 边界点映射到 2D 边界', () => {
      const point3D: Point3D = { x: -10, y: 10, z: 0 };
      const point2D = map3DTo2D(point3D, mockConfig);

      expect(point2D).not.toBeNull();
      expect(point2D!.x).toBeCloseTo(0);
      expect(point2D!.y).toBeCloseTo(0);
    });

    it('应该对超出边界的点返回 null', () => {
      const point3D: Point3D = { x: 20, y: 0, z: 0 }; // 超出边界
      const point2D = map3DTo2D(point3D, mockConfig);

      expect(point2D).toBeNull();
    });

    it('应该支持不同切片轴的反向映射', () => {
      const configY: MappingConfig = { ...mockConfig, sliceAxis: 'y' };
      const point3D: Point3D = { x: 0, y: 0, z: 0 };
      const point2D = map3DTo2D(point3D, configY);

      expect(point2D).not.toBeNull();
      expect(point2D!.x).toBeCloseTo(500);
      expect(point2D!.y).toBeCloseTo(400);
    });
  });

  describe('双向映射一致性', () => {
    it('2D → 3D → 2D 应该得到近似相同的结果', () => {
      const original2D: Point2D = { x: 250, y: 300 };
      const point3D = map2DTo3D(original2D, mockConfig);
      const mapped2D = map3DTo2D(point3D, mockConfig);

      expect(mapped2D).not.toBeNull();
      expect(mapped2D!.x).toBeCloseTo(original2D.x, 0);
      expect(mapped2D!.y).toBeCloseTo(original2D.y, 0);
    });

    it('3D → 2D → 3D 应该得到近似相同的结果', () => {
      const original3D: Point3D = { x: 5, y: -3, z: 0 };
      const point2D = map3DTo2D(original3D, mockConfig);
      expect(point2D).not.toBeNull();

      const mapped3D = map2DTo3D(point2D!, mockConfig);

      expect(mapped3D.x).toBeCloseTo(original3D.x);
      expect(mapped3D.y).toBeCloseTo(original3D.y);
      expect(mapped3D.z).toBeCloseTo(original3D.z);
    });
  });

  describe('distance2D', () => {
    it('应该正确计算两点间距离', () => {
      const p1: Point2D = { x: 0, y: 0 };
      const p2: Point2D = { x: 3, y: 4 };

      expect(distance2D(p1, p2)).toBe(5);
    });

    it('相同点距离应为 0', () => {
      const p1: Point2D = { x: 5, y: 5 };
      const p2: Point2D = { x: 5, y: 5 };

      expect(distance2D(p1, p2)).toBe(0);
    });
  });

  describe('distance3D', () => {
    it('应该正确计算两点间距离', () => {
      const p1: Point3D = { x: 0, y: 0, z: 0 };
      const p2: Point3D = { x: 3, y: 4, z: 0 };

      expect(distance3D(p1, p2)).toBe(5);
    });

    it('应该正确计算 3D 空间对角线距离', () => {
      const p1: Point3D = { x: 0, y: 0, z: 0 };
      const p2: Point3D = { x: 1, y: 1, z: 1 };

      expect(distance3D(p1, p2)).toBeCloseTo(Math.sqrt(3));
    });

    it('相同点距离应为 0', () => {
      const p1: Point3D = { x: 5, y: 5, z: 5 };
      const p2: Point3D = { x: 5, y: 5, z: 5 };

      expect(distance3D(p1, p2)).toBe(0);
    });
  });

  describe('isPointInBounds', () => {
    const bounds = {
      min: { x: -5, y: -5, z: -5 },
      max: { x: 5, y: 5, z: 5 },
    };

    it('应该正确判断边界内的点', () => {
      const point: Point3D = { x: 0, y: 0, z: 0 };
      expect(isPointInBounds(point, bounds)).toBe(true);
    });

    it('应该正确判断边界上的点', () => {
      const point1: Point3D = { x: 5, y: 0, z: 0 };
      expect(isPointInBounds(point1, bounds)).toBe(true);

      const point2: Point3D = { x: -5, y: -5, z: -5 };
      expect(isPointInBounds(point2, bounds)).toBe(true);
    });

    it('应该正确判断边界外的点', () => {
      const point: Point3D = { x: 6, y: 0, z: 0 };
      expect(isPointInBounds(point, bounds)).toBe(false);
    });
  });

  describe('createDefaultMappingConfig', () => {
    it('应该创建默认配置', () => {
      const imageSize = { width: 800, height: 600 };
      const modelBounds = {
        min: { x: -10, y: -10, z: -10 },
        max: { x: 10, y: 10, z: 10 },
      };

      const config = createDefaultMappingConfig(imageSize, modelBounds, 'z');

      expect(config.imageSize).toEqual(imageSize);
      expect(config.modelBounds).toEqual(modelBounds);
      expect(config.sliceAxis).toBe('z');
      expect(config.scaleFactors).toEqual({ x: 1, y: 1 });
    });
  });
});
