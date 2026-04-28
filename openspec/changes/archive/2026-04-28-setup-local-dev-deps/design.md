## Context

`pi-draw` 是 pi coding agent 的绘图扩展，所有类型（`ExtensionAPI`、`ExtensionContext`、`ExtensionShortcutDefinition` 等）来自 `@mariozechner/pi-coding-agent`。当前 `package.json` 仅将其声明为 `peerDependencies`，本地开发无 `node_modules`、无 `tsconfig.json`、无 `.gitignore`。开发者打开项目时 TypeScript Language Server 报类型缺失错误，无法做类型检查。

该扩展为独立仓库，不依赖 monorepo 或其他本地包，所有依赖均来自 npm registry。

## Goals / Non-Goals

**Goals:**
- 开发者 clone 仓库后 `npm install` 即可获得完整的 TypeScript 类型支持
- 支持 `npx tsc --noEmit` 做本地类型检查
- 编辑器（VS Code 等）可正常提供智能提示和错误高亮
- 不影响现有运行时行为、打包内容或发布流程

**Non-Goals:**
- 不引入构建/编译步骤（项目仍为直接运行 `.ts` 文件方式）
- 不修改 `package.json#files` 打包列表
- 不添加运行时依赖
- 不配置 ESLint / Prettier / 测试框架等额外工具链

## Decisions

### 1. 使用 `devDependencies` 引入 pi-coding-agent 和 @types/node

`@mariozechner/pi-coding-agent` 当前是 `peerDependencies`，表示消费者（pi 宿主）负责提供。本地开发时没有宿主，需要单独安装。

**方案 A**: 仅加到 `devDependencies`，保留 `peerDependencies`
**方案 B**: 改为 `dependencies`，移除 `peerDependencies`

**选择方案 A**。理由：`peerDependencies` 语义正确（扩展运行时由宿主提供该包），`devDependencies` 仅用于本地开发类型解析。发布到 npm 后不会让消费者安装两份，`devDependencies` 不会传递给消费者。

`@types/node` 同样加入 `devDependencies`，提供 `node:http`、`node:fs`、`node:crypto`、`node:child_process`、`node:path` 等内置模块的类型声明。版本号应与项目 `target` Node.js 版本对齐。

### 2. tsconfig.json 配置策略

**方案 A**: 严格模式 + moduleResolution bundler
**方案 B**: 最小化配置，仅声明 paths

**选择方案 A**。理由：虽然项目不需要编译（pi 宿主负责运行），但 `strict: true` 能在编辑器中提前暴露潜在问题，提高代码质量。`moduleResolution: "bundler"` 支持 `.ts` 扩展名导入（项目使用 `./server.ts` 等后缀导入）。

关键字段：
- `strict: true` — 启用所有严格检查
- `moduleResolution: "bundler"` — 支持 `.ts` 扩展名导入
- `noEmit: true` — 不产生编译输出（保持现有直接运行 `.ts` 的方式）
- `moduleResolution: "bundler"` — 支持 `.ts` 扩展名导入（需配合 `allowImportingTsExtensions`）
- `target: "ES2022"` — 与 Node.js 18+ 兼容
- `module: "ES2022"` — ESM 模块
- `allowImportingTsExtensions: true` — 允许 `.ts` 后缀导入路径（项目现有导入风格）

### 3. .gitignore 配置

新增 `.gitignore`，仅忽略 `node_modules/`。保持简洁，避免预设大量不相关规则。

## Risks / Trade-offs

- **版本漂移风险**: `devDependencies` 中的 `@mariozechner/pi-coding-agent` 版本可能落后于 `peerDependencies` 语义版本范围 → 缓解：定期手动 `npm update`，或在 CI 中 add 检查步骤
- **tsconfig.json 引入后可能暴露历史类型问题** → 实际上这是期望效果，可顺便修复
- **moduleResolution "bundler" 行为** → 项目已使用 `.ts` 后缀导入，与 bundler 模式一致，无兼容风险
