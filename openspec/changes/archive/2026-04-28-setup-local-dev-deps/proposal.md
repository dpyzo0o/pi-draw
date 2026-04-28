## Why

当前项目仅声明 `@mariozechner/pi-coding-agent` 为 `peerDependencies`，没有 `devDependencies`、`tsconfig.json` 或本地安装步骤。本地开发时 TypeScript 无法解析 `ExtensionAPI`、`ExtensionContext` 等核心类型，导致编辑器无智能提示、无法做类型检查，只能在 pi 运行时才能发现类型错误，反馈循环极慢。

## What Changes

- 新增 `tsconfig.json`，配置 TypeScript 编译选项和路径解析，支持 `--checkJs` 等本地检查命令
- 新增 `devDependencies`，将 `@mariozechner/pi-coding-agent`、`@types/node` 和 `typescript` 加入开发依赖
- 新增 `.gitignore` 规则忽略 `node_modules/`
- 在 `README.md` 中补充本地开发的安装与类型检查说明

## Capabilities

### New Capabilities
- `local-dev-env`: 本地开发环境配置，确保开发者 clone 仓库后执行 `npm install` 即可获得完整的 TypeScript 类型支持与编辑器智能提示

### Modified Capabilities
<!-- 本次改动不涉及功能行为变更，无需修改现有 spec -->

## Impact

- `package.json`: 新增 `devDependencies` 字段
- 新增 `tsconfig.json`（根目录）
- 新增/修改 `.gitignore`（根目录）
- `README.md`: 补充本地开发章节
