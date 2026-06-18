# 布艺胸针工坊看板 - 技术架构文档

## 1. 架构设计

```mermaid
graph TD
  A["用户浏览器"] --> B["React 单页应用"]
  B --> C["看板视图组件"]
  C --> D["状态管理 (Zustand)"]
  D --> E["持久化层 (localForage)"]
  C --> F["自动检查规则引擎 (纯函数模块)"]
  C --> G["导出工具 (CSV/JSON 生成器)"]

  subgraph "前端层"
    B
    C
    F
    G
  end

  subgraph "本地存储层"
    D
    E
  end
```

## 2. 技术栈说明
- 前端：React@18 + TypeScript + Vite@5
- 样式：TailwindCSS@3 + 自定义 CSS 变量
- 状态管理：Zustand@4（轻量、内置中间件支持持久化）
- 持久化：localForage@1（按用户要求，使用 IndexedDB 作为底层）
- 动画：Motion (framer-motion@11)
- 图标：lucide-react
- 工具：nanoid（生成 ID）、clsx（类名拼接）
- 字体：Google Fonts 引入 Fraunces / DM Sans / JetBrains Mono
- 后端：无
- 数据库：无（所有数据存储在浏览器 IndexedDB 中）

## 3. 路由定义
单页应用，无路由。所有功能通过抽屉、模态、面板等局部 UI 切换。

| 路由 | 用途 |
|------|------|
| `/` | 胸针看板主页（默认且唯一路由） |

## 4. 核心数据模型

### 4.1 数据模型定义

```mermaid
erDiagram
  GROUP ||--o{ MEMBER : "包含"
  GROUP ||--o{ BROOCH : "被分配"
  MEMBER ||--o{ BROOCH : "负责"

  BROOCH {
    string id PK
    string name
    string fabric
    string stitch
    number accessoryCount
    string difficulty
    number durationMinutes
    string demoNote
    string alternative
    string status
    string groupId FK
    string memberId FK
    number createdAt
    number updatedAt
  }

  GROUP {
    string id PK
    string name
    string color
  }

  MEMBER {
    string id PK
    string name
    string groupId FK
  }
```

### 4.2 TypeScript 类型定义

```typescript
export type Difficulty = '入门' | '进阶' | '挑战';
export type BroochStatus = '待准备' | '待示范' | '制作中' | '需协助' | '完成展示';

export interface Brooch {
  id: string;
  name: string;
  fabric: string;             // 布料类型
  stitch: string;             // 针脚要求
  accessoryCount: number;     // 配件数量
  difficulty: Difficulty;
  durationMinutes: number;    // 预计时长
  demoNote: string;           // 示范备注
  alternative: string;        // 替代做法
  status: BroochStatus;
  groupId: string | null;
  memberId: string | null;
  createdAt: number;
  updatedAt: number;
}

export interface Group {
  id: string;
  name: string;
  color: string;
}

export interface Member {
  id: string;
  name: string;
  groupId: string;
}

export interface FilterState {
  search: string;
  fabrics: string[];
  difficulties: Difficulty[];
  statuses: BroochStatus[];
  groupIds: string[];
  memberIds: string[];
}
```

## 5. 自动检查规则引擎

| 规则编号 | 触发条件 | 严重级别 |
|---------|---------|---------|
| R1 | `brooch.accessoryCount < 该小组成员数` | 严重 |
| R2 | 同一小组内 `difficulty='挑战'` 数量 ≥ 3 | 警告 |
| R3 | 多个款式 `demoNote` 文本去空格相同 | 提示 |
| R4 | `alternative` 字段为空字符串 | 提示 |
| R5 | 同一负责人在 `状态∈{待示范,制作中,需协助}` 的款式 ≥ 4 | 警告 |

规则引擎为纯函数 `runChecks(broochs, groups, members) => Issue[]`，每次状态更新通过 `useMemo` 重算。

## 6. 持久化策略
- localForage 存储 key：`brooch-board:state`
- 写入时机：Zustand store 任意 mutation 后通过 `subscribeWithSelector` 中间件 debounce 300ms 写入
- 读取时机：应用初始化时 `useEffect` 异步读取，期间显示骨架屏
- 数据版本：state 携带 `version: 1`，便于将来迁移

## 7. 模块/组件划分

```
src/
├── App.tsx                          # 根组件，处理初始化
├── main.tsx                         # 入口
├── index.css                        # Tailwind & 全局样式
├── store/
│   ├── useBoardStore.ts             # Zustand store
│   └── persist.ts                   # localForage 适配器
├── lib/
│   ├── checks.ts                    # 自动检查规则
│   ├── export.ts                    # 导出 CSV/JSON
│   ├── seed.ts                      # 默认种子数据
│   └── utils.ts                     # 工具函数
├── components/
│   ├── Header.tsx                   # 顶部统计区
│   ├── FilterSidebar.tsx            # 左侧筛选
│   ├── BroochGrid.tsx               # 卡片网格
│   ├── BroochCard.tsx               # 单张卡片
│   ├── BroochDrawer.tsx             # 编辑抽屉
│   ├── BatchToolbar.tsx             # 批量工具栏
│   ├── IssuePanel.tsx               # 自动检查告警面板
│   ├── GroupManager.tsx             # 小组与人员管理
│   └── EmptyState.tsx               # 空状态
└── types.ts                         # 类型定义
```

## 8. 关键交互流程
1. 应用启动 → 显示骨架屏 → `localforage.getItem` 异步加载 → 注入 store。
2. 用户操作（增删改、筛选、批量）→ store 更新 → UI 响应 → debounce 写回 IndexedDB。
3. 自动检查通过 `useMemo(() => runChecks(state), [broochs, groups, members])` 在派生层进行，告警面板订阅。
4. 导出：将筛选后的 broochs 投影后通过 Blob + `URL.createObjectURL` 触发下载。
