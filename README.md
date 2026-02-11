# Rime Web

本地 Web 应用，用于可视化管理 [Rime 输入法](https://rime.im/) 的配置文件。

读写 `~/Library/Rime/` 目录下的 `*.custom.yaml` 文件，使用 Rime 的 `patch:` 机制（斜杠记法）。

## 功能

- **仪表盘** — 查看 Rime 安装信息、激活方案、关键设置
- **全局配置** — 编辑 `default.custom.yaml`（候选词数量、方案列表等）
- **输入方案** — 管理各方案的 `*.custom.yaml` 配置
- **外观主题** — 编辑 `squirrel.custom.yaml`（配色、字体、布局），支持 BGR 颜色可视化
- **自定义短语** — 编辑 `custom_phrase.txt`，支持实时 TXT 预览

## 技术栈

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS 4 + shadcn/ui
- Zustand + SWR
- js-yaml + Zod 4

## 快速开始

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000) 即可使用。

## 配置

默认读取当前平台的 Rime 用户目录：

| 平台    | 默认路径                        |
| ------- | ------------------------------- |
| macOS   | `~/Library/Rime/`               |
| Linux   | `~/.config/fcitx/rime/`        |
| Windows | `%APPDATA%/Rime/`              |

可通过环境变量覆盖：

```bash
RIME_CONFIG_DIR=/your/custom/path npm run dev
```

## 项目结构

```
src/
├── app/
│   ├── api/            # API 路由 (health, config, schemas, deploy, phrases)
│   ├── global/         # 全局配置页
│   ├── schema/         # 输入方案页
│   ├── appearance/     # 外观主题页
│   └── phrases/        # 自定义短语页
├── components/
│   ├── editors/        # 各页面编辑器组件
│   ├── layout/         # Sidebar, Header
│   └── ui/             # shadcn/ui 组件
├── hooks/              # useConfig, usePhrases 等
├── lib/
│   ├── rime/           # Rime 文件 I/O (路径、读写、合并、部署、方案)
│   ├── yaml/           # YAML 解析/序列化
│   ├── color/          # BGR <-> RGB 颜色转换
│   └── phrases/        # custom_phrase.txt 解析/写入
├── stores/             # Zustand 状态管理
└── types/              # TypeScript 类型定义
```

## License

MIT
