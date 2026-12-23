<div align="center">

# 🏠 人生故事屋

**一个零数据库依赖的匿名人生故事分享社区**
—— 爱情、日常、搞笑、职场、家庭，每一件小事都值得记一笔。

![Node](https://img.shields.io/badge/Node.js-22-339933) ![Database](https://img.shields.io/badge/数据库-无-orange) ![Dependencies](https://img.shields.io/badge/npm%20依赖-零-brightgreen) ![Docker](https://img.shields.io/badge/Docker-支持-2496ed) ![Version](https://img.shields.io/badge/version-v1.16-pink) ![License](https://img.shields.io/badge/用途-个人项目-pink)

**在线访问**：[bhands.me](https://bhands.me)
</div>

---

## ✨ 这是什么

一个让网友匿名记录人生小事的站：爱情、日常、搞笑、职场、家庭——每一件小事都有被倾听的机会。访客无需注册即可发布与评论，站长通过密码管理页维护内容。

| 模块 | 能力 |
|------|------|
| 🏠 **故事广场** | 热门/最新排序、**7 个频道筛选**（爱情/日常/搞笑/职场/家庭/成长/吐槽）、分页、详情弹窗（深色主题下 HTML 故事可切换「跟随主题 / 原始亮度」）、匿名评论、点赞（本地记忆） |
| 💬 **评论楼中楼** | 评论回复（「回复 @昵称」标注）、**表情面板 + 配图（选图或直接粘贴，单图 ≤2MB）**、≥3 条自动折叠/展开、发评论/回复局部刷新不跳顶并高亮新内容、**删除自己的评论/回复**（凭证仅存本机，删一级评论连带其回复与附图） |
| ✍️ **发布系统** | 匿名发布（随机昵称）、纯文本/HTML 双模式编辑、**插入图片（按钮选图或直接 Ctrl+V 粘贴，自动压缩到长边 1600px 并剥掉 EXIF 定位）**、**纯文本模式为富文本编辑区，`【图N】` 在正文里原地显示成缩略图卡片（可整体删除，删后落到回收条重新插入）**、预览时渲染成真图、上传 HTML 文件、富文本粘贴、实时预览、**AI 排版引导弹窗**（三步指引 + 一键复制提示词模板 + DeepSeek/豆包/小米 MiMo 直达） |
| 🎨 **HTML 排版故事** | 上传你排版的网页，**原件原样存档**（`data/uploads/`），阅读时以沙箱 iframe 呈现——`<header>`、CSS 变量、`@keyframes`、滚动动画 **100% 原样**；Google Fonts 经**站内代理**加载（国内不可达也能显示），还提供「原文阅读」全屏打开 |
| 🛡️ **防刷机制** | 浏览量按 IP 24h 去重、点赞本地记忆防连点、**写接口按 IP 滑动窗口限流**（发布 5 篇/10 分钟、评论 15 条/5 分钟、反馈 3 条/30 分钟、删评 20 次/10 分钟、删故事 10 次/10 分钟、标记真实 30 次/10 分钟、上传图片 30 张/小时）、内容服务端净化、用户 CSS 沙箱隔离 |
| 🔐 **站长管理** | 侧边栏六视图管理台（总览 / 故事管理 / 反馈箱 / 频道管理 / 访客删除 / 站点设置），自带浅色与夜间皮肤；真实数据驱动（统计、频道分布、最近故事、删除留痕），支持故事搜索/排序/频道筛选/分页/批量删除/置顶/编辑/评论管理/预览，反馈单条标已读，友情链接可视化配置，数据导出与**一键完整备份**（ZIP），修改密码；密码自动生成（`data/admin_key.txt`），连续输错 5 次锁定 15 分钟 |
| 📮 **互动与合规** | 反馈建议页、内容规范、隐私声明、免责声明、频道云实时计数、站点统计 |

---

## 🚀 快速开始

### 本地体验（无需安装任何依赖）

```bash
git clone https://github.com/Bhands6/dating-stories.git
cd dating-stories
node server.js          # 打开 http://localhost:8000
```

> 需要 Node.js 18+。端口被占用会自动 +1。

### 服务器部署

**方式一：宝塔面板（推荐）**

1. 建站（**纯静态 + Node 反代**；若用 Apache/PHP 面板建站，请把 `api.php` 时代的老版本检出另行部署——本仓库 v1.16 起后端已是 Node）
2. `data/` 目录赋予写权限（755/775）
3. 🔒 **确认 `data/` 无法通过 HTTP 访问**：Apache 站点由仓库自带的 `data/.htaccess` 自动生效；
   **nginx 站点 `.htaccess` 无效**，必须在站点配置里加 `location ^~ /data/ { deny all; return 404; }`。
   验证：访问 `你的域名/data/admin_key.txt` **必须返回 403 或 404**——能下载到内容说明密码已泄露，请立即轮换。
4. 完成。无需数据库

**方式二：Docker（推荐，生产在用）**

```bash
docker compose up -d --build
# http://服务器IP:8010（端口在 docker-compose.yml 中修改）
```

> 📋 完整部署步骤、nginx 注意事项、数据备份与迁移，见 **[部署说明.md](docs/部署说明.md)**

### 🔑 管理页密码（无需改代码）

管理页 `/admin.html` 的密码**自动生成**，**代码里不再有任何默认密码**：

- **Docker**：容器首次启动自动生成 **12 位随机密码**，写入 `data/admin_key.txt`（启动日志有提示；读取：`docker exec yuanfen-stories cat /app/data/admin_key.txt`）
- **宝塔 / 本地 Node**：首次调用管理接口时若该文件不存在，同样会**自动生成**并写入 `data/admin_key.txt`
- 手动修改：`echo '新密码' > data/admin_key.txt`（立即生效，无需重启）
- ⚠️ 这个文件是唯一的管理入口，请妥善保存；它**已在 `.gitignore` 中排除**，不要提交进仓库
- 🔒 **登录限流**：同一 IP 连续输错 5 次即锁定 15 分钟（返回 429），防脚本暴力猜密码

---

## 🖼️ 页面一览

| 页面 | 路径 | 说明 |
|------|------|------|
| 🏠 故事广场 | `/` | 浏览、筛选、阅读、评论、点赞 |
| ✍️ 发布故事 | `/publish.html` | 单选频道 + 双模式编辑器 |
| 💌 反馈建议 | `/feedback.html` | 网友提交反馈（存服务端） |
| 🔐 站长管理 | `/admin.html` | 六视图管理台（总览 / 故事 / 反馈 / 频道 / 删除 / 设置） |
| 📖 内容规范 / 🔒 隐私声明 / 📜 免责声明 | `/terms.html` 等 | 合规页面 |

---

## 🏗️ 技术架构

```
浏览器 ──► 纯静态前端（index/publish/admin/...）
                │
                ▼  fetch api.php?route=xxx
        ┌───────────────┐
        │  server.js    │  Node 零依赖后端（生产与本地同一份代码）
        │               │  前端仍请求 /api.php?route=xxx，由它原样接住
        └───────┬───────┘
                ▼  JSON 文件读写（独立 .lock 互斥 + 临时文件原子替换）
        data/stories.json   故事/评论/点赞/删除凭证
        data/feedback.json  网友反馈
        data/friends.json   友情链接（管理页维护，首页页脚展示）
        data/friend_applies.json 访客提交的友链申请（管理页审核）
        data/views_log.json 浏览量防刷记录
        data/visit_stats.json 访客趋势按天聚合（管理台折线图）
        data/uploads/       上传的原始 HTML 源文件（原样阅读用，未净化）
        data/fontcache/     字体代理缓存（Google Fonts 中转产物）
        data/*.lock         互斥锁（0 字节，运行时生成，删掉会自动重建）
```

- **零数据库**：无 MySQL/SQLite，数据即文件，备份 = 复制 `data/` 目录
- **数据一致性**：所有写盘走「临时文件 + `rename` 原子替换」，进程中断不会留下残缺 JSON；互斥用**独立的 `.lock` 文件**（`flock` 锁的是 inode，若直接锁数据文件，`rename` 之后锁就失效了）；「读-改-写」全程持锁，并发下不会丢更新
- **单一后端**：生产与本地都是 `server.js`（2026-11-06 起，`api.php` 已退役），无同步负担
- **安全设计**：UGC 内容服务端净化（script/事件属性/危险协议/CSS 表达式全清）；HTML 排版故事以 `CSP: sandbox` 沙箱 iframe 渲染，内部脚本无法触碰站点数据；管理接口密码校验 + 同 IP 失败限流锁定；**写接口按 IP 滑动窗口限流**（防脚本刷屏）；**接口不做跨域授权**（站点为同源部署，杜绝第三方站点跨域猜密码）；**不信任 `X-Forwarded-For`**（无反向代理时该头可由客户端伪造，信任它会让限流被一个请求头绕过）；🔒 **`/data/` 目录禁止 HTTP 访问**（内含管理密码与故事删除凭证，Apache 由 `.htaccess` + 镜像内 deny 规则双重拦截）；发布者删除凭证（随机 editKey，仅存发布者本机）；**原始 HTML 源文件模式额外收紧 CSP**（`connect-src 'none'` / `form-action 'none'` / `base-uri 'none'`），脚本仍跑在不透明源里，既读不到站点数据也发不出网络请求

## 📂 目录结构

```
├── index.html          # 首页
├── publish.html        # 发布页
├── admin.html          # 站长管理台（自带浅色/夜间皮肤，不依赖 theme.css/theme.js）
├── feedback.html       # 反馈建议页
├── terms / privacy / disclaimer.html
├── theme.css           # 🔑 全站主题层（默认纯白笔记 + 深色笔记/粉色/表格/代码/文档六套）
├── theme.js            # 🔑 主题切换（防闪、注入切换器、Alt+1~6、标签页伪装）
├── md.js               # Markdown 渲染器（浏览器 + Node 共用，零依赖，先转义再拼标签）
├── server.js           # 🔑 后端（Node 零依赖，生产/本地同一份；前端仍调 /api.php?route=）
├── package.json        # npm start 入口（零依赖，无 node_modules）
├── tools/
│   └── migrate_channels.js  # 频道迁移脚本（Node，容器内可执行）
├── .htaccess           # 页面禁强缓存（宝塔等 AllowOverride 环境生效；容器内靠 conf-enabled）
├── .dockerignore       # 镜像构建排除运行时数据与密钥
├── .gitattributes      # 换行规则（* text=auto eol=lf 统一 LF；*.sh=LF、*.bat=CRLF 作例外）
├── 一键部署.bat         # Windows 一键部署脚本（仅本地保留，不进仓库）
├── data/               # 🔒 必须禁止 HTTP 访问（含密码与删除凭证）
│   ├── .htaccess       # Apache 拒绝 HTTP 访问本目录（nginx 需自行配置）
│   ├── seed.json       # 种子数据（首次运行初始化）
│   ├── stories.json    # 运行时生成：故事/评论/点赞
│   ├── feedback.json   # 运行时生成：反馈
│   ├── admin_key.txt   # 运行时生成：管理页密码（随机 12 位，已 gitignore）
│   ├── admin_guard.json# 运行时生成：管理登录失败限流记录
│   ├── rate_guard.json # 运行时生成：写接口（发布/评论/反馈）限流记录
│   ├── deletions.json  # 运行时生成：访客删除动态（谁删了故事/评论，含昵称与摘录）
│   ├── friends.json    # 运行时生成：友情链接配置（管理页「🔗 友情链接」维护）
│   ├── friend_applies.json # 运行时生成：访客提交的友链申请（管理页「友情链接」里审核）
│   ├── friendimg/      # 运行时生成：友链图标（管理页上传，经 route=friend_img 输出）
│   ├── uploads/        # 运行时生成：上传的原始 HTML 源文件（未净化，「原文阅读」直接读它）
│   ├── storyimg/       # 运行时生成：故事插图（发布页上传，经 route=story_img 输出）
│   ├── fontcache/      # 运行时生成：字体代理缓存（Google Fonts 中转产物，删掉自动重建）
│   ├── views_log.json  # 运行时生成：防刷记录
│   ├── visit_stats.json # 运行时生成：访客趋势按天聚合（管理台折线图）
│   └── *.lock          # 运行时生成：互斥锁（0 字节，删掉会自动重建）
├── Dockerfile / docker-compose.yml
├── uploads-alias.conf  # 原文阅读静态直出：放行 /uploads/{id}.html + CSP sandbox
└── docs/部署说明.md    # 详细部署文档（docs/ 目录）
```

## 📖 API 概览

统一入口 `/api.php?route=xxx`（历史路径，由 `server.js` 处理），完整参数见 [部署说明.md](docs/部署说明.md#-api-一览)：

| route | 说明 |
|-------|------|
| `stories` | 列表（筛选/分页）/ 发布（返回一次性删除凭证） |
| `story` / `raw` | 详情（防刷计数）/ 原文沙箱渲染（**有原始文件存档时直接读原件**，未净化、不受 5 万字符限制）；`raw` 支持 `theme=` 注入主题桥接样式（深色主题下整页压暗，详情弹窗用；原文阅读不传）；`mode=markdown` 的故事在 `raw` 中渲染为排版 HTML |
| `story_text` | 故事文本化：任何模式（text / markdown / html）都返回提取好的纯文本（`{ok,id,title,mode,text}`），HTML 故事会去掉样式/脚本与标签 |
| `font` | 字体代理：服务端抓取 Google Fonts 的 CSS/woff2 并落盘缓存，让国内浏览器也能加载网络字体（仅放行 `googleapis`/`gstatic`，不跟随重定向） |
| `like` / `comments` | 点赞 / 评论与楼中楼回复（replyTo，发表成功随响应下发删除凭证 `delKey`） |
| `delete_comment` | 评论者凭 `delKey` 删除自己的评论或回复（删一级连带其 `replies`；`delKey` 不出现在任何 GET 输出里） |
| `delete_story` | 发布者凭凭证删除 |
| `tags` / `stats` / `hot` | 频道计数 / 统计 / 热门榜 |
| `story_img` / `story_img_upload` | 故事插图输出 / 上传（发布页粘贴或选图，按魔数校验、单图 ≤2MB，经站内地址显示，不直接暴露 `data/`） |
| `friends` / `friend_img` | 友情链接列表（首页页脚渲染）/ 友链图标输出（管理页上传的图，不直接暴露 `data/`） |
| `friend_apply` | 访客申请友链（首页页脚点「友情链接 ＋」提交：站名/地址/一句话介绍/图标/联系方式）；同一链接不重复收、已在页脚的直接拒、待审最多 100 条，落 `data/friend_applies.json`，由管理页审核 |
| `feedback` | 提交反馈 |
| `admin_feedback` / `admin_stories` / `admin_comments` | 管理接口（密码为 `data/admin_key.txt` 中的值，连续错 5 次锁定 15 分钟）；`op=list` 支持 `page` / `pageSize`（默认 20、上限 100），返回 `total` / `page` / `pageSize` / `hasMore`；`admin_stories` 支持 `q` 搜索、`sort` 排序、`op=update` 编辑、`op=delete` 批量删（`ids` 数组）；`admin_feedback` 支持 `op=read` 标记已读 |
| `admin_deletions` | 访客删除动态（`op=list` 默认 / `op=read` 推进已读水位）：记录谁删掉了自己的故事或评论，含删除前的赞/浏览/评论数；最多保留 200 条，管理页最多返回最近 100 条 |
| `admin_stats` / `admin_export` / `admin_change_key` | 管理页数据概览 / 导出单份 JSON / 修改管理密码 |
| `admin_backup` | 管理：**一键完整备份**，把 `data/` 下所有故事、评论、插图、原始 HTML、反馈、友链与删除留痕打包成 ZIP 下载（零依赖 STORE 方式写 ZIP，不含管理密码） |
| `admin_friends` | 管理：友情链接（`op=list` 同时返回友链与待审申请 / `op=save` 整份列表落盘 / `op=upload_img` 上传图标回站内地址 / `op=apply_accept` 通过一条申请并写进 `friends.json` / `op=apply_reject` 忽略一条申请）；首页页脚据此渲染，无需改代码 |

**写接口限流**（按 IP 滑动窗口，超限返回 `429` + 友好提示，记录在 `data/rate_guard.json`）：

| 动作 | 上限 | 窗口 |
|------|------|------|
| 发布故事 | 5 篇 | 10 分钟 |
| 评论 / 回复 | 15 条 | 5 分钟 |
| 提交反馈 | 3 条 | 30 分钟 |
| 删除评论 | 20 次 | 10 分钟 |
| 删除故事 | 10 次 | 10 分钟 |
| 标记真实故事 | 30 次 | 10 分钟 |

> 阈值刻意留得宽松，正常用户基本碰不到。**校验不通过的提交不消耗额度**（填错重试不会被罚）。
> 想调整就改 `server.js` 顶部的 `RATE_LIMITS`。
> 清理过期记录时**按各自动作自己的窗口**判过期（三个动作窗口不同），不会互相误删。



## 🤝 贡献

欢迎 Issue 与 PR。发布内容请遵守站内[内容规范](terms.html)：真实分享、尊重他人、不传播隐私。

---

<div align="center">

**每一段缘分都值得被记录** · Made with ❤ · 每一个故事都值得被听见

</div>
