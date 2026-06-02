<p align="center">
  <img src="public/favicon.svg" alt="MIoT 串口指令工具" width="84" height="84" />
</p>

<h1 align="center">MIoT 串口指令工具</h1>

<p align="center">
  基于 Web Serial API 的小米 IoT（MIoT）模组串口调试工具。无需安装桌面客户端，在浏览器中完成串口连接、指令下发、日志分析与 mock 演示。
</p>

<p align="center">
  <a href="https://serial.chengww.com/">
    <img alt="Live Demo" src="https://img.shields.io/badge/Demo-online-16a34a?style=flat&labelColor=111827" />
  </a>
  <a href="https://iot.mi.com/v2/new/doc/embedded-dev/module-dev/function-dev/serial-communication">
    <img alt="MIoT Serial Protocol Docs" src="https://img.shields.io/badge/Docs-MIoT-ff6900?style=flat&labelColor=111827" />
  </a>
  <a href="https://developer.mozilla.org/en-US/docs/Web/API/Web_Serial_API">
    <img alt="Web Serial API" src="https://img.shields.io/badge/Web%20Serial-API-2563eb?style=flat&labelColor=111827" />
  </a>
</p>

## 概览

本工具面向 MIoT 模组接入与联调场景，提供串口连接、指令查询、参数配置、指令发送与日志分析的一体化工作台。

| 能力 | 说明 |
| --- | --- |
| 真实串口调试 | 通过 Web Serial API 连接模组，支持波特率、数据位、停止位、校验位、流控配置 |
| 指令目录 | 内置 MIoT 常用串口指令，按基础设置、通讯、状态通知、模组控制、模组查询等分类 |
| 参数模板 | 为指令提供参数输入、枚举选择、语法提示、示例说明、预览与一键发送 |
| 日志分析 | 区分 TX / RX / info / error，支持时间戳、HEX、控制字符、翻译、自动滚动与日志导出 |
| 自动轮询 | 可配置轮询指令与间隔，默认用于 `get_down` 下行指令轮询 |
| Playground | `/playground` mock 模式无需真实模组，可演示连接、收发、下行指令与状态变化 |
| 响应式界面 | 支持桌面侧栏、移动端抽屉、浅色 / 深色 / 跟随系统主题 |

## 快速开始

推荐环境：Node.js 22+，pnpm。

```bash
pnpm install
pnpm dev
```

本地开发服务默认运行在 `http://localhost:5173`。

常用脚本：

| 命令 | 用途 |
| --- | --- |
| `pnpm dev` | 启动 Vite 开发服务 |
| `pnpm build` | 运行 TypeScript 构建并输出 `dist/` |
| `pnpm preview` | 预览生产构建结果 |
| `pnpm lint` | 运行 ESLint 检查 |

如果不方便使用 pnpm，也可以用 npm 执行同名脚本：

```bash
npm install
npm run dev
```

## 使用方式

### 真实串口模式

1. 使用 Chrome、Edge、Opera、Arc 等 Chromium 内核浏览器打开页面。
2. 在顶部配置串口参数，默认配置为 `115200, 8, 1, none, none`。
3. 点击「连接串口」，在浏览器弹窗中选择目标设备。
4. 在左侧指令目录选择指令，填写参数后「填入输入框」或「直接发送」。
5. 也可以在底部输入框手动输入指令，按 Enter 发送。
6. 在日志区查看 TX / RX；需要解释协议内容时开启「翻译」。

输入框默认追加 `\r`，可在右侧结束符设置中切换 `\r`、`\n` 与自动补全。

### Playground 模式

访问 `/playground` 或点击顶部「试用 Playground」进入 mock 模式。

Playground 内置一台模拟模组，支持 `model`、`mcu_version`、`ble_config`、`echo`、`set_log_level`、`reboot`、`restore`、`reset_wifi`、`factory`、`net`、`mac`、`version`、`time`、`get_down` 等指令，并会周期性生成 `set_properties`、`get_properties`、`action`、`MIIO_net_change` 等下行指令，适合无硬件时演示完整链路。

## 指令与输入

指令目录覆盖 8 个分类：

| 分类 | 示例 |
| --- | --- |
| 基础设置 | `model`、`mcu_version`、`ble_config` |
| 调试指令 | `set_log_level` |
| 通讯指令 | `get_down`、`result`、`error` |
| 通讯上行 | `properties_changed`、`event_occured` |
| 通讯下行 | `set_properties`、`get_properties`、`action` |
| 状态通知 | `MIIO_net_change`、`update_fw`、`inc_installing` |
| 模组控制 | `echo`、`reboot`、`restore`、`reset_wifi`、`factory` |
| 模组查询 | `net`、`time`、`mac`、`version`、`help` |

下行指令是云端或模组下发给 MCU 的格式参考，在模板中只读展示，不会作为可发送指令。

输入框快捷键：

| 操作 | 行为 |
| --- | --- |
| `Enter` | 发送当前输入；输入为空时默认发送 `get_down` |
| `Tab` | 接受自动补全候选 |
| `↑` / `↓` | 在补全候选或历史指令中切换 |
| `Esc` | 关闭补全候选 |

## 日志与轮询

日志区提供以下开关和操作：

- 时间戳：显示本地时间的时分秒毫秒。
- HEX：按字节显示原始内容，便于确认结束符与不可见字符。
- 显示控制字符：将 `\r`、`\n`、`\t`、`\0` 显式展示。
- 翻译：把常见 MIoT 串口内容转成自然语言说明。
- 折叠轮询：将连续的 `get_down` / `down none` 合并为一行，并可展开查看原始日志。
- 自动滚动：日志追加时保持滚动到底部。
- 自动轮询：配置指令与间隔，连接状态下循环发送。
- 清空 / 导出：清空当前页面日志，或导出为 `serial-log-*.txt`。

## 浏览器兼容性

真实串口模式依赖 Web Serial API，需要满足：

- Chromium 内核浏览器，例如 Chrome、Edge、Opera、Arc。
- 页面运行在 HTTPS 或 `localhost`。
- 支持 macOS、Windows、Linux、ChromeOS。
- 不支持 iOS、Safari、Firefox。

首次连接时浏览器会要求选择串口设备。已经授权过的端口后续通常不需要重复授权，具体行为以浏览器权限策略为准。

## 部署

生产构建输出为标准静态站点：

```bash
pnpm build
```

构建产物位于 `dist/`，可部署到 Cloudflare Pages、Vercel、Nginx 或其他静态托管环境。

应用使用 hash 路由区分真实模式与 Playground：

| 路径 | 模式 |
| --- | --- |
| `/` | 真实串口模式 |
| `/playground` | mock 演示模式 |

使用 path 路由，依赖 Cloudflare Workers 的 SPA fallback（`not_found_handling = "single-page-application"`）：未命中静态资源的路径回退到 `index.html`，刷新 `/playground` 不会 404。

## 本地持久化

以下状态会写入 `localStorage`：

| Key | 内容 |
| --- | --- |
| `spt.config` | 串口参数配置 |
| `spt.options` | 日志、输入、结束符与自动补全开关 |
| `spt.history` | 最近 50 条发送历史 |
| `spt.layout.v2` | 侧栏宽度与折叠状态 |
| `spt.poll` | 自动轮询指令与间隔 |
| `spt.theme` | 主题偏好：`light` / `dark` / `auto` |

## 项目结构

```text
src/
  App.tsx                  应用入口、状态管理与 real/mock 模式分发
  App.module.css           应用布局样式
  main.tsx                 React 挂载与主题预加载
  index.css                全局样式、CSS 变量、浅色/深色主题
  data/
    commands.ts            指令目录、分类、参数模板与 code 状态码
  hooks/
    useSerial.ts           Web Serial 连接、读取、写入与断开封装
    useMockSerial.ts       Playground 模拟模组
    usePersistedState.ts   localStorage 状态封装
    useIsMobile.ts         移动端布局判断
  utils/
    route.ts               path 路由：real / playground
    translate.ts           日志翻译规则
  types/
    web-serial.d.ts        Web Serial API TypeScript 类型补充
  components/
    TopBar                 顶栏、串口配置、连接状态、主题与模式切换
    SidePanel              可折叠、可拖拽侧栏
    CommandList            指令目录、搜索、分组
    TemplatePanel          参数模板、预览、填入与发送
    LogPanel               日志列表、轮询、导出与显示选项
    InputArea              指令输入、自动补全、历史、结束符设置
    ThemeToggle            主题切换
    CategoryIcon           分类图标
    Icons / Chevron / Logo 通用图标
public/
  favicon.svg              应用图标
```

## 技术栈

- React 19
- TypeScript 6
- Vite 8
- CSS Modules + CSS 变量
- Web Serial API
- ESLint 10

项目未引入外部 UI 或 icon 组件库，界面控件与图标均在仓库内实现。

## 常见问题

### 连接按钮不可用

通常是当前浏览器不支持 Web Serial API，或页面不是通过 HTTPS / `localhost` 打开。请使用 Chromium 内核浏览器访问本地开发地址或 HTTPS 部署地址。

### 发送后没有响应

先确认串口参数、目标端口、模组供电与固件状态；再检查结束符是否符合目标模组要求。当前默认发送时追加 `\r`。

### 轮询日志太多

开启「折叠轮询」可以将连续 `get_down` / `down none` 合并展示；需要排查原始收发时再点击展开。

### 没有真实模组怎么演示

进入 `/playground`，点击「开始体验」，即可使用 mock 模组演示常用指令、下行轮询、网络状态变化与日志翻译。
