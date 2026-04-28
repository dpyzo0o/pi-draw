## Purpose

确保开发者克隆仓库后执行 `npm install` 即可获得完整的 TypeScript 类型支持、编辑器智能提示和本地类型检查能力。

## Requirements

### Requirement: 项目提供 tsconfig.json 类型检查配置
项目根目录 SHALL 包含 `tsconfig.json`，配置 TypeScript 编译选项以支持本地类型检查。

#### Scenario: tsconfig.json 存在于项目根目录
- **WHEN** 开发者克隆仓库并查看项目根目录
- **THEN** 根目录 SHALL 存在 `tsconfig.json` 文件

#### Scenario: tsc --noEmit 类型检查可执行
- **WHEN** 开发者在项目根目录执行 `npx tsc --noEmit`
- **THEN** TypeScript 编译器 SHALL 对所有 `.ts` 文件进行类型检查，且鉴于代码现状无类型错误

#### Scenario: tsconfig 允许 .ts 后缀导入
- **WHEN** 开发者查看 `tsconfig.json` 配置
- **THEN** `allowImportingTsExtensions` SHALL 设为 `true`，且 `moduleResolution` SHALL 设为 `"bundler"`，确保 `import { createDrawServer } from "./server.ts"` 等带 `.ts` 后缀的导入正确解析

### Requirement: devDependencies 包含必需的开发依赖
`package.json` 的 `devDependencies` SHALL 包含 `typescript`、`@types/node` 和 `@mariozechner/pi-coding-agent`。

#### Scenario: npm install 安装开发依赖
- **WHEN** 开发者在项目根目录执行 `npm install`
- **THEN** 系统 SHALL 在 `node_modules/` 中安装 `typescript`、`@types/node` 和 `@mariozechner/pi-coding-agent`

#### Scenario: TypeScript 可以解析 pi API 类型
- **WHEN** 编辑器打开 `draw.ts` 文件
- **THEN** `import type { ExtensionAPI, ExtensionContext } from "@mariozechner/pi-coding-agent"` SHALL 被正确解析，不产生 "Cannot find module" 错误

#### Scenario: TypeScript 可以解析 Node.js 内置模块类型
- **WHEN** 编辑器打开 `server.ts` 文件
- **THEN** `import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http"` SHALL 被正确解析，所有 Node API 类型可正常推断

### Requirement: .gitignore 忽略 node_modules
项目根目录 SHALL 包含 `.gitignore` 文件，忽略 `node_modules/` 目录。

#### Scenario: node_modules 不被 Git 追踪
- **WHEN** 开发者执行 `npm install` 后运行 `git status`
- **THEN** `node_modules/` 目录 SHALL 不出现在未追踪文件列表中
