# Flappy Bird Web · 完善与优化 Spec

## Why

项目当前已是 v2.0 完整实现（91 个测试通过、类型检查通过、lint 仅 5 个 warning），但在三个层面仍有可见的改进空间：

1. **Bug 与 PRD 验收遗漏**：触屏设备 `touchstart` 与合成 `click` 可能双触发 `onFlap` 导致双跳；PRD §6.3 明确要求"分数增加时数字短暂放大"，Canvas 内分数未实现该动效（仅 HUD 内分数有放大）。
2. **性能与工程瑕疵**：暂停态仍持续 rAF 渲染耗电；`PipeSystem` 每帧 `filter` 分配新数组；`Renderer` 每帧重建 font 字符串；`AABB` 类型在 3 个文件中重复内联定义；`useTheme` hook 为死代码。
3. **工程化薄弱**：`package.json` 缺 `repository`/`keywords` 等元信息；无 CI；无 git hooks；UI 组件零测试覆盖。

本次 spec 聚焦这三层改进，**不**实现 README 路线图中的大功能（在线排行榜 / 手柄 / 回放 / 更多皮肤主题）。

## What Changes

### Bug 修复
- 修复 `Input.ts` 触屏 `click` 与 `touchstart` 共享防抖时间戳，避免单次点击触发两次 `onFlap`

### PRD §6.3 验收补全
- 在 `GameEngine` 中追踪分数变化启动 `scoreFlashTimer`
- 在 `Renderer.drawScore` 中根据 timer 对 Canvas 内分数做 1.0 → 1.3 → 1.0 缩放动效（≈300ms）

### 性能与工程优化
- `GameEngine` 暂停态停止 rAF、恢复时重置 `lastTime` 避免 accumulator 大跳
- `PipeSystem.update` 改为就地 `splice` 清理越界水管
- `Renderer` 缓存 font 字符串为常量
- 将 `AABB` interface 提取到 `engine/types.ts`，`Bird`/`Pipe`/`CollisionSystem` 共享同一类型定义
- 删除未使用的 `hooks/useTheme.ts`

### 工程化与可维护性
- `package.json` 补全 `keywords` / `author` / `repository` / `bugs` / `homepage`
- 修复 `difficulty.ts` 中 2 处 `let base` → `const base` lint warning
- 新增 `.github/workflows/ci.yml`：push/PR 时跑 `type-check` + `lint` + `test`
- 新增 `husky` + `lint-staged` + `@commitlint/cli` + `@commitlint/config-conventional`：pre-commit 跑 lint:fix、commit-msg 校验 conventional commits
- 补充 UI 组件测试（`GameOverModal` / `Overlays` / `HUD` 渲染快照测试，使用 `@testing-library/react`）

## Impact

- **Affected specs**: PRD-04 §6.3 动效（Canvas 分数放大补全）；PRD-04 §4.1 F-14 触屏支持（双触发修复）
- **Affected code**:
  - 引擎层：[GameEngine.ts](flappybird/src/engine/GameEngine.ts)、[Renderer.ts](flappybird/src/engine/Renderer.ts)、[Input.ts](flappybird/src/engine/Input.ts)、[PipeSystem.ts](flappybird/src/engine/systems/PipeSystem.ts)、[CollisionSystem.ts](flappybird/src/engine/systems/CollisionSystem.ts)、[Bird.ts](flappybird/src/engine/entities/Bird.ts)、[Pipe.ts](flappybird/src/engine/entities/Pipe.ts)
  - 新增：`flappybird/src/engine/types.ts`、`flappybird/src/engine/__tests__/Input.test.ts`、`flappybird/src/components/__tests__/`、`.github/workflows/ci.yml`、`commitlint.config.cjs`
  - 配置：[package.json](flappybird/package.json)、`.eslintrc.cjs`、`.prettierrc`
  - 删除：`flappybird/src/hooks/useTheme.ts`
- **测试影响**：现有 91 个测试必须全部继续通过；新增测试用例预计 +15~25
- **构建影响**：不改变产物体积（新增依赖均为 devDependencies）；CI 不影响本地开发

## ADDED Requirements

### Requirement: 触屏单次点击单次响应
系统 SHALL 保证触屏设备上单次物理点击只触发一次 `onFlap`，无论浏览器是否合成 `click` 事件。

#### Scenario: 触屏 touchstart 后浏览器合成 click
- **WHEN** 用户在触屏设备上点击 canvas，浏览器先派发 `touchstart` 随后合成 `click`
- **THEN** `onFlap` 仅被调用一次（第二次触发被 200ms 防抖吞掉）

#### Scenario: 桌面端鼠标点击
- **WHEN** 桌面端用户鼠标点击 canvas（无 touchstart）
- **THEN** `onFlap` 被调用一次

### Requirement: Canvas 内分数放大动效
系统 SHALL 在分数增加时让 Canvas 内绘制的分数数字短暂放大，符合 PRD-04 §6.3「分数增加时数字短暂放大」要求。

#### Scenario: 通过水管得分
- **WHEN** 玩家通过一对水管，分数从 N 变为 N+1
- **THEN** Canvas 内分数数字在约 300ms 内从 scale 1.0 → 1.3 → 1.0 平滑过渡

#### Scenario: 持续得分不卡顿
- **WHEN** 玩家连续通过多对水管
- **THEN** 每次得分都触发独立的放大动效，动效期间不影响物理更新

### Requirement: 暂停态节能
系统 SHALL 在游戏暂停（phase === 'paused'）时停止 `requestAnimationFrame` 循环，恢复时重新启动并重置时间基准，避免 accumulator 大跳导致物理连跳。

#### Scenario: 暂停 → 继续
- **WHEN** 玩家按 P 暂停，等待 5 秒后按 P 继续
- **THEN** 暂停期间 CPU 不被 rAF 占用；恢复后第一帧 `lastTime` 重置为当前 `performance.now()`，鸟不会因累积 dt 突然下落

### Requirement: AABB 类型集中定义
系统 SHALL 在 `engine/types.ts` 中集中导出 `AABB` interface，`Bird.getHitbox` / `Pipe.getTopBox` / `Pipe.getBottomBox` / `CollisionSystem` 均引用此类型，避免重复内联定义。

#### Scenario: 类型一致性
- **WHEN** 开发者修改 `AABB` 结构
- **THEN** 所有使用方同步更新，编译器跨文件检查

### Requirement: 持续集成
项目 SHALL 在 GitHub Actions 上跑 `type-check` + `lint` + `test` 三项检查，任何 PR 必须全绿才能合并。

#### Scenario: PR 提交
- **WHEN** 开发者向 `main` 提交 PR
- **THEN** CI 自动触发，在 Node 18 上执行三项检查，全部通过才标记成功

### Requirement: Git Hooks
项目 SHALL 通过 husky + lint-staged 在 pre-commit 阶段对暂存文件执行 `lint:fix` + `type-check`，通过 commitlint 在 commit-msg 阶段校验 Conventional Commits 格式。

#### Scenario: 提交非规范 commit message
- **WHEN** 开发者执行 `git commit -m "修改东西"`
- **THEN** commitlint 阻止提交并提示正确格式（如 `feat: xxx` / `fix: xxx`）

#### Scenario: 暂存文件有 lint 错误
- **WHEN** 开发者 `git commit` 暂存了有 lint 错误的文件
- **THEN** lint-staged 自动修复可修复项，剩余错误阻断提交

### Requirement: UI 组件测试覆盖
项目 SHALL 为关键 UI 组件（`GameOverModal` / `Overlays` / `HUD`）补充渲染测试，验证不同 phase 下的渲染输出。

#### Scenario: GameOverModal 在 phase=over 时渲染
- **WHEN** store 的 `phase === 'over'`
- **THEN** `GameOverModal` 渲染包含 "GAME OVER" 文字、Score、Best 按钮

## MODIFIED Requirements

### Requirement: Input 触屏防抖
原实现：`touchstart` 共享 `lastTouchTime` 防抖，`click` 无防抖。
修改后：`touchstart` 与 `click` 共享同一 `lastTouchTime` 防抖变量，确保触屏合成事件序列不会双触发。

### Requirement: PipeSystem 越界清理
原实现：`this.pipes = this.pipes.filter((p) => !p.isOffscreen())` 每帧分配新数组。
修改后：从后向前遍历 `splice` 删除越界水管，零分配。

### Requirement: Renderer font 字符串
原实现：`drawScore` 每帧创建 `'bold 48px -apple-system, ...'` 字符串。
修改后：在构造时缓存为 `private readonly SCORE_FONT` 常量。

## REMOVED Requirements

### Requirement: useTheme hook
**Reason**: 经全代码库 grep 确认无任何 import 引用，属死代码。
**Migration**: 直接删除 `flappybird/src/hooks/useTheme.ts`，无需替换。
