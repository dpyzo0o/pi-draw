## 1. 依赖配置

- [x] 1.1 在 `package.json` 中新增 `devDependencies` 字段，添加 `typescript: "^6.0.3"`、`@types/node: "^25.6.0"` 和 `@mariozechner/pi-coding-agent: "^0.70.5"`
- [x] 1.2 执行 `npm install`，确认 `node_modules/` 正确安装所有开发依赖

## 2. TypeScript 配置

- [x] 2.1 在项目根目录创建 `tsconfig.json`，配置 `strict: true`、`noEmit: true`、`moduleResolution: "bundler"`、`allowImportingTsExtensions: true`、`target: "ES2022"`、`module: "ES2022"`、`skipLibCheck: true`
- [x] 2.2 执行 `npx tsc --noEmit`，确认所有文件通过类型检查无错误

## 3. 版本控制配置

- [x] 3.1 在项目根目录创建 `.gitignore`，添加 `node_modules/` 忽略规则
- [x] 3.2 执行 `git status`，确认 `node_modules/` 不出现在未追踪文件列表中

## 4. 文档更新

- [x] 4.1 在 `README.md` 中新增"本地开发"章节，描述 `npm install` 和 `npx tsc --noEmit` 的开发流程
- [x] 4.2 最终验证：在干净目录执行 `npm install && npx tsc --noEmit`，确认全流程正常
