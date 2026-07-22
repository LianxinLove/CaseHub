# 医学病例评审工作台 - 技术方案设计文档

## 一、系统架构

### 1.1 整体架构

```
┌─────────────────────────────────────────────────────────────────┐
│                        前端层 (Frontend)                        │
│                   React + TypeScript + Vite                     │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌───────────────┐  ┌───────────────┐  ┌───────────────┐       │
│  │   Pages       │  │   Components  │  │     Stores    │       │
│  │               │  │               │  │               │       │
│  │ CaseList      │  │ CaseCard      │  │ caseStore     │       │
│  │ CaseDetail    │  │ AssetGrid     │  │ assetStore    │       │
│  │ ImagePreview  │  │ ImageViewer   │  │ uiStore       │       │
│  │ Model3DView   │  │ ModelViewer   │  │               │       │
│  │ ReviewPage    │  │ ReviewForm    │  │               │       │
│  └───────────────┘  └───────────────┘  └───────────────┘       │
│                                                                   │
│  ┌───────────────┐  ┌───────────────┐  ┌───────────────┐       │
│  │    Hooks      │  │   Services    │  │    Utils      │       │
│  │               │  │               │  │               │       │
│  │ useCaseData   │  │ apiClient     │  │ errorUtils    │       │
│  │ useAssetData  │  │ caseService   │  │ dateUtils     │       │
│  │ use3DModel    │  │ assetService  │  │ modelUtils    │       │
│  └───────────────┘  └───────────────┘  └───────────────┘       │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
                              ↓ HTTP/REST
┌─────────────────────────────────────────────────────────────────┐
│                        后端层 (Backend)                         │
│                     NestJS + TypeScript                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐             │
│  │Controller层 │  │ Service层   │  │Repository层 │             │
│  │             │  │             │  │             │             │
│  │ 路由定义    │  │ 业务逻辑    │  │ 数据访问    │             │
│  │ 参数验证    │  │ 数据转换    │  │ SQL执行     │             │
│  │ 响应封装    │  │ 事务处理    │  │ 结果映射    │             │
│  └─────────────┘  └─────────────┘  └─────────────┘             │
│                                                                   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                     中间件层                              │   │
│  │  异常过滤 │ 日志拦截 │ 验证管道 │ 文件上传 │ CORS      │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                        数据层 (Data)                             │
│                   SQLite (better-sqlite3)                       │
├─────────────────────────────────────────────────────────────────┤
│  cases │ assets │ annotations │ reviews │ logs │ tags           │
└─────────────────────────────────────────────────────────────────┘
```

### 1.2 模块划分

#### 前端模块结构

```
src/
├── App.tsx                 # 应用根组件
├── main.tsx                # 应用入口
├── index.html              # HTML 模板
│
├── pages/                  # 页面组件
│   ├── CaseListPage/      # 病例列表页
│   ├── CaseDetailPage/    # 病例详情页
│   ├── ReviewPage/        # 评审结论页
│   └── ErrorPage/         # 错误页
│
├── components/             # 业务组件
│   ├── case/              # 病例相关组件
│   │   ├── CaseCard.tsx
│   │   ├── CaseStatusBadge.tsx
│   │   └── CaseFilter.tsx
│   ├── asset/             # 素材相关组件
│   │   ├── AssetGrid.tsx
│   │   ├── AssetCard.tsx
│   │   ├── AssetUpload.tsx
│   │   └── AssetTypeIcon.tsx
│   ├── viewer/            # 查看器组件
│   │   ├── ImageViewer.tsx
│   │   ├── ImageComparison.tsx
│   │   ├── ModelViewer.tsx
│   │   └── ViewerControls.tsx
│   ├── annotation/        # 标注相关组件
│   │   ├── AnnotationList.tsx
│   │   ├── AnnotationMarker.tsx
│   │   └── AnnotationForm.tsx
│   └── common/            # 通用组件
│       ├── Button.tsx
│       ├── Input.tsx
│       ├── Modal.tsx
│       └── LoadingSpinner.tsx
│
├── stores/                 # 状态管理
│   ├── caseStore.ts       # 病例状态
│   ├── assetStore.ts      # 素材状态
│   ├── uiStore.ts         # UI状态
│   └── index.ts           # Store导出
│
├── services/               # API服务
│   ├── apiClient.ts       # Axios实例
│   ├── caseService.ts     # 病例API
│   ├── assetService.ts    # 素材API
│   ├── annotationService.ts # 标注API
│   └── reviewService.ts   # 评审API
│
├── hooks/                  # 自定义Hooks
│   ├── useCaseData.ts
│   ├── useAssetData.ts
│   ├── use3DModel.ts
│   └── useDebounce.ts
│
├── utils/                  # 工具函数
│   ├── errorUtils.ts      # 错误处理
│   ├── dateUtils.ts       # 日期处理
│   └── modelUtils.ts      # 3D模型工具
│
├── types/                  # 类型定义
│   ├── case.types.ts
│   ├── asset.types.ts
│   ├── annotation.types.ts
│   └── api.types.ts
│
└── styles/                 # 样式文件
    └── global.css
```

#### 后端模块结构

```
src/
├── main.ts                 # 应用入口
├── app.module.ts           # 根模块
│
├── common/                 # 公共模块
│   ├── filters/           # 异常过滤器
│   │   ├── http-exception.filter.ts
│   │   └── not-found.exception.filter.ts
│   ├── interceptors/      # 拦截器
│   │   ├── logging.interceptor.ts
│   │   └── transform.interceptor.ts
│   ├── pipes/             # 验证管道
│   │   └── validation.pipe.ts
│   ├── decorators/        # 自定义装饰器
│   │   └── user.decorator.ts
│   └── dtos/              # 数据传输对象
│       └── base.dto.ts
│
├── config/                 # 配置文件
│   ├── database.config.ts
│   └── app.config.ts
│
├── database/               # 数据库模块
│   ├── database.module.ts
│   └── migrations/         # 数据库迁移
│
├── modules/                # 业务模块
│   ├── case/              # 病例模块
│   │   ├── case.module.ts
│   │   ├── case.controller.ts
│   │   ├── case.service.ts
│   │   ├── case.repository.ts
│   │   ├── dto/
│   │   └── entities/
│   │
│   ├── asset/             # 素材模块
│   │   ├── asset.module.ts
│   │   ├── asset.controller.ts
│   │   ├── asset.service.ts
│   │   ├── asset.repository.ts
│   │   ├── dto/
│   │   └── entities/
│   │
│   ├── annotation/        # 标注模块
│   │   ├── annotation.module.ts
│   │   ├── annotation.controller.ts
│   │   ├── annotation.service.ts
│   │   ├── annotation.repository.ts
│   │   ├── dto/
│   │   └── entities/
│   │
│   ├── review/            # 评审模块
│   │   ├── review.module.ts
│   │   ├── review.controller.ts
│   │   ├── review.service.ts
│   │   ├── review.repository.ts
│   │   ├── dto/
│   │   └── entities/
│   │
│   ├── log/               # 日志模块
│   │   ├── log.module.ts
│   │   ├── log.controller.ts
│   │   ├── log.service.ts
│   │   └── log.repository.ts
│   │
│   └── ai/                # AI辅助模块
│       ├── ai.module.ts
│       ├── ai.controller.ts
│       └── ai.service.ts
│
├── utils/                  # 工具函数
│   ├── date.utils.ts
│   └── error.utils.ts
│
└── database/              # 数据库文件目录
    └── medical-review.db
```

---

## 二、数据结构设计

### 2.1 数据库表结构

#### 2.1.1 病例表 (cases)

```sql
CREATE TABLE cases (
    -- 主键
    id TEXT PRIMARY KEY,

    -- 患者信息（脱敏）
    patient_name TEXT NOT NULL,           -- 患者姓名（脱敏）
    patient_age INTEGER,                  -- 患者年龄

    -- 病例信息
    review_type TEXT NOT NULL,             -- 评审类型：image_review|preoperative|postoperative
    status TEXT NOT NULL DEFAULT 'pending', -- 状态：pending|in_progress|completed|archived
    priority TEXT NOT NULL DEFAULT 'normal', -- 优先级：urgent|normal|low

    -- 描述信息
    diagnosis TEXT,                       -- 诊断结果
    description TEXT,                      -- 病例描述

    -- 审核信息
    created_by TEXT NOT NULL,              -- 创建人
    assigned_to TEXT,                      -- 分配给（评审负责人）
    review_date TEXT,                       -- 计划评审日期

    -- 时间戳
    created_at TEXT NOT NULL,              -- ISO 8601 格式
    updated_at TEXT NOT NULL,              -- ISO 8601 格式
    completed_at TEXT                      -- 完成时间
);

-- 索引
CREATE INDEX idx_cases_status ON cases(status);
CREATE INDEX idx_cases_priority ON cases(priority);
CREATE INDEX idx_cases_review_type ON cases(review_type);
CREATE INDEX idx_cases_created_at ON cases(created_at DESC);
```

**数据示例**：
```json
{
  "id": "CASE-2024-001",
  "patientName": "张**",
  "patientAge": 45,
  "reviewType": "preoperative",
  "status": "in_progress",
  "priority": "urgent",
  "diagnosis": "主动脉瓣狭窄",
  "description": "患者主诉胸闷气短，需术前评估瓣膜情况",
  "createdBy": "dr_wang",
  "assignedTo": "dr_li",
  "reviewDate": "2024-01-20",
  "createdAt": "2024-01-15T10:30:00Z",
  "updatedAt": "2024-01-15T14:20:00Z",
  "completedAt": null
}
```

#### 2.1.2 素材表 (assets)

```sql
CREATE TABLE assets (
    -- 主键
    id TEXT PRIMARY KEY,

    -- 关联信息
    case_id TEXT NOT NULL,                -- 关联病例ID
    category TEXT NOT NULL,                -- 分类：image|model|document

    -- 文件信息
    name TEXT NOT NULL,                     -- 文件名
    format TEXT NOT NULL,                   -- 格式：jpg|png|stl|obj|glb|gltf|pdf
    file_path TEXT NOT NULL,               -- 文件存储路径
    file_size INTEGER NOT NULL,            -- 文件大小（字节）
    thumbnail_path TEXT,                    -- 缩略图路径

    -- 元数据（JSON 字符串）
    metadata TEXT,                         -- JSON格式的元数据

    -- 3D模型特定字段
    model_metadata TEXT,                   -- 3D模型元数据：顶点数、面数等

    -- 排序和状态
    sort_order INTEGER DEFAULT 0,          -- 排序顺序
    status TEXT DEFAULT 'active',         -- 状态：active|deleted|processing

    -- 时间戳
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    uploaded_by TEXT NOT NULL,

    -- 外键约束
    FOREIGN KEY (case_id) REFERENCES cases(id) ON DELETE CASCADE
);

-- 索引
CREATE INDEX idx_assets_case_id ON assets(case_id);
CREATE INDEX idx_assets_category ON assets(category);
CREATE INDEX idx_assets_status ON assets(status);
```

**metadata 字段结构**：
```json
{
  "image": {
    "width": 1920,
    "height": 1080,
    "modality": "CT",
    "sliceLocation": "coronal",
    "seriesNumber": "Series 001"
  },
  "model": {
    "vertices": 15000,
    "faces": 28000,
    "volume": "125.5 cm³",
    "anatomicalStructure": "aorta"
  }
}
```

**数据示例**：
```json
{
  "id": "AST-2024-001",
  "caseId": "CASE-2024-001",
  "category": "model",
  "name": "aorta.stl",
  "format": "stl",
  "filePath": "./public/assets/CASE-2024-001/aorta.stl",
  "fileSize": 4194304,
  "thumbnailPath": "./public/assets/CASE-2024-001/aorta_thumb.png",
  "metadata": "{\"vertices\": 15000, \"faces\": 28000, \"anatomicalStructure\": \"aorta\"}",
  "sortOrder": 1,
  "status": "active",
  "createdAt": "2024-01-15T10:35:00Z",
  "updatedAt": "2024-01-15T10:35:00Z",
  "uploadedBy": "dr_wang"
}
```

#### 2.1.3 标注表 (annotations)

```sql
CREATE TABLE annotations (
    -- 主键
    id TEXT PRIMARY KEY,

    -- 关联信息
    asset_id TEXT NOT NULL,               -- 关联素材ID
    case_id TEXT NOT NULL,                -- 关联病例ID（冗余，便于查询）

    -- 标注信息
    type TEXT NOT NULL,                    -- 类型：marker|measurement|region|note
    position TEXT NOT NULL,                -- JSON格式的位置信息
    content TEXT,                          -- 标注内容

    -- 附加信息
    color TEXT,                            -- 标注颜色
    metadata TEXT,                         -- 额外元数据

    -- 审核信息
    author TEXT NOT NULL,                  -- 标注创建人
    is_resolved INTEGER DEFAULT 0,        -- 是否已解决：0|1

    -- 时间戳
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,

    -- 外键约束
    FOREIGN KEY (asset_id) REFERENCES assets(id) ON DELETE CASCADE,
    FOREIGN KEY (case_id) REFERENCES cases(id) ON DELETE CASCADE
);

-- 索引
CREATE INDEX idx_annotations_asset_id ON annotations(asset_id);
CREATE INDEX idx_annotations_case_id ON annotations(case_id);
CREATE INDEX idx_annotations_type ON annotations(type);
CREATE INDEX idx_annotations_author ON annotations(author);
```

**position 字段结构**：
```json
{
  "marker": {
    "x": 10.5,
    "y": 20.3,
    "z": 15.2
  },
  "measurement": {
    "start": { "x": 10.5, "y": 20.3, "z": 15.2 },
    "end": { "x": 15.8, "y": 25.6, "z": 18.4 }
  },
  "region": {
    "points": [
      { "x": 10, "y": 20, "z": 15 },
      { "x": 15, "y": 25, "z": 18 },
      { "x": 12, "y": 22, "z": 16 }
    ]
  },
  "image2D": {
    "x": 150,
    "y": 200,
    "width": 50,
    "height": 30
  }
}
```

#### 2.1.4 评审表 (reviews)

```sql
CREATE TABLE reviews (
    -- 主键
    id TEXT PRIMARY KEY,

    -- 关联信息
    case_id TEXT NOT NULL,                -- 关联病例ID

    -- 评审结论
    conclusion TEXT NOT NULL,             -- 结论：approved|needs_revision|rejected|refer_to_specialist
    findings TEXT,                         -- 主要发现（Markdown）
    recommendations TEXT,                  -- 后续建议（Markdown）

    -- 审核信息
    reviewer TEXT NOT NULL,                -- 评审人
    reviewer_role TEXT,                    -- 评审人角色

    -- 后续跟进
    follow_up_required INTEGER DEFAULT 0, -- 是否需要后续跟进
    follow_up_date TEXT,                   -- 跟进日期

    -- 时间戳
    submitted_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,

    -- 外键约束
    FOREIGN KEY (case_id) REFERENCES cases(id) ON DELETE CASCADE
);

-- 索引
CREATE INDEX idx_reviews_case_id ON reviews(case_id);
CREATE INDEX idx_reviews_reviewer ON reviews(reviewer);
CREATE INDEX idx_reviews_conclusion ON reviews(conclusion);
```

#### 2.1.5 操作日志表 (logs)

```sql
CREATE TABLE logs (
    -- 主键
    id TEXT PRIMARY KEY,

    -- 日志信息
    timestamp TEXT NOT NULL,              -- 操作时间
    user TEXT NOT NULL,                   -- 操作用户
    action TEXT NOT NULL,                 -- 操作类型

    -- 目标信息
    target_type TEXT,                     -- 目标类型：case|asset|annotation|review
    target_id TEXT,                       -- 目标ID

    -- 详细信息
    details TEXT,                         -- 详细信息（JSON）
    ip_address TEXT,                      -- IP地址
    user_agent TEXT,                      -- 用户代理

    -- 结果
    status TEXT DEFAULT 'success',       -- 状态：success|failure
    error_message TEXT                     -- 错误信息
);

-- 索引
CREATE INDEX idx_logs_timestamp ON logs(timestamp DESC);
CREATE INDEX idx_logs_user ON logs(user);
CREATE INDEX idx_logs_action ON logs(action);
CREATE INDEX idx_logs_target ON logs(target_type, target_id);
```

#### 2.1.6 标签表 (tags)

```sql
CREATE TABLE tags (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,            -- 标签名
    color TEXT NOT NULL,                   -- 颜色（十六进制）
    category TEXT,                        -- 分类：predefined|custom|ai_suggested
    created_at TEXT NOT NULL
);

-- 病例-标签关联表
CREATE TABLE case_tags (
    case_id TEXT NOT NULL,
    tag_id TEXT NOT NULL,
    created_at TEXT NOT NULL,
    PRIMARY KEY (case_id, tag_id),
    FOREIGN KEY (case_id) REFERENCES cases(id) ON DELETE CASCADE,
    FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
);
```

### 2.2 TypeScript 类型定义

#### 2.2.1 病例类型

```typescript
// src/types/case.types.ts

export type CaseStatus = 'pending' | 'in_progress' | 'completed' | 'archived';
export type CasePriority = 'urgent' | 'normal' | 'low';
export type ReviewType = 'image_review' | 'preoperative' | 'postoperative';

export interface Case {
  id: string;
  patientName: string;        // 脱敏患者名
  patientAge?: number;
  reviewType: ReviewType;
  status: CaseStatus;
  priority: CasePriority;
  diagnosis?: string;
  description?: string;
  createdBy: string;
  assignedTo?: string;
  reviewDate?: string;        // ISO 8601 日期格式
  createdAt: string;          // ISO 8601
  updatedAt: string;          // ISO 8601
  completedAt?: string;       // ISO 8601
}

export interface CaseCreateDto {
  patientName: string;
  patientAge?: number;
  reviewType: ReviewType;
  priority?: CasePriority;
  diagnosis?: string;
  description?: string;
  assignedTo?: string;
  reviewDate?: string;
}

export interface CaseUpdateDto {
  patientName?: string;
  patientAge?: number;
  status?: CaseStatus;
  priority?: CasePriority;
  diagnosis?: string;
  description?: string;
  assignedTo?: string;
  reviewDate?: string;
}

export interface CaseFilterDto {
  status?: CaseStatus;
  priority?: CasePriority;
  reviewType?: ReviewType;
  search?: string;           // 搜索病例编号或患者名
  page?: number;
  limit?: number;
}
```

#### 2.2.2 素材类型

```typescript
// src/types/asset.types.ts

export type AssetCategory = 'image' | 'model' | 'document';
export type AssetFormat = 'jpg' | 'png' | 'stl' | 'obj' | 'glb' | 'gltf' | 'pdf';
export type AssetStatus = 'active' | 'deleted' | 'processing';

export interface ImageMetadata {
  width: number;
  height: number;
  modality?: string;         // CT, MRI, X-Ray
  sliceLocation?: string;
  seriesNumber?: string;
}

export interface ModelMetadata {
  vertices: number;
  faces: number;
  volume?: string;
  anatomicalStructure?: string;
}

export interface Asset {
  id: string;
  caseId: string;
  category: AssetCategory;
  name: string;
  format: AssetFormat;
  filePath: string;
  fileSize: number;
  thumbnailPath?: string;
  metadata?: string;         // JSON 字符串
  modelMetadata?: string;    // 3D模型特定元数据
  sortOrder: number;
  status: AssetStatus;
  createdAt: string;
  updatedAt: string;
  uploadedBy: string;
}

export interface AssetCreateDto {
  caseId: string;
  category: AssetCategory;
  name: string;
  format: AssetFormat;
  filePath: string;
  fileSize: number;
  thumbnailPath?: string;
  metadata?: string;
  sortOrder?: number;
}

export interface AssetUploadResponse {
  assetId: string;
  url: string;
  thumbnailUrl?: string;
}
```

#### 2.2.3 标注类型

```typescript
// src/types/annotation.types.ts

export type AnnotationType = 'marker' | 'measurement' | 'region' | 'note';

export interface Position3D {
  x: number;
  y: number;
  z: number;
}

export interface Position2D {
  x: number;
  y: number;
  width?: number;
  height?: number;
}

export interface Annotation {
  id: string;
  assetId: string;
  caseId: string;
  type: AnnotationType;
  position: string;          // JSON 字符串
  content?: string;
  color?: string;
  metadata?: string;
  author: string;
  isResolved: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AnnotationCreateDto {
  assetId: string;
  caseId: string;
  type: AnnotationType;
  position: string | Position3D | Position2D;
  content?: string;
  color?: string;
  metadata?: string;
}
```

#### 2.2.4 评审类型

```typescript
// src/types/review.types.ts

export type ReviewConclusion = 'approved' | 'needs_revision' | 'rejected' | 'refer_to_specialist';

export interface Review {
  id: string;
  caseId: string;
  conclusion: ReviewConclusion;
  findings?: string;        // Markdown
  recommendations?: string;   // Markdown
  reviewer: string;
  reviewerRole?: string;
  followUpRequired: boolean;
  followUpDate?: string;
  submittedAt: string;
  updatedAt: string;
}

export interface ReviewCreateDto {
  caseId: string;
  conclusion: ReviewConclusion;
  findings?: string;
  recommendations?: string;
  followUpRequired?: boolean;
  followUpDate?: string;
}
```

---

## 三、API 接口设计

### 3.1 接口规范

#### 3.1.1 通用规范

- **基础URL**: `/api/v1`
- **请求格式**: `application/json`
- **响应格式**: `application/json`
- **字符编码**: `UTF-8`
- **时间格式**: ISO 8601 (如: `2024-01-15T10:30:00Z`)

#### 3.1.2 响应结构

**成功响应**：
```typescript
interface ApiResponse<T> {
  success: true;
  data: T;
  message?: string;
  timestamp: string;
}
```

**错误响应**：
```typescript
interface ApiError {
  success: false;
  error: {
    code: string;           // 错误码
    message: string;        // 错误信息
    details?: any;          // 详细信息
  };
  timestamp: string;
}
```

#### 3.1.3 分页响应

```typescript
interface PaginatedResponse<T> {
  success: true;
  data: {
    items: T[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  };
  timestamp: string;
}
```

#### 3.1.4 状态码

| 状态码 | 说明 |
|--------|------|
| 200 | 成功 |
| 201 | 创建成功 |
| 400 | 请求参数错误 |
| 401 | 未授权 |
| 403 | 禁止访问 |
| 404 | 资源不存在 |
| 409 | 资源冲突 |
| 413 | 文件过大 |
| 415 | 不支持的媒体类型 |
| 500 | 服务器错误 |

### 3.2 病例模块 API

#### 3.2.1 获取病例列表

```http
GET /api/v1/cases
```

**查询参数**：
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| status | CaseStatus | 否 | 按状态筛选 |
| priority | CasePriority | 否 | 按优先级筛选 |
| reviewType | ReviewType | 否 | 按评审类型筛选 |
| search | string | 否 | 搜索病例编号或患者名 |
| page | number | 否 | 页码，默认1 |
| limit | number | 否 | 每页数量，默认20 |

**响应示例**：
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "CASE-2024-001",
        "patientName": "张**",
        "patientAge": 45,
        "reviewType": "preoperative",
        "status": "in_progress",
        "priority": "urgent",
        "diagnosis": "主动脉瓣狭窄",
        "createdBy": "dr_wang",
        "assignedTo": "dr_li",
        "reviewDate": "2024-01-20",
        "createdAt": "2024-01-15T10:30:00Z",
        "updatedAt": "2024-01-15T14:20:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 1,
      "totalPages": 1
    }
  },
  "timestamp": "2024-01-15T14:30:00Z"
}
```

#### 3.2.2 获取病例详情

```http
GET /api/v1/cases/:id
```

**路径参数**：
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | string | 是 | 病例ID |

**响应示例**：
```json
{
  "success": true,
  "data": {
    "id": "CASE-2024-001",
    "patientName": "张**",
    "patientAge": 45,
    "reviewType": "preoperative",
    "status": "in_progress",
    "priority": "urgent",
    "diagnosis": "主动脉瓣狭窄",
    "description": "患者主诉胸闷气短，需术前评估瓣膜情况",
    "createdBy": "dr_wang",
    "assignedTo": "dr_li",
    "reviewDate": "2024-01-20",
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-01-15T14:20:00Z",
    "completedAt": null,
    "assets": [],
    "tags": [],
    "logs": []
  },
  "timestamp": "2024-01-15T14:30:00Z"
}
```

#### 3.2.3 创建病例

```http
POST /api/v1/cases
```

**请求体**：
```json
{
  "patientName": "张**",
  "patientAge": 45,
  "reviewType": "preoperative",
  "priority": "urgent",
  "diagnosis": "主动脉瓣狭窄",
  "description": "患者主诉胸闷气短",
  "assignedTo": "dr_li",
  "reviewDate": "2024-01-20"
}
```

**响应示例**：
```json
{
  "success": true,
  "data": {
    "id": "CASE-2024-001",
    "status": "pending",
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-01-15T10:30:00Z"
  },
  "message": "病例创建成功",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

#### 3.2.4 更新病例

```http
PUT /api/v1/cases/:id
```

#### 3.2.5 删除病例

```http
DELETE /api/v1/cases/:id
```

### 3.3 素材模块 API

#### 3.3.1 获取病例素材列表

```http
GET /api/v1/cases/:caseId/assets
```

**响应示例**：
```json
{
  "success": true,
  "data": [
    {
      "id": "AST-2024-001",
      "caseId": "CASE-2024-001",
      "category": "model",
      "name": "aorta.stl",
      "format": "stl",
      "filePath": "/assets/CASE-2024-001/aorta.stl",
      "fileSize": 4194304,
      "thumbnailPath": "/assets/CASE-2024-001/aorta_thumb.png",
      "sortOrder": 1,
      "status": "active",
      "createdAt": "2024-01-15T10:35:00Z",
      "uploadedBy": "dr_wang"
    }
  ],
  "timestamp": "2024-01-15T14:30:00Z"
}
```

#### 3.3.2 上传素材

```http
POST /api/v1/cases/:caseId/assets
Content-Type: multipart/form-data
```

**表单参数**：
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| file | File | 是 | 上传的文件 |
| category | AssetCategory | 是 | 素材分类 |
| name | string | 否 | 文件名（默认使用原文件名） |
| sortOrder | number | 否 | 排序顺序 |

**响应示例**：
```json
{
  "success": true,
  "data": {
    "assetId": "AST-2024-001",
    "url": "/assets/CASE-2024-001/aorta.stl",
    "thumbnailUrl": "/assets/CASE-2024-001/aorta_thumb.png"
  },
  "message": "素材上传成功",
  "timestamp": "2024-01-15T10:35:00Z"
}
```

#### 3.3.3 获取素材文件

```http
GET /api/v1/assets/:id/file
```

**响应**：直接返回文件流

#### 3.3.4 删除素材

```http
DELETE /api/v1/assets/:id
```

### 3.4 标注模块 API

#### 3.4.1 获取素材标注列表

```http
GET /api/v1/assets/:assetId/annotations
```

**响应示例**：
```json
{
  "success": true,
  "data": [
    {
      "id": "ANNO-001",
      "assetId": "AST-2024-001",
      "caseId": "CASE-2024-001",
      "type": "marker",
      "position": "{\"x\": 10.5, \"y\": 20.3, \"z\": 15.2}",
      "content": "此处可见瓣膜钙化",
      "color": "#ff0000",
      "author": "dr_li",
      "isResolved": false,
      "createdAt": "2024-01-15T14:30:00Z",
      "updatedAt": "2024-01-15T14:30:00Z"
    }
  ],
  "timestamp": "2024-01-15T14:30:00Z"
}
```

#### 3.4.2 创建标注

```http
POST /api/v1/assets/:assetId/annotations
```

**请求体**：
```json
{
  "caseId": "CASE-2024-001",
  "type": "marker",
  "position": "{\"x\": 10.5, \"y\": 20.3, \"z\": 15.2}",
  "content": "此处可见瓣膜钙化",
  "color": "#ff0000"
}
```

#### 3.4.3 更新标注

```http
PUT /api/v1/annotations/:id
```

#### 3.4.4 删除标注

```http
DELETE /api/v1/annotations/:id
```

### 3.5 评审模块 API

#### 3.5.1 获取评审结论

```http
GET /api/v1/cases/:caseId/review
```

#### 3.5.2 提交评审结论

```http
POST /api/v1/cases/:caseId/review
```

**请求体**：
```json
{
  "conclusion": "approved",
  "findings": "## 主要发现\\n\\n1. 主动脉瓣中度狭窄\\n2. 瓣膜钙化明显",
  "recommendations": "## 建议\\n\\n1. 建议手术治疗\\n2. 术前完善心功能检查",
  "followUpRequired": true,
  "followUpDate": "2024-01-25"
}
```

### 3.6 日志模块 API

#### 3.6.1 获取病例操作日志

```http
GET /api/v1/cases/:caseId/logs
```

**响应示例**：
```json
{
  "success": true,
  "data": [
    {
      "id": "LOG-001",
      "timestamp": "2024-01-15T14:30:00Z",
      "user": "dr_li",
      "action": "create_annotation",
      "targetType": "annotation",
      "targetId": "ANNO-001",
      "details": "{\"content\": \"此处可见瓣膜钙化\"}",
      "status": "success"
    },
    {
      "id": "LOG-002",
      "timestamp": "2024-01-15T14:25:00Z",
      "user": "dr_wang",
      "action": "upload_asset",
      "targetType": "asset",
      "targetId": "AST-2024-001",
      "details": "{\"fileName\": \"aorta.stl\", \"fileSize\": 4194304}",
      "status": "success"
    }
  ],
  "timestamp": "2024-01-15T15:00:00Z"
}
```

---

## 四、状态管理设计

### 4.1 Zustand Store 结构

#### 4.1.1 病例 Store

```typescript
// src/stores/caseStore.ts

import { create } from 'zustand';
import { Case, CaseFilter } from '../types/case.types';

interface CaseState {
  // 状态
  cases: Case[];
  currentCase: Case | null;
  loading: boolean;
  error: string | null;

  // 操作
  fetchCases: (filter?: CaseFilter) => Promise<void>;
  fetchCaseById: (id: string) => Promise<void>;
  createCase: (data: CaseCreateDto) => Promise<void>;
  updateCase: (id: string, data: CaseUpdateDto) => Promise<void>;
  deleteCase: (id: string) => Promise<void>;
  setCurrentCase: (case: Case | null) => void;
  clearError: () => void;
}

export const useCaseStore = create<CaseState>((set, get) => ({
  // 初始状态
  cases: [],
  currentCase: null,
  loading: false,
  error: null,

  // 操作方法
  fetchCases: async (filter?: CaseFilter) => {
    set({ loading: true, error: null });
    try {
      const response = await caseService.getCases(filter);
      set({ cases: response.data.items, loading: false });
    } catch (error) {
      set({ error: error.message, loading: false });
    }
  },

  // ... 其他方法
}));
```

#### 4.1.2 素材 Store

```typescript
// src/stores/assetStore.ts

import { create } from 'zustand';
import { Asset } from '../types/asset.types';

interface AssetState {
  assets: Asset[];
  selectedAssets: Set<string>;
  loading: boolean;
  uploading: boolean;
  error: string | null;

  fetchAssets: (caseId: string) => Promise<void>;
  uploadAsset: (caseId: string, file: File, category: AssetCategory) => Promise<void>;
  deleteAsset: (assetId: string) => Promise<void>;
  toggleAssetSelection: (assetId: string) => void;
  clearSelection: () => void;
}

export const useAssetStore = create<AssetState>((set) => ({
  assets: [],
  selectedAssets: new Set(),
  loading: false,
  uploading: false,
  error: null,

  fetchAssets: async (caseId: string) => {
    set({ loading: true, error: null });
    try {
      const response = await assetService.getAssets(caseId);
      set({ assets: response.data, loading: false });
    } catch (error) {
      set({ error: error.message, loading: false });
    }
  },

  // ... 其他方法
}));
```

#### 4.1.3 UI Store

```typescript
// src/stores/uiStore.ts

import { create } from 'zustand';

type ViewMode = 'list' | 'grid' | 'detail';
type Theme = 'light' | 'dark';

interface UIState {
  // 视图模式
  viewMode: ViewMode;

  // 主题
  theme: Theme;

  // 侧边栏
  sidebarOpen: boolean;

  // 模态框
  modalOpen: boolean;
  modalContent: string | null;

  // 操作
  setViewMode: (mode: ViewMode) => void;
  setTheme: (theme: Theme) => void;
  toggleSidebar: () => void;
  openModal: (content: string) => void;
  closeModal: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  viewMode: 'list',
  theme: 'light',
  sidebarOpen: true,
  modalOpen: false,
  modalContent: null,

  setViewMode: (mode) => set({ viewMode: mode }),
  setTheme: (theme) => set({ theme }),
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  openModal: (content) => set({ modalOpen: true, modalContent: content }),
  closeModal: () => set({ modalOpen: false, modalContent: null }),
}));
```

---

## 五、错误处理设计

### 5.1 错误分类

| 错误类型 | HTTP状态码 | 错误码 | 说明 |
|---------|-----------|--------|------|
| 网络错误 | - | NETWORK_ERROR | 网络连接失败 |
| 验证错误 | 400 | VALIDATION_ERROR | 请求参数验证失败 |
| 未授权 | 401 | UNAUTHORIZED | 未登录或token过期 |
| 禁止访问 | 403 | FORBIDDEN | 无权限访问 |
| 资源不存在 | 404 | NOT_FOUND | 资源不存在 |
| 资源冲突 | 409 | CONFLICT | 资源冲突（如状态不允许） |
| 文件过大 | 413 | FILE_TOO_LARGE | 上传文件超过限制 |
| 格式不支持 | 415 | UNSUPPORTED_FORMAT | 文件格式不支持 |
| 服务器错误 | 500 | SERVER_ERROR | 服务器内部错误 |

### 5.2 错误处理策略

#### 5.2.1 前端错误处理

```typescript
// src/utils/errorUtils.ts

export class AppError extends Error {
  constructor(
    public code: string,
    public statusCode: number,
    message: string,
    public details?: any
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export const handleError = (error: unknown): AppError => {
  if (error instanceof AppError) {
    return error;
  }

  if (axios.isAxiosError(error)) {
    const statusCode = error.response?.status || 500;
    const responseData = error.response?.data;

    return new AppError(
      responseData?.error?.code || 'SERVER_ERROR',
      statusCode,
      responseData?.error?.message || '请求失败',
      responseData?.error?.details
    );
  }

  if (error instanceof Error) {
    return new AppError('UNKNOWN_ERROR', 500, error.message);
  }

  return new AppError('UNKNOWN_ERROR', 500, '未知错误');
};

export const getErrorMessage = (error: AppError): string => {
  const errorMessages: Record<string, string> = {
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

  return errorMessages[error.code] || error.message;
};
```

#### 5.2.2 后端异常过滤

```typescript
// src/common/filters/http-exception.filter.ts

import { ExceptionFilter, Catch, ArgumentsHost, HttpException } from '@nestjs/common';
import { Response } from 'express';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const status = exception.getStatus();
    const exceptionResponse = exception.getResponse();

    const errorResponse = {
      success: false,
      error: {
        code: exceptionResponse['code'] || this.getErrorCode(status),
        message: exceptionResponse['message'] || exception.message,
        details: exceptionResponse['details'] || null,
      },
      timestamp: new Date().toISOString(),
    };

    // 记录错误日志
    console.error(`[${new Date().toISOString()}] Error:`, errorResponse);

    response.status(status).json(errorResponse);
  }

  private getErrorCode(status: number): string {
    const codes: Record<number, string> = {
      400: 'VALIDATION_ERROR',
      401: 'UNAUTHORIZED',
      403: 'FORBIDDEN',
      404: 'NOT_FOUND',
      409: 'CONFLICT',
      413: 'FILE_TOO_LARGE',
      415: 'UNSUPPORTED_FORMAT',
      500: 'SERVER_ERROR',
    };
    return codes[status] || 'UNKNOWN_ERROR';
  }
}
```

### 5.3 错误边界

```typescript
// src/components/common/ErrorBoundary.tsx

import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('ErrorBoundary caught:', error, errorInfo);
    // 可以在这里上报错误
  }

  render(): ReactNode {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-red-600 mb-4">
              出错了
            </h1>
            <p className="text-gray-600 mb-4">
              {this.state.error?.message || '页面发生错误，请刷新重试'}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              刷新页面
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
```

### 5.4 特定场景错误处理

#### 5.4.1 3D 模型加载失败

```typescript
// src/hooks/use3DModel.ts

export const use3DModel = (assetId: string) => {
  const [model, setModel] = useState<THREE.Object3D | null>(null);
  const [error, setModelError] = useState<ModelError | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let timeoutId: NodeJS.Timeout;
    let isCancelled = false;

    const loadModel = async () => {
      setLoading(true);
      setModelError(null);

      // 设置超时
      timeoutId = setTimeout(() => {
        if (!isCancelled) {
          setModelError({
            type: 'timeout',
            message: '模型加载超时，请重试',
          });
          setLoading(false);
        }
      }, 15000); // 15秒超时

      try {
        const asset = await assetService.getAssetById(assetId);

        if (asset.category !== 'model') {
          throw new Error('不是3D模型文件');
        }

        const loader = getLoader(asset.format);
        const object = await loader.loadAsync(asset.filePath);

        clearTimeout(timeoutId);

        if (!isCancelled) {
          setModel(object);
          setLoading(false);
        }
      } catch (err) {
        clearTimeout(timeoutId);

        if (!isCancelled) {
          const errorType = getErrorType(err);
          setModelError({
            type: errorType,
            message: getErrorMessage(errorType),
            details: err.message,
          });
          setLoading(false);
        }
      }
    };

    loadModel();

    return () => {
      isCancelled = true;
      clearTimeout(timeoutId);
    };
  }, [assetId]);

  return { model, loading, error };
};

type ModelError = {
  type: 'timeout' | 'format_not_supported' | 'file_corrupted' | 'load_failed';
  message: string;
  details?: string;
};
```

#### 5.4.2 文件上传失败

```typescript
// src/services/assetService.ts

export const uploadAsset = async (
  caseId: string,
  file: File,
  category: AssetCategory
): Promise<AssetUploadResponse> => {
  // 文件大小检查
  const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
  if (file.size > MAX_FILE_SIZE) {
    throw new AppError(
      'FILE_TOO_LARGE',
      413,
      `文件大小超过限制 (最大 ${MAX_FILE_SIZE / 1024 / 1024}MB)`
    );
  }

  // 格式检查
  const supportedFormats = ['jpg', 'jpeg', 'png', 'stl', 'obj', 'glb', 'gltf', 'pdf'];
  const fileExtension = file.name.split('.').pop()?.toLowerCase();
  if (!supportedFormats.includes(fileExtension || '')) {
    throw new AppError(
      'UNSUPPORTED_FORMAT',
      415,
      `不支持的文件格式: ${fileExtension}`
    );
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('category', category);

  try {
    const response = await apiClient.post(`/cases/${caseId}/assets`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (progressEvent) => {
        const percentCompleted = Math.round(
          (progressEvent.loaded * 100) / (progressEvent.total || 1)
        );
        // 可以通过回调或事件发送进度
      },
    });

    return response.data;
  } catch (error) {
    throw handleError(error);
  }
};
```

---

## 六、部署说明

### 6.1 目录结构

```
medical-case-review/
├── frontend/               # 前端项目
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.ts
│
├── backend/                # 后端项目
│   ├── src/
│   ├── database/           # SQLite 数据库目录
│   ├── package.json
│   └── nest-cli.json
│
├── DEMO SET/              # 示例素材
│   └── stl/
│       ├── CB.stl
│       ├── LA.stl
│       ├── LVOT.stl
│       └── aorta.stl
│
├── docker-compose.yml     # Docker 编排
├── Dockerfile.frontend     # 前端 Docker 文件
├── Dockerfile.backend     # 后端 Docker 文件
├── README.md
├── TECH_DESIGN.md
└── AI_USAGE.md
```

### 6.2 环境变量

#### 前端环境变量 (.env)

```bash
VITE_API_BASE_URL=http://localhost:8000/api/v1
VITE_APP_TITLE=医学病例评审工作台
```

#### 后端环境变量 (.env)

```bash
# 服务配置
PORT=8000
NODE_ENV=development

# 数据库配置
DATABASE_PATH=./database/medical-review.db

# 文件上传配置
UPLOAD_DIR=./public/assets
MAX_FILE_SIZE=52428800
ALLOWED_FORMATS=jpg,jpeg,png,stl,obj,glb,gltf,pdf

# CORS 配置
CORS_ORIGIN=http://localhost:3000
```

### 6.3 Docker 部署

#### docker-compose.yml

```yaml
version: '3.8'

services:
  frontend:
    build:
      context: .
      dockerfile: Dockerfile.frontend
    ports:
      - "3000:80"
    depends_on:
      - backend
    environment:
      - VITE_API_BASE_URL=http://localhost:8000/api/v1

  backend:
    build:
      context: .
      dockerfile: Dockerfile.backend
    ports:
      - "8000:8000"
    volumes:
      - ./backend/database:/app/database
      - ./backend/public:/app/public
      - ./DEMO SET:/app/demo-assets:ro
    environment:
      - PORT=8000
      - NODE_ENV=production
      - DATABASE_PATH=/app/database/medical-review.db
      - UPLOAD_DIR=/app/public/assets
```

### 6.4 本地运行

#### 前端

```bash
cd frontend
npm install
npm run dev
# 访问 http://localhost:3000
```

#### 后端

```bash
cd backend
npm install
npm run start:dev
# 服务运行在 http://localhost:8000
```

---

*技术方案版本：v1.0*
*最后更新：2024-06-24*
