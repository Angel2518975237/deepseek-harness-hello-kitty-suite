# 💗 DeepSeek Harness · Hello Kitty Suite

> 把 DeepSeek Harness 变成一座**甜度超标**的粉色工作台。
> 一套皮肤 + 一个提醒插件，纯资源 / 纯客户端扩展，不动 Harness 本体、不注入远程代码，即装即用。

![Sweetheart Workspace Expressive 效果图](docs/screenshots/preview.png)

<p align="center"><em>甜心工作台·强化版 —— 奶油粉 × 玫瑰粉 × 蝴蝶结，连角色都在陪你聊天。</em></p>

---

## ✨ 这是什么

一套给 [DeepSeek Harness](https://github.com/deepseek-ai) Web GUI 的 **Hello Kitty 主题套件**，包含两样东西：

| 部件 | 说明 |
| --- | --- |
| 🎀 **甜心工作台皮肤** | Skin Center v2 用户皮肤（`hello-kitty-expressive`）：奶油白/贝壳粉浅色 + 深莓果暗色双主题；会话头字标、输入框蝴蝶结、侧栏坐姿 Kitty、对话区菱格爱心纹样…… |
| 🔔 **Hello Kitty Task-Done Notifier** | 一轮对话收尾时右上角弹粉色卡片 + 「叮咚」音；页面切走则发系统通知。**大模型以提问收尾时同样提醒你回来回答。** |

---

## 🎀 皮肤 · 甜心工作台·强化版

- **双主题**：奶油白 · 贝壳粉 · 玫瑰粉（浅色）/ 深莓果色（暗色），亮暗自适配
- **角色装饰**：会话头顶部字标、侧栏坐姿 Kitty 衬底、输入框蝴蝶结 + 兔子杯
- **低密度纹样**：对话区菱格 · 爱心 · 星星
- **保留开发语义色**：成功 / 警告 / 错误、运行态蓝色全部保留，不影响状态判断
- **响应式友好**：窄屏 / 低窗口自动隐藏大型装饰，不遮挡控件
- **非侵入**：全部 `pointer-events: none`，不截获点击；只依赖皮肤中心语义锚点

![弹窗效果图](docs/screenshots/preview-toast.png)

<p align="center"><em>任务完成提醒 —— 「任务完成啦 ♪ 搞定！去看看吧」</em></p>

## 🔔 提醒插件 · Hello Kitty Task-Done Notifier

- 每轮对话收尾（`agent/turn-stopping`）右上角弹粉色卡片 + 「叮咚」音
- 页面切走 → 系统通知 + 提示音（需授权）
- **提问检测**：最后一条助手消息以 `?` / `？` 结尾时，提示 **「有个问题等你回答」** —— 提醒你回到当前对话回答
- 7×24 轮询（700ms），触发即提醒，绝不打扰其它任务

---

## 📦 安装

### 更新到 1.0.2

已安装的用户请在插件市场更新或重新安装本仓库，然后重启 DSH 并刷新页面。
命令行 Web 用户可以执行（安装命令仍适用于 DSH 0.2.2）：

```sh
dsh plugin --profile web add https://github.com/Angel2518975237/deepseek-harness-hello-kitty-suite.git#main
```

桌面版请使用其内置插件管理页面更新，桌面版的 profile 不一定是 `web`。
如果旧版 1.0.0 导致启动失败，请先在恢复模式卸载旧插件，再安装当前版本。

1.0.2 修复了子路径部署请求地址错误、宿主重启后提醒计数无法恢复的问题，
移除了旧 `dsh-client-runtime` 加载顺序声明及 `timer` 服务依赖，并阻止慢请求重叠和卸载后的提醒。
接口继续遵守 DSH 的默认认证策略，不开放匿名访问。

验证范围：`npm test` 覆盖客户端加载、去重、请求路径、宿主重启与旧版计数恢复；
皮肤通过本机 Skin Center 0.2.9 校验。已对照 DSH 0.2.2-rc.5 源码检查接口，
尚未完成新版桌面端的完整启动及视觉验证，不能保证第三方桌面整合包全部兼容。
如果仍然失败，请在 issue 提供 DSH 版本、桌面发行版名称，以及插件页或启动日志中的错误信息。

### 皮肤

```sh
cd skin
node scripts/install.mjs      # 复制到 ~/.dsh/skins/ 并启用皮肤中心
```

皮肤依赖独立的 `@linxin666/dsh-client-ui-skin-center` 插件；仅安装仓库根部的提醒插件不会自动安装皮肤中心或复制皮肤资源。
请安装与自己的 DSH 版本匹配的皮肤中心，再运行上面的皮肤安装脚本。

重启 Harness → **设置 → 皮肤中心 → 甜心工作台·强化版 → 应用**。

- 卸载：`node scripts/uninstall.mjs`（可恢复移动，不删源码、不停用皮肤中心）
- 校验：`node scripts/validate.mjs`（用本机皮肤中心真实 v2 校验器）

### 提醒插件（编译型 DSH 插件，本仓库根即插件）

本仓库**根**就是一个可直接安装的 DSH 插件包（`package.json` + `cordis.patch.yml` + `lib/`）。安装：

```sh
# 在 Harness 的插件页粘贴仓库地址，或命令行：
dsh plugin --profile web add https://github.com/Angel2518975237/deepseek-harness-hello-kitty-suite.git
```

重新加载/重启 Harness 后，`hello-kitty-notifier` 注册并开始监听：
- 宿主端：`agent/turn-stopping` 每轮自增 `seq`，暴露 `GET /api/hellokitty-notify`；
- 客户端：每 700ms `fetch` 该接口，`seq` 增长后弹粉色卡片 + 声音；提问时显示「有个问题等你回答」。

> 提问检测依赖皮肤中心语义锚点 `[data-dsh-surface="conversation"]` / `[data-dsh-part="message-body"]`，建议与皮肤一起使用。

---

## 🗂 目录结构

```text
.
├── lib/                    # Hello Kitty Task-Done Notifier（编译型 DSH 插件宿主+客户端）
│   ├── index.js            #   宿主端：agent/turn-stopping → seq + /api 端点
│   └── client.js           #   客户端：轮询 + 粉色卡片/声音/提问提醒
├── cordis.patch.yml        # 插件注册行（bundle patch）
├── package.json            # 插件 manifest（dsh / exports / peerDeps）
├── skin/                   # 甜心工作台·强化版（Skin Center v2 皮肤包，自包含）
│   ├── README.md · package.json
│   ├── install.command / uninstall.command
│   ├── scripts/install.mjs / uninstall.mjs / validate.mjs
│   └── skin/hello-kitty-expressive/...
└── docs/screenshots/       # 效果截图
```

---

## 📄 License

[MIT](./LICENSE)。角色素材由使用者提供，相关商标归其各自所有者所有；公开 / 商业分发前请阅读 `skin/skin/hello-kitty-expressive/NOTICE.md`。
