# 医疗 3D 素材与方案评审工作台

> **项目状态**: 🚧 **开发中** | 本项目正处于积极开发阶段，功能尚未完全就绪。

## 项目简介

医学病例评审工作台是一款面向医疗团队的专业评审协作工具，支持多学科团队围绕病例的影像资料、3D 模型、诊断方案进行高效评审和协作。

### 核心功能

- **病例管理**: 创建、查看、筛选病例，支持按状态、优先级、评审类型分类
- **素材管理**: 支持图片、3D 模型（STL/GLB/GLTF/OBJ）、文档等多种素材的上传与管理
- **影像查看**: 2D 影像预览，支持缩放、平移、旋转、亮度/对比度调节
- **3D 模型查看**: 支持医学 3D 模型的加载与交互（旋转、缩放、平移、视角复位）
- **图片对比**: 双图/多图对比、叠加对比、切片联动
- **标注功能**: 2D/3D 标注点、测量标注、区域标注、结构备注
- **评审结论**: 记录评审发现、后续建议、责任人分配
- **操作日志**: 完整的操作审计追踪

### 目标用户

| 用户角色 | 职责描述 |
|---------|---------|
| 评审组织者 | 创建评审项目、邀请协作、汇总结论 |
| 影像专家 | 影像查看、多图对比、异常标注 |
| 外科医生 | 3D 模型查看、术前规划、路径标记 |
| 病理专家 | 前后对比、细节观察、记录发现 |
| 协作记录员 | 记录讨论要点、生成交接记录 |

---

## 快速开始

### 方式一：本地运行（推荐开发调试）

#### 前置要求

- Node.js >= 18.0.0
- npm >= 9.0.0

#### 安装依赖

```bash
# 安装前端依赖
cd frontend
npm install

# 安装后端依赖
cd ../backend
npm install
```

#### 启动服务

```bash
# 启动后端服务（终端1）
cd backend
npm run start:dev
# 后端运行在 http://localhost:8000

# 启动前端服务（终端2）
cd frontend
npm run dev
# 前端运行在 http://localhost:3000
```

#### 访问应用

打开浏览器访问 `http://localhost:3000`

---

### 方式二：Docker 运行（推荐演示部署）

```bash
# 构建并启动所有服务
docker-compose up -d

# 查看服务状态
docker-compose ps

# 查看日志
docker-compose logs -f
```

访问 `http://localhost:3000`

---

## 功能说明

### 病例管理

- **病例列表**: 展示所有病例，支持按状态（待评审/评审中/已完成）、优先级（紧急/常规/低）、评审类型（影像评审/术前规划/术后评估）筛选
- **病例详情**: 查看病例完整信息、关联素材、评审结论、操作日志
- **状态流转**: 待评审 → 评审中 → 已完成 → 已归档

### 素材管理

- **素材上传**: 支持拖拽上传，自动分类（影像/模型/文档）
- **素材查看**: 图片预览、3D 模型交互查看
- **素材整理**: 重命名、排序、删除
- **支持格式**:
  - 图片: JPG, PNG
  - 3D 模型: STL, GLB, GLTF, OBJ
  - 文档: PDF

### 3D 模型查看器

- **加载格式**: STL, GLB, GLTF, OBJ
- **基础操作**:
  - 旋转：鼠标拖拽
  - 缩放：鼠标滚轮
  - 平移：右键拖拽
  - 视角复位：一键复位
- **高级功能**: 预设视角（正面/背面/侧面/顶面）、3D 标注点

### 图片对比

- **并排对比**: 左右分屏显示两张图
- **叠加对比**: 半透明叠加，滑动条调节
- **四图对比**: 2x2 网格显示四张图
- **同步操作**: 同步缩放/平移/标注定位

### 标注与备注

- **标注类型**: 位置标记、测量标注、区域标注、结构备注
- **标注管理**: 添加、编辑、删除标注
- **标注联动**: 2D 标注与 3D 模型联动显示

### 评审结论

- **评审选项**: 通过、需补充、不通过、建议会诊
- **内容记录**: 主要发现（Markdown）、后续建议
- **责任分配**: 指定跟进人和跟进日期

---

## 技术栈

### 前端

| 技术 | 版本 | 用途 |
|------|------|------|
| React | 19.x | UI 框架 |
| TypeScript | 5.7 | 类型安全 |
| Vite | 6.x | 构建工具 |
| Three.js | latest | 3D 渲染 |
| Zustand | latest | 状态管理 |
| Axios | latest | HTTP 客户端 |
| Tailwind CSS | latest | 样式框架 |

### 后端

| 技术 | 版本 | 用途 |
|------|------|------|
| NestJS | 11.x | 后端框架 |
| TypeScript | 5.7 | 类型安全 |
| TypeORM | 1.0 | ORM 框架 |
| SQLite (better-sqlite3) | 12.x | 数据库 |
| class-validator | latest | 数据验证 |

---

## 示例数据

系统内置示例医学 3D 模型（位于 `DEMO SET/stl/` 目录）：

| 文件名 | 说明 | 解剖结构 |
|--------|------|---------|
| aorta.stl | 主动脉模型 | Aorta |
| LA.stl | 左心房模型 | Left Atrium |
| LVOT.stl | 左心室流出道模型 | Left Ventricular Outflow Tract |
| CB.stl | 心血管结构模型 | Cardiovascular Structure |

**使用方式**: 启动应用后，系统会自动导入示例病例和关联素材。

---

## 文档说明

- **[CLAUDE.md](./CLAUDE.md)**: Claude Code 项目上下文配置
- **[PRD.md](./PRD.md)**: 产品需求文档，详细的功能规格说明
- **[TECH_DESIGN.md](./TECH_DESIGN.md)**: 技术设计文档，包含架构、API 设计、数据结构
- **[AI_USAGE.md](./AI_USAGE.md)**: AI 工具使用说明，记录 AI 辅助开发情况

---

## 环境变量

### 前端环境变量 (`frontend/.env`)

```bash
VITE_API_BASE_URL=http://localhost:8000/api/v1
VITE_APP_TITLE=医学病例评审工作台
```

### 后端环境变量 (`backend/.env`)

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

---

## 已知问题

- [ ] 3D 模型文件较大时，首次加载可能需要较长时间
- [ ] 图片对比功能的叠加模式在部分浏览器中可能存在性能问题
- [ ] 标注导出功能尚未实现
- [ ] AI 辅助功能（摘要生成、标签建议）使用 Mock 数据

---

## 注意事项

### 医疗场景说明

1. **非临床用途**: 本系统为原型演示用途，不用于实际医疗诊断或治疗决策
2. **数据脱敏**: 所有患者数据均已脱敏处理
3. **数据准确性**: 使用示例/Mock 数据时，请显示相应警告提示

### 3D 模型处理

- 支持的模型大小建议不超过 50MB
- 复杂模型（顶点数 > 100万）可能影响加载性能
- 模型坐标系可能需要调整以正确显示

---

## 项目结构

```
02_医疗软件全栈工程师_AI方向/
├── frontend/              # React + Vite 前端
│   ├── src/
│   │   ├── pages/        # 页面组件
│   │   ├── components/   # UI 组件
│   │   ├── services/     # API 服务
│   │   ├── stores/       # 状态管理
│   │   ├── types/        # 类型定义
│   │   └── utils/        # 工具函数
│   ├── public/           # 静态资源
│   └── index.html        # HTML 入口
├── backend/              # NestJS 后端
│   ├── src/
│   │   ├── modules/      # 业务模块
│   │   ├── common/       # 公共模块
│   │   ├── config/       # 配置文件
│   │   └── database/     # 数据库文件
│   ├── uploads/          # 上传文件存储
│   ├── data/             # 数据库文件
│   └── dist/             # 构建输出
├── DEMO SET/             # 示例医学 3D 模型
│   └── stl/              # STL 格式模型
├── sample-cases/         # 示例病例数据
├── .claude/              # Claude Code 配置
├── CLAUDE.md             # Claude Code 项目上下文
├── README.md             # 项目说明文档
├── PRD.md                # 产品需求文档
├── TECH_DESIGN.md        # 技术设计文档
├── REQUIREMENTS.md       # 详细需求文档
├── AI_USAGE.md           # AI 工具使用说明
└── docker-compose.yml    # Docker 编排配置
```

---

## 开发指南

### 代码规范

- TypeScript 严格模式，禁止使用 `any` 类型
- 组件使用函数式组件 + Hooks
- 遵循 ESLint 和 Prettier 配置
- 提交前运行 `npm run lint`

### Git 提交规范

```
<type>(<scope>): <subject>

feat: 新功能
fix: 修复 bug
refactor: 代码重构
docs: 文档更新
test: 测试相关
chore: 构建/工具链相关
```

示例：
- `feat(case): add case status filter`
- `fix(viewer): resolve 3D model loading timeout`
- `docs: update README with deployment instructions`

---

## 部署说明

### 生产构建

```bash
# 前端构建
cd frontend
npm run build

# 后端构建
cd ../backend
npm run build
```

### Docker 部署

```bash
# 构建镜像
docker-compose build

# 启动服务
docker-compose up -d

# 停止服务
docker-compose down
```

---

## 常见问题

**Q: 3D 模型无法加载？**

A: 请检查：
1. 文件格式是否支持（STL/GLB/GLTF/OBJ）
2. 文件大小是否超过限制（50MB）
3. 浏览器控制台是否有错误信息

**Q: 图片对比功能找不到？**

A: 图片对比功能在病例详情页，选择两张或更多图片后，点击"对比"按钮即可。

**Q: 如何导出评审结论？**

A: 当前版本支持查看评审结论，导出功能将在后续版本中实现。

---

## 许可证

本项目仅用于演示和学习目的。

---

## 联系方式

如有问题或建议，请通过以下方式联系：

- 项目 Issues: [GitHub Issues](https://github.com/your-repo/issues)
- 邮箱: your-email@example.com

---

*最后更新: 2026-07-23*
