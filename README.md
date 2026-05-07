<p align="center">
  <img src="public/favicon.svg" alt="MIoT 串口指令工具" width="84" height="84" />
</p>

<h1 align="center">MIoT 串口指令工具</h1>

<p align="center">
基于 Web Serial API 的 MIoT 模组串口调试工具，浏览器里即可完成接入模组的连接、下发、日志分析。可离线打包成单个 HTML 分发。
</p>

<p align="center">
在线文档：<a href="https://iot.mi.com/v2/new/doc/embedded-dev/module-dev/function-dev/serial-communication">MIoT 串口通讯</a>
</p>

## 功能特性

**连接**
- 直接调用 Web Serial，免驱动
- 波特率、数据位、停止位、校验位、流控可配；连上后配置栏自动压缩成一颗 chip
- 连接按钮与状态一体化：未连接是蓝色 CTA，连接中旋转，已连接绿色药丸（hover 变红明示断开）

**指令**
- 内置 20+ 条 MIoT 模组指令，按「基础设置 / 调试 / 通讯 / 状态通知 / 模组控制 / 模组查询」分组
- 参数模板：enum 下拉、必填/可选标识、语法/示例/说明、预览 + 一键发送
- 下行指令（`set_properties` / `get_properties` / `action` / `MIIO_net_change` / `update_fw`）以只读形式展示，只作格式参考
- 指令自动补全：Tab 接受、Enter 发送、↑/↓ 翻历史；候选行显示 syntax 辅助参数填写
- 空输入时 Enter 默认发送 `get_down`，方便连按回车轮询下行

**日志**
- TX / RX / info / error 按方向配色
- 时间戳 / HEX / 控制字符 / 自动滚动 / 翻译 / 折叠轮询 六个开关
- **翻译**：把 `model xiaomi.prod.v2` → `设置 model = xiaomi.prod.v2`、`down MIIO_net_change cloud` → `网络状态变为 已上云 (cloud)`；10/13 位时间戳自动格式化为本地时间
- **折叠轮询**：连续的 `get_down` / `down none` 合并成一行带计数，点击可展开查看原始条目
- 导出为 txt

**界面**
- 浅色 / 深色 / 跟随系统三档主题切换（右上角 pill）
- 侧栏（指令目录 ↔ 参数详情）可折叠、可拖拽调宽
- 全 SVG 图标，浅色极简配色 + 深色终端区

**Playground（mock 模式）**
- 切到 `#/playground` 进入纯前端模拟，免真实模组即可演示完整链路
- 内置一台 mock 设备：`model` / `mcu_version` / `ble_config` / `echo` / `set_log_level` / `reboot|restore|reset_wifi|factory` / `net|mac|version|time` / `get_down` 等指令的语义化响应
- 周期性下发 `set_properties` / `get_properties` / `action` / `MIIO_net_change` 等下行指令，覆盖 polling、属性变更上报、网络状态切换等典型链路
- 顶栏切换按钮一键往返 real ↔ mock，hash 变化时整体 reload，避免跨模式状态残留

## 快速开始

环境：Node 22+，pnpm / npm 任选。

```bash
pnpm install          # 安装依赖
pnpm dev              # 本地开发，默认 http://localhost:5173
pnpm build            # 生产构建：dist/（含 index.html + assets/） + dist/serial-port-tools.offline.html
pnpm build:web        # 只跑 Vite 构建，不内联单文件
pnpm bundle:only      # 只对现有 dist/ 进行内联打包
pnpm lint             # ESLint 检查
```

`pnpm build` 默认会同时产出两份：

- `dist/` 完整目录：标准 SPA 部署产物（如 Cloudflare Pages、Vercel、Nginx）
- `dist/serial-port-tools.offline.html`：JS / CSS / favicon 全部内联（约 275 KB），双击即可离线使用

## 浏览器兼容性

Web Serial API 目前仅 Chromium 内核浏览器支持，需要：

- Chrome / Edge / Opera / Arc（≥ 89）
- macOS / Windows / Linux / ChromeOS；**不支持** iOS / Safari / Firefox
- 需要 HTTPS 或 `localhost`

首次连接时浏览器弹窗要求选择端口，已配对过的端口不再重复弹窗。

## 使用指南

1. 点「连接串口」→ 在弹窗里选目标设备 → 自动开始读写
2. **左侧选指令** → 参数面板填参 → 「填入输入框」或「直接发送」
3. **或手动输入** → Tab 补全 → Enter 发送
4. 日志区看 TX/RX；需要解读时勾「翻译」；polling 多时保留「折叠轮询」
5. 指令目录的搜索框支持按 name / 描述 / syntax 全字段过滤

## 目录结构

```
src/
  App.tsx                  应用入口、状态与布局；按 hash 路由分发 real/mock
  App.module.css           应用层布局样式（顶栏、侧栏、终端区）
  main.tsx                 挂载 + 主题预加载
  index.css                全局样式、CSS 变量（浅/深主题、terminal 专属色）
  hooks/
    useSerial.ts           Web Serial 封装：connect/disconnect/read/write
    useMockSerial.ts       Playground 模式：mock 一台 MIoT 模组，零硬件演示完整链路
  data/commands.ts         指令目录 + 分类 + code 状态码
  utils/
    translate.ts           日志翻译规则
    route.ts               hash 路由：real ↔ #/playground 切换
  types/web-serial.d.ts    Web Serial API 的 TS 类型补丁
  components/
    TopBar                 标题、配置、连接控件、主题切换、real/mock 切换
    SidePanel              通用可折叠/可拖拽侧栏容器
    CommandList            指令目录（搜索、分组、图标）
    TemplatePanel          参数模板（enum、预览、发送/填入）
    LogPanel               日志列表（方向色、翻译、折叠轮询）
    InputArea              输入 + 自动补全 + 历史 + 结束符
    ThemeToggle            浅/深/跟随系统
    CategoryIcon           8 个分类的 SVG 图标
    Icons / Chevron / Logo 通用 SVG 图标
scripts/
  bundle-html.mjs          单文件打包脚本
public/
  favicon.svg              主图标
```

## 技术栈

- React 19 + TypeScript 6
- Vite 8（Rolldown）
- CSS Modules + CSS 变量（无 UI 框架）
- Web Serial API
- 无外部 UI / icon 依赖，所有图标自绘 SVG

## 本地持久化

以下状态写到 `localStorage`：

| Key | 内容 |
|---|---|
| `spt.config` | 波特率等串口配置 |
| `spt.options` | 时间戳/HEX/自动滚动/翻译/折叠轮询/CR/LF/自动补全 开关 |
| `spt.history` | 最近 50 条发送历史 |
| `spt.layout.v2` | 侧栏宽度、是否折叠 |
| `spt.theme` | 主题：light / dark / auto |
