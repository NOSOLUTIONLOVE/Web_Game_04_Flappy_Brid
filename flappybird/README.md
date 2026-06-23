# Flappy Bird Web · v2.0

> 经典 Flappy Bird 网页复刻版，v2.0 质量优先栈实现。
>
> 物理参数 100% 匹配 PRD-04 §3.2：重力 1200 px/s²、跳跃 -400 px/s、最大下落 600 px/s、水管 200 px/s、间距 220 px。

## 简介

这是一个完整的网页版 Flappy Bird 游戏，包含：

- 完整核心玩法（鸟飞、跳跃、水管生成、碰撞检测、滚动地面）
- 3 套主题（白天 / 黄昏 / 夜晚）
- 3 套皮肤（黄鸟 / 蝙蝠 / 纸飞机）
- 3 档难度（简单 / 经典 / 困难）
- 5 种 Web Audio 合成音效
- 视差背景三层
- 难度递增（每 10 分加速 5%）
- 触屏 + 键盘双端输入
- 最高分持久化（localStorage）

## 操作说明

| 键 / 操作 | 动作 |
| --- | --- |
| `Space` / `↑` / `W` / `Enter` / 鼠标点击 / 触屏点击 | 跳跃 / 开始 / 重开 |
| `P` | 暂停 / 继续 |
| `R` | 重开 |
| `M` | 静音切换 |

> 移动端：直接点击画面任意位置即可跳跃，200ms 内只触发一次（防双击）。

## 本地运行

```bash
npm install
npm run dev          # 启动开发服务器（端口 5176）
```

打开浏览器访问 http://127.0.0.1:5176/ 即可游玩。

## 构建与测试

```bash
npm run build        # 生产构建，输出到 dist/
npm run preview      # 预览生产构建（端口 4176）
npm run type-check   # TypeScript 严格类型检查
npm run lint         # ESLint 代码检查
npm run test         # 运行单元测试（Vitest）
```

## 项目结构

```
games/flappybird/
├── public/                       # 静态资源
│   └── favicon.svg
├── src/
│   ├── components/               # React UI 层
│   │   ├── ui/                   # shadcn/ui 基础组件
│   │   ├── FlappyCanvas.tsx      # Canvas 挂载点 + EngineContext
│   │   ├── HUD.tsx               # 顶部状态栏
│   │   ├── MainMenu.tsx          # 主菜单
│   │   ├── PauseOverlay.tsx      # 暂停遮罩
│   │   ├── GameOverModal.tsx     # 结束弹窗
│   │   ├── SettingsPanel.tsx     # 设置面板
│   │   ├── Overlays.tsx          # 遮罩状态管理
│   │   └── Footer.tsx            # 底部快捷键
│   ├── engine/                   # 纯 TS 游戏引擎（框架无关）
│   │   ├── GameEngine.ts         # 主循环 + 状态机 + 编排
│   │   ├── Renderer.ts           # Canvas 2D 渲染
│   │   ├── Input.ts              # 键盘 + 触屏输入
│   │   ├── entities/             # 游戏实体
│   │   │   ├── Bird.ts
│   │   │   ├── Pipe.ts
│   │   │   ├── Background.ts
│   │   │   └── Ground.ts
│   │   ├── systems/              # 子系统
│   │   │   ├── CollisionSystem.ts
│   │   │   ├── PipeSystem.ts
│   │   │   └── ScoreSystem.ts
│   │   ├── themes/               # 3 套主题
│   │   ├── skins/                # 3 套皮肤
│   │   └── __tests__/            # 单元测试（91 用例）
│   ├── store/                    # Zustand 全局状态
│   │   └── useGameStore.ts
│   ├── config/                   # 配置常量 + Zod schema
│   │   ├── index.ts
│   │   └── difficulty.ts
│   ├── lib/                      # 工具库
│   │   ├── audio.ts              # Web Audio 合成
│   │   ├── storage.ts            # localStorage 封装
│   │   └── utils.ts              # cn / mapRange / clamp
│   ├── hooks/                    # 自定义 Hooks
│   │   └── useTheme.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── vercel.json                   # Vercel 部署配置
├── vite.config.ts
├── vitest.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── package.json
└── README.md
```

## 架构

三层分离架构：

```
React UI 层 ──┬─ HUD
              ├─ MainMenu / PauseOverlay / GameOverModal
              └─ SettingsPanel
                  │
                  ▼
Zustand Store ── useGameStore（持久化 highScore / theme / skin / difficulty / audioEnabled）
                  │
                  ▼ (callbacks: onPhaseChange / onScoreChange)
GameEngine ──┬─ Bird / PipeSystem / CollisionSystem / ScoreSystem
             ├─ AudioSystem（Web Audio 合成）
             ├─ Renderer（Canvas 2D）
             └─ Input（键盘 + 触屏）
```

- **引擎层** 框架无关：纯 TypeScript 类，单元测试可独立运行
- **Store** 桥接 UI 与引擎：UI 通过 actions 触发 engine 行为，engine 通过 callbacks 通知 store
- **UI 层** 只订阅 store 变化（phase / score / highScore）

## 技术栈

- **构建**：Vite 5 + TypeScript 5 strict
- **UI**：React 18 + Tailwind CSS 3 + shadcn/ui + Lucide React
- **状态**：Zustand 4 + persist（localStorage）
- **动效**：Framer Motion
- **渲染**：Canvas 2D
- **音频**：Web Audio API（合成）
- **测试**：Vitest + happy-dom（91 用例）

## 关键设计

### 物理参数（PRD-04 §3.2）
- 重力 `1200 px/s²`、跳跃 `-400 px/s`、最大下落 `600 px/s`
- 鸟旋转 `-25°`（上升）→ `90°`（下落）映射
- 水管横向 `200 px/s`、间距 `220 px`、生成间隔 `1.7s`
- 60Hz 固定时间步长（accumulator 模式）

### 难度递增
- 每 10 分：水管速度 +5%，生成间隔 -5%
- 简单：减速不加速；困难：加速更快
- 见 [src/config/difficulty.ts](file:///Users/carlshen/Documents/Project/Web_Game_01/games/flappybird/src/config/difficulty.ts)

### 主题与皮肤
- 3 套主题：白天（明亮）/ 黄昏（橙红）/ 夜晚（星空）
- 3 套皮肤：黄鸟 / 蝙蝠 / 纸飞机
- 切换实时生效：store 变化 → engine.applyXxx → 下一帧渲染

### 触屏防双击
- 200ms 内只触发一次 flap（`CONFIG.TOUCH.DEBOUNCE_MS`）
- `touch-action: manipulation` 防滚动穿透

## 测试

```bash
npm run test
```

91 个单元测试覆盖：
- **Bird**（25 用例）：物理 / 旋转映射 / 翅膀动画 / 碰撞盒
- **Pipe**（16 用例）：移动 / 越界 / 间隙
- **CollisionSystem**（20 用例）：AABB / 地面 / 天花板 / 水管
- **PipeSystem**（19 用例）：生成 / 清理 / 计分 / 难度
- **GameEngine**（11 用例）：状态机 / 视觉配置 / 生命周期 / 持久化

## 部署

项目已配置 [vercel.json](file:///Users/carlshen/Documents/Project/Web_Game_01/games/flappybird/vercel.json)，可直接部署到 Vercel：

```bash
# Vercel CLI
vercel --prod
```

或通过 GitHub 集成自动部署。

## 相关文档

- [PRD-04 Flappy Bird](file:///Users/carlshen/Documents/Project/Web_Game_01/docs/prd/PRD-04-FlappyBird.md)
- [实施计划（总）](file:///Users/carlshen/Documents/Project/Web_Game_01/.trae/documents/flappybird-implementation-plan.md)
- [收尾实施计划](file:///Users/carlshen/Documents/Project/Web_Game_01/.trae/documents/flappybird-remaining-implementation-plan.md)

## License

MIT
