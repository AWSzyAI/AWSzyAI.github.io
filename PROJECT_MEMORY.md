# 项目记忆与维护手册

最后更新：2026-09-29
工作目录：`/Users/szy/Downloads/AWSzyAI.github.io`
正式站点：<https://awszyai.github.io/>

这份文档用于在下次维护时快速恢复上下文。仓库是公开的，因此只记录架构、决策和恢复流程，不记录真实财务明细、访问令牌或私密密钥。

## 1. 当前产品方向

这个仓库不只是个人介绍页，还包含长期使用的个人工具。

当前设计原则：

1. 主页保持浅色、墨绿色点缀、简约清晰。
2. 避免深色霓虹、玻璃拟态、渐变光效和“很多圆角卡片”的 AI landing page 风格。
3. 项目按用途排列，用目录式分割线呈现，不重复堆叠 Projects 与 Tools。
4. Money/Tax/Device 的真实数据绝不能作为默认值写进公开源码。
5. 未登录用户只看到模板；登录用户只看到自己的云端数据。

## 2. 当前文件与职责

### 公共页面

- `index.html`：公开合作主页；共享样式与移动导航在 `assets/site.css`、`assets/site.js`，仅主页加载的视觉增强在 `assets/motion.css`、`assets/motion.js`。
- `resume.html`：当前中英文简历；`assets/current-cv.png` 为网页渲染快照。
- `card.html`：个人双语名片，墨绿 / 米白配色；`assets/business-card.css`、`assets/business-card.js` 独立管理排版与 PNG 导出。`assets/card-qr.svg` 编码个人主页 `https://awszyai.github.io/`，使用本机 CoreImage 生成并保留完整静区。
- `device.html`：设备、订阅、租赁、打卡、里程和收支记录，并接入云同步。
- `mcp/device/`：device 数据的只读 MCP 服务器（见第 5 节「Device 只读 MCP」）。
- `PhD.html`：长期情景建模，云端文档类型为 `phd-cashflow`。
- `blog.html`：写作入口说明页；`blog/` 保留文章阅读、评论与预留入口，旧编辑器/后台已删除。
- `blog/security.js`：博客 Markdown 白名单过滤与 HTML 转义工具。
- `obsidian/`、`MkDocs/site/`、`Archive/`：静态内容与历史归档。

### 财务页面

- `money.html`：资产、未来现金流、预算、情景和贷款。
- `tax.html`：年度个税汇算测算。
- `cloud-sync.js`：Money/Tax 共用的 GitHub 登录和 Supabase 同步层。
- `cloud-config.js`：公开的 Supabase URL、Publishable key、所有者 GitHub 登录名。
- `supabase-setup.sql`：表、权限和 RLS 策略。
- `CLOUD_SETUP.md`：控制台配置、备份、恢复和故障排查。

## 3. 主页设计记录

主页在提交 `423a534` 中完成重构。

视觉规范：

- 背景：暖白 `#f5f4ee`。
- 正文：近黑绿 `#18211c`。
- 点缀：墨绿色 `#184d36`。
- 分割线：`#d7d9d2`。
- 标题恢复使用 Georgia / Times New Roman / 霞鹜文楷，正文使用原有系统字体与霞鹜文楷回退。
- 内容最大宽度 1160px。
- 2026-09-13 按用户要求参考 Blux 官网增强动效：首屏的个人介绍压缩为顶部横向信息栏：中文名 30–34px 为主，英文名 14–15px 作同行注释；简介依据用户的研究目标重写，强调脑网络建模/假设检验、连续意识状态和行为—光学神经数据对齐。研究演示占下方完整主区域，桌面图形约占研究区域 2/3，说明与主题切换占 1/3；当前身份保持下方横栏。顶部留白桌面 20px、手机 16px，不设置最小视口高度。
- Work 使用横向目录条目，不使用卡片容器。
- 墨绿色用于研究愿景与页尾联系区块。

维护主页时应保留清晰的阅读层级，动效围绕神经科学与工程身份展开。合作方向采用目录式分隔线，工程实践采用两列项目，个人工具放在页尾次要位置。

### 2026-12-05 首页脑模型替换为本人 5T 真实脑素材，并新增 5T 切片 × 114 脑区 3D 融合页

- **主页整脑替换（分色功能模块 × 视觉发生与丘脑中继通路）**：`scripts/build-homepage-modules.py` 从 `assets/brain-atlas/atlas-data.json.gz` 提取并压缩生成 `assets/brain/human-brain-modules.json.gz`（约 634 KB），`assets/brain-mesh.js` 采用分通道深度渲染与 Fresnel 轮廓高光：分脑叶微色差半透明皮层外壳 + 平滑靛蓝半透明小脑/脑干 + 完整「双侧眼球 → 视网膜 → 视神经/视交叉/视束 → 丘脑 → ★LGN / ★MGN」视觉通路 + 海马/杏仁核/内嗅皮层/纹状体/NAc/松果体/SCN/下丘脑/垂体分色高亮与精准引导线标注；保留 `human-brain.json`、`human-brain-lite.json`、`surface.svg` 静态回退并同步重绘 `assets/brain/card-mri.png`。
- **新增 3D 融合交互页**：`brain-atlas.html`（入口位于首页左侧 Hero 区「5T 切片 × 114 脑区图谱 ↗」、脑图工具栏及页尾「个人工具」）。将 114 个 3D 结构网格、玻璃脑外壳与 160³ 真实 5T T1 体数据拆分为外部 gzip 压缩静态资源 `assets/brain-atlas/atlas-data.json.gz`（4.23 MB）与 `assets/brain-atlas/t1-volume-160.raw.gz`（1.94 MB），在浏览器端用 `DecompressionStream('gzip')` 并行懒加载解压，保留四级解剖层级树、左右皮层独立开关、玻璃脑/皮层透明度调节、Shift+拖/滚轮/双击切片三面交汇及点击脑区自动切到中心功能。
- **AC–PC 与正中矢状面刚体校正**：对 114 个 3D 结构与 160³ T1 体数据应用纯刚体 $SO(3)$ 旋转校正（消除扫描仪原始头位偏斜 `yaw=+9.87°, roll=+5.52°, pitch=+10.51°`），体数据重采样至以 AC–PC 为中心的 `[-111.3, 111.3]` mm 正交网格，使 X/Y/Z 三正交切面笔直对称；同步重生成首页 `assets/brain/human-brain-modules.json.gz`（661.7 KB）并更新 `assets/brain-mesh.js` 中 9 处解剖标注坐标。
- **双侧眼球、真实后壁视网膜内衬与对称眶内视神经同步**：从更新后的 `3D_FastSurfer_Atlas_v4.html` 同步重建 `9910` 双侧眼球（左 5.84 mL / 右 5.93 mL，合计 11.77 mL，剔除眶后脂肪粘连）、`9911` 由真实 0.7 mm T2 眼球表面按法向内缩 0.35 mm 裁切的单层后壁视网膜内衬（双面渲染）与 `9912` AC–PC 对称眶内段视神经，保持 AC–PC 对齐与现有 `t1-volume-160.raw.gz` 不变，重新生成 `assets/brain-atlas/atlas-data.json.gz`（4.14 MB）与 `assets/brain/human-brain-modules.json.gz`（624.0 KB），并使 `scripts/build-brain-atlas-assets.py` 兼容无 `VOL_META`/`VOL_B64` 的纯网格导出 HTML。
- **3D 图谱页脑区视图配方（Brain Scene Recipe）与交互增强**：在 `brain-atlas.html` 侧边栏加入可折叠「脑区视图配方」面板，内置 4 套预设（`DMN 中缝认脸`、`DMN 三大子系统`、`三网络模型`、`DMN×情绪奖赏深核`），支持粘贴/拖入 `.json`/`.txt`（自动剥离 Obsidian ` ```json ` 代码块）、按中英文名/别名或数字 ID 匹配并覆盖颜色/透明度/相机/外壳/切片并同步 UI 控件，以及一键导出复制当前配方和恢复原色；同步优化为单击选中脑区不移动相机、双击聚焦特写，并通过 `setViewOffset` 将 3D 脑居中于侧边栏右侧可视区。
- **2026-12-10 新增 1×3 二维三视角脑区切片页（`brain-slices.html`）**：
  - 由 `scripts/build-brain-slices-assets.py` 基于同一 AC–PC 160³ 正交网格生成轻量体素分割资产 `assets/brain-atlas/label-volume-160.raw.gz`（120.9 KB，覆盖 109 个体素化结构）与 `assets/brain-atlas/slices-meta.json.gz`（7.9 KB，含 114 结构元信息、解剖树及 5 个微核团锚点球坐标），并直接复用现有 `assets/brain-atlas/t1-volume-160.raw.gz`（零额外 T1 负载）。
  - 共享模块 `assets/brain-atlas/brain-common.js` 提供神经科学中英文/缩写别名字典（支持「压后皮层」「豆状核」「岛叶」「扣带回」「RSC」「dmPFC」等检索，3D 与 2D 页面共用）、大叶经典配色与细分区原色切换、内置脑区配方（经典解剖、深核微核团、DMN、三网络、视觉全通路）及 `localStorage` 双向状态同步（支持同步已选脑区、切片坐标与自定义配方配色）。
  - 页面横向 1×3 并排展示**轴位（Axial · Z）｜矢状位（Sagittal · X）｜冠状位（Coronal · Y）**（窄屏自动堆叠），支持三视图十字准星点击联动、滚轮/滑块逐层翻页、缩放/右键拖移/重置、勾选脑区实时半透明彩色掩膜 + 轮廓边界 + 防重叠中英文标签 + 悬停解剖拾取，以及与 `brain-atlas.html` 3D 融合台和首页的双向无缝切换；`brain-slices.html` 与 `brain-atlas.html` 均已加入流式下载进度条（MB/速度/阶段提示）、Gzip 魔数保护、模块启动看门狗与 `file://` 打开提示/重试按钮。
- **脱敏检查**：公开仓库不含医院名称、原始 DICOM 编号或本地磁盘路径。

### 2026-11-18 脑机交互原型：实物照片 + 原动画

用户给了一张 iPhone 照片（`~/Downloads/IMG_7172.HEIC`，4032×3024）：DeepBCI（Enhanced OpenBCI）采集板装在红色 3D 打印头架上，画面里没有人和私人信息。用户要求「不要只放这张图，原来的动画也不错，结合一下」。

- 照片裁成 16:10、缩到 1600×1000，存为 `assets/projects/bci/deepbci-board.webp`（188 KB，不带 EXIF）。HEIC 原图不进仓库。
- 卡片配图区 `.project-visual.project-bci` 上下两层：上面是照片（2:1 显示，`object-position:50% 40%`），下面保留原来的 SIGNAL → DECODE → ACTION 内联 SVG 动画（`.bci-flow`，最宽 600px 居中）。关掉了 `::after` 暗角。桌面整块高约 594px，和 Fleet 卡接近。

### 2026-11-18 联系区加社群邀请

用户要求在联系/加入处说明：有 Neuroscience、BCI 与 AI 相关社群，邮件联系加入。联系区左栏加了一行 `.contact-community`（「Neuroscience · BCI · AI」标签 + 「欢迎发邮件申请加入」），邮件链接自带主题「申请加入社群：Neuroscience / BCI / AI」；右栏标签行加「加入社群」；llms.txt 同步一句。联系区链接加了 `white-space:nowrap`，手机上「简历 / Bio」等不再断行。

### 2026-11-18 Blux Fleet 换成真实截图

Fleet 交付了三张已脱敏截图（2720×1700 无损 WebP，各 <100 KB，界面来自实际部署版本，账号、任务、设备和负载都是演示数据），原图复制到 `assets/projects/fleet/`，不做二次压缩：

- `01-new-session.webp` 主图：选设备、Agent 和工作区，发起会话。
- `02-task-board.webp`：任务从待办、进行中、需要你确认到完成。
- `03-machines.webp`：多台设备的 CPU、内存、磁盘、GPU 负载（深色界面）。

Fleet 卡的配图区（`.project-visual.project-shots`）高度不再固定，按原图 16:10 显示，下面三个文字标签切换（`assets/project-shots.js`）。没有 JS 时标签就是原图链接；点图片在新标签页打开当前原图（手机上界面字太小，靠这个放大看）。`.project-visual::after` 的暗角遮罩会把截图蒙灰，这张卡已关掉。原来的内联 SVG 示意图已删除。

### 2026-11-18 首页提速、删技术架构与论文节、头衔改为 Researcher & Architect

- **加载**：首页从约 31 MB 降到约 2.7 MB（未压缩），gzip 后约 1 MB。
  - 霞鹜文楷不再整包加载 18.6 MB 的 `font/LXGWWenKai-Regular.ttf`（源文件保留，用于再生成）。`font/wenkai.css` 按 unicode-range 声明 `font/wenkai/*.woff2` 切片：`home`（首页用字，约 140 KB）、`pages`（其他页面用字）、`r001`…（其余字按码位分段）。后声明的 face 优先，所以 home/pages 能盖住 r* 的重叠范围。index、resume、publications、blog、blog/post、Archive 都引用 `font/wenkai.css`；`assets/site.css` 里不再写 @font-face。**改了首页或其他页面的中文文案后要重新切片**，否则新字会落到 r* 分段里多下载一片（显示不会出错）。切片脚本是一次性的，思路：fontTools subset，flavor=woff2，home 收 index.html 和首页 JS 的全部字符。
  - `szy.ico` 原来是 3.5 MB 的 1080px BMP，已换成 16–64px 的多尺寸 ICO（20 KB）；新增 `apple-touch-icon.png`（180px）。
  - 脑模型改为加载 `assets/brain/human-brain-lite.json`（顶点 0.1 mm 整数差分 + 面索引差分，gzip 后约 430 KB），法线和线框边由 `brain-mesh.js` 在浏览器重建，与原法线点积中位数 0.9999。原 `human-brain.json` 保留作来源，首页不再加载。
  - 还没动的：`apple-watch-series-11-bezels.png`（582 KB）、`surface.svg` 回退图（515 KB）。
- **删掉「技术架构」一节**（用户：在 agent 时代技术栈不重要）及其导航链接。
- **论文移出首页**：用户认为这几篇是本科训练，现阶段不展示。新建 `publications.html`（沿用简历版式），入口放在「关于」的简历/名片链接旁、页尾联系链接和简历页眉；已加进 sitemap 和 llms.txt。以后有正式成果再回首页。
- **头衔**：Blux 的「全栈工程师」全站改为 **Researcher & Architect**（主页、简历、名片、ld+json jobTitle、llms.txt）。
- 现在导航：使命 / 产品 / 战略方向 / 一起构建。用户强调自己同时是 Blux 初创团队的初始成员，网站不是为了说明「博士生」身份。导航命名待用户决定。

### 2026-11-18 产品区改为 Witness Engine、删去行为感知系统

用户要求（同日稍晚）：

- 「Witness System」卡改为 **Witness Engine**：正文以用户开发的 Engine 为主角（处理录像、SAM2 在深度视频里分割追踪、重建运动、三维回放；数字孪生重建与回放已完成内部演示），只用一句话带过「与 Witness Rig 组成 Witness System」。主链接「Blux 产品页」指向 bluxlabs.com/products/witness-engine/，次链接指向 witness-system。原「行为感知系统」的要点并入技术标签 `Depth video · SAM2 · Keypoints · 3D`。关键点检测当时还只是「为后续提供输入」，正文不要写成已完成。
- 删掉「行为感知系统」卡：它就是 Witness Engine 做的事，不重复列。
- 顺序：Witness Engine、Knot 结绳记事、Blux Fleet、脑机交互原型（脑机放最后）。左右交替由 `assets/motion.css` 的 `.project:nth-child(even)` 自动处理，调整顺序不用改 CSS。
- 简历 `resume.html` 里的工程经历（行为追踪等）是经历描述，不是产品列表，未改。

### 2026-11-18 产品区新增三项

用户要求把自己做的三个系统放进「产品」：

- **Witness System**（第一项）：Blux 的行为实验软硬件系统，用户负责 Witness Engine。文字以 bluxlabs.com/products/witness-system 为主，配图取自 Blux 官网的 `arena.webp`（用户指定，`assets/projects/witness/arena.webp`），meta 前带 Blux logo，链接到 Blux 的 witness-system 与 witness-engine 页面。Blux 官网素材为公司专有，用户确认有授权使用。
- **Knot 结绳记事**：FoloToy AI Passport 卡片 + iOS App 同步进 Obsidian。配图是 App 图标和手画外壳的卡片视图截图（`assets/projects/knot/`）；不能用 FoloToy 官方产品图（不允许公开发布）。链接：安装与刷机页 https://awszyai.github.io/ai-passport-knot/ 和 GitHub 图标。
- **Blux Fleet**：自托管多设备 Agent 工作台，内联 SVG 示意图。仓库 `AWSzyAI/fleet` 是私有的，按用户决定不放 GitHub 链接。

GitHub 图标是内联 octicon（`.repo-link`），样式加在 `assets/motion.css` 末尾；图片卡用 `.project-photo`。

### 2026-09-13 视觉增强

- 保留原有配色、字体与正文内容。参考 Blux 的视觉中心和空间层次，使用原创 Canvas 脑网络建模、连续意识状态、脑—行为对齐三种可切换研究示意。按用户反馈重写研究目的，取消“涌现心智”等口号和“生成式视觉 · 非实验数据”表述；界面不保留装饰性说明或免责声明标签。
- 工程实践增加内联 SVG 行为追踪与脑机接口概念图；章节采用滚动入场、悬停反馈、导航章节标识与阅读进度线。
- `assets/research-models.js` 管理连续状态与随机行为/神经活动模型，`assets/research-scenes.js` 绘制研究场景，`assets/motion.js` 管理播放、切换与页面动效。脑模型为侧视脑形与沟回/小脑/脑干，支持局部扰动；意识图在同一时间轴呈现连续信号，使用绿色实线表示觉醒、赭色虚线表示注意；曲线与状态带共用时间轴，取消情景分类，支持时间拖动；行为模型含随机停走、加速度、转头、步态和柔性尾巴，与钙成像、神经事件和速度/钙曲线共用仿真时钟。
- 文案重点：神经网络建模与编码心智、通过假设检验探索意识和记忆；刻画持续意识状态；行为与光学神经数据对齐。
- 模型是用于网站说明研究方向的示意，不是拟合真实数据的神经模型或临床量表；细节与依据见 `assets/RESEARCH_VISUALS.md`。纯模型验证：`node --test tests/research-models.test.cjs`。
- 不依赖第三方动画库或网络素材。无 JavaScript 时正文可读，首屏显示静态 SVG；Canvas 不可用时保留静态图。
- 提供暂停/播放按钮；遵循 prefers-reduced-motion。Canvas 在离屏、页面隐藏和用户暂停时停止绘制。手机降低节点数，粗指针设备禁用视差交互。
- 样式与脚本单独加载，只影响主页；简历、财务工具及云同步逻辑不受影响。
- 当前身份横栏中各展示一次西湖大学、深圳医学科学院和 Blux 官方 logo，保留原色与比例；素材在 `assets/logos/`，来源见该目录 README。联合培养两家机构并列，Blux 与工程身份对应。按用户反馈去掉 Currently / 持续探索 / 2026 及向下探索，身份栏采用两个明确分隔的区块，每组身份文字在左、官方标识在右并排一行，取消 logo 在文字上方的排列，避免四列布局造成空白。

### 2026-09-15 个人名片

- 身份和联系方式以当前 `resume.html` 为依据；名片只展示姓名、博士生及工程师身份、研究方向与公开联系方式。更新身份时需同步简历与名片。
- 主页关于区、联系区与简历顶部联系区提供入口。
- 名片学校 Logo 位于联合培养身份下方，学校与公司标识统一为 42 SVG 单位高，公司标识按原比例显示为 36.37×42，搭配「Blux 畴明科技」与「全栈工程师 + 架构师」职位（用户 2026-09-15 明确要求用于名片）；公司重点为「光学脑机接口 · 动物行为数字孪生」，依据用户 2026-09-15 明确补充。按用户反馈移除姓名下方重复的「研究兴趣 · 意识与记忆」一行，仅调整展示，不代表研究方向变化。三项联系方式在同一行。米白版保留标识原色；绿色版使用比 #006400 更深的 #00451b 底色，叠加增强对比的细颗粒磨砂纹理，学校标识为浅色、公司标识保留蓝色层次并提亮，脑模型沿用上一版效果；右上角使用主页 `BrainMesh` 从同一 `human-brain.json` 渲染的固定视角 MRI 三维表面图片 `assets/brain/card-mri.png`，透明背景，保留来源与 CC BY-SA 3.0 标注。导出前将全部本地 Logo 与模型图片内嵌，避免 SVG 栅格化遗漏外部图片。
- 内联 SVG 同时用于网页预览与 1800 × 1080 PNG 导出；无第三方截图库或二维码服务。二维码载入后嵌入 SVG，避免导出时跨域污染 Canvas。磨砂绿版使用透明底白色码点，米白版保留白底深绿色码点；切换配色和 PNG 导出必须保持对应样式。提供导出图片预览及下载链接，便于手机长按保存。
- **2026-12-10 名片 v2 排版更新**：放大右侧 5T 个人脑模型（`496, 70, 358×276`，标注移至 `x=675, y=372/384`）；二维码改为**双配色均无白底边框**（`fill="none"`，磨砂绿用暖白 `#f5f3e9`、米白用深绿 `#153d34`）并移至姓名右侧（模块区 `307.5, 96, 81×81`，「扫码访问个人网站」基线与 `Ziyan Shi` 对齐于 `y=195`）；右下角完全留白。网页预览与 1800 × 1080 PNG 导出同步生效。
- 验收：Chrome 实测两种配色与重复下载、320–1440px 无横向溢出、二维码失败重试、PNG 编码失败恢复、无 JavaScript 静态信息；两张导出图片经系统二维码识别器解码为正确主页地址。现有 SEO 检查通过。

## 4. Money 页面模型

`money.html` 的状态对象主要包含：

- `rate`：美元兑人民币汇率。
- `current[]`：当前资产。
- `future[]`：预计收入。
- `budget[]`：计划支出。
- `rows[]`：资产构成、预算、情景和贷款行。

贷款行使用：

- `totalAmount`：贷款总额。
- `totalPeriods`：总期数。
- `paidPeriods`：已还期数。

派生值：

```text
月供 = 总额 ÷ 总期数
剩余期数 = 总期数 − 已还期数
已还金额 = 月供 × 已还期数
剩余金额 = 月供 × 剩余期数
```

贷款主条展示现金流覆盖情况；下方细进度条展示已还期数与百分比。Current 与 Forecast 使用两条独立虚线，与其他预算/现金流基准对齐。

公开默认数据位于 `defaultState`，必须始终保持脱敏。Money 当前遗留 key 为 `szy_finance_demo_v2_sanitized`。

## 5. Device 页面模型

`device.html` 的云端 payload 包含：

- `items[]`：实体资产、订阅、租赁与打卡项目。
- `ledger`：按日期保存的手动收入与支出。
- `mileage`：旧导出文件中的 CSV 与结构化里程行；即使当前界面没有单独编辑全部字段，也要原样保留，避免导入后丢失。
- `exportedAt`：最近生成 payload 的时间。

### 车贷（租自己的车，2026-10-19）

- 车贷不新增 item 类型。它是 `type: 'rental'` 加上 `kind: 'loan'` 和 `loan: { total, periods, firstDate, mode }`，因此沿用租赁页、局部导入/导出和云同步。旧版本页面会把它当作普通租赁读取，不会丢数据。
- `records` 由 `buildLoanRecords(loan)` 生成，每期一条，并在 `normalizeItem` 时重新生成，所以不在周期弹窗里手动编辑。还款日为首次还款日加 k 个月，月末日期会截断到当月最后一天。
- `loan.startDate`（可选，「开始计算日（提车日）」，不能晚于首次还款日）：第一期记录的开始日会被截到这一天，之前不计入车贷。用户在提车日之后才开始承担车贷。
- 每期月供整笔归入还款日所在的月份区间（自然月或补助周期，见下文「月份口径」），记录为 `[区间开始, 区间结束)`，`paid` 为实际还款日。这样按天摊销时每个月正好一期月供（用户要求：每月都是整期月供的整数金额，不要按总额再均摊出小数）。切换月份口径时会重新生成。按天摊销还是还款日计入由全局「口径」开关决定（见下）；早期版本的 `loan.mode` 已不再使用，读取时会被丢弃。
- 颜色固定：车贷是 indigo（`CAR_LOAN_COLOR`），租车是 orange（`CAR_RENTAL_COLOR`）。租赁卡片和收支总览的各个堆叠条都通过 `carColorForName` 统一取色。租赁页把两者放进同一个「🚗 用车」分组，排在最前，分组标题显示本月的车贷和租车合计，其余项目放在「其他租赁」下。
- `isCarRental` 会排除车贷，避免车贷记录进入「开车 / 租车」里程热力图。
- 车贷和租车的详情热力图头部都有「对比：租车 / 对比：车贷」按钮（`detailCompareOn`，不持久化），只在金额指标下出现。打开后，对方每天的金额叠加在同一张热力图上：车贷用 indigo，租车用 orange，两者共用同一个深浅标尺；同一天两者都有金额时，格子左半是自己、右半是对方。摘要显示两者当年已发生部分的合计。按天展开的逻辑在 `buildRecordDayMap`。同一个开关也作用于下方的「本年 / 总使用时间分布」（`renderCarCompareUsage`）：两者各占一行、共用时间轴、不合并数据。统计列出自己的天数、对方的天数，以及按日期去重后的合计天数。总分布从最早一条记录算到今天，因为车贷会延续多年。

### 统计口径：按天摊销 / 按实付日（2026-10-19）

- 订阅和租赁的每条记录都有使用期 `[start, end)`，另有可选的实际付款日 `paid`（不填则等于 `start`，只有和 `start` 不同时才保存）。例如年付房租提前付款，或预付下个周期。
- 全局开关 `costView` 存在 localStorage 的 `costView` 中，属于界面偏好。`amortize` 把金额摊到使用期的每一天；`cash` 在 `paid` 当天一次计入。只切换显示，两份数据都保留。
- 受口径影响的有：`calcSubCostInRange`（本月、上月、今年等区间合计）和 `calcAutoRecurringForDate`（收支总览的每日数据）。「今日日均 / 历史日均」始终按摊销计算。
- 开关在两处：订阅/租赁页 Cols 选择器旁边，以及收支总览「标签分组」旁边。车贷卡片上的按钮切换的也是这个全局开关。
- 周期编辑时会保留原记录的其他字段（如里程）。
- 账本**支出**行（`ledger[date].expenses[]`）可带可选字段 `until`（覆盖期结束日，不含当天），表示提前付款、覆盖未来一段时间的支出。按实付日时整笔记在发生日；按天摊销时由 `getLedgerRowsForDate` 平摊到 `[发生日, until)` 的每一天。`getDayTotals` 和 `aggregateCategories` 都通过它取数；日历的「有记录」标记和编辑弹窗仍按原始行显示，弹窗保存时保留 `until`。
- 详情热力图的结束日不含当天，与其他统计一致，否则相邻两期在交界日会重复计算。

### 月份口径：自然月 / 补助周期（2026-10-19）

- 用户的补助每月 24 日发放。`monthMode` 存在 localStorage 的 `monthMode` 中：`calendar` 是 1 日到月底；`payday` 是 24 日到下月 23 日，标签按开始月份，如「9月周期」= 9/24–10/23。
- `getMonthBounds(date, offset)` 是唯一的月份区间来源，被这些地方使用：收支总览的「本月」和本月按周、年度按月柱状图、订阅/租赁页的本月/上月、详情页的本月金额、车贷每期记录。补助周期模式下，年度柱状图的 12 段按开始月份归入当年。
- 开关「月份：自然月 ⇄ 补助周期(24日)」紧挨在「口径」按钮后面。
- 月度收支概览（「本月」卡片、本月按周、分类汇总）会把当月整期车贷都算进去：今天之后还没计入的部分由 `getUpcomingLoanCost` 计算，加到最后一周，显示为「车贷（本月待还）」，区间文字里标注「含车贷待还 ¥x」。这是用户的要求，为了更好地看本月余额。其他统计（日、周、年、热力图）仍然只算到今天。
- **摊销只针对支出**（用户的定义：摊销是为了把之前已经付过款、覆盖未来一段时间的支出算进当月，避免忘记它们）。**收入（含补助）永远按到账日整笔计入**，不摊销，也不挪动日期；收入行上即使有 `until` 也会被忽略。要看「补助和它覆盖期内的开销」放在一起的余额，用「补助周期」月份口径。
- **补助提前 / 推迟到账计入所属那一期**（用户 2026-10-31 改了原规则）：名称带 `#补助` 且写了「N月」的收入，如果到账日不在 N 月那一期（自然月或补助周期，按当前口径）里，就记到那一期的第一天，悬停备注写「MM/DD 提前到账」。例：「10月国家助学金」10/23 到账，补助周期口径下算进 10 月周期（10/24–11/23）。到账日本来就在那一期里时不挪；其他收入仍按到账日整笔计入、不摊销。实现：`incomeCountDate` / `shiftedIncomesByDate`，在 `getLedgerRowsForDate` 里统一处理。
- 收支总览「本年热力图」（结余/超支、年支出、年收入）用**分位数 5 档色阶**（`buildQuantileScale`）：有数值的日子按金额排序后等分成 5 组，每档覆盖差不多同样多的天数。结余和超支分别分档。每张图下方有图例，标出每种颜色对应的金额区间。原因：线性色阶会被补助、车贷这类极端值压扁，11 元和 200 元看不出区别；人眼对单一色相大约能分辨 5–7 档明度。数据很少时档数会自动减少；只有一个值时用中深色，避免看不见。按天摊销时，着色数值会扣掉当天的摊销部分（`getDayTotals(d).auto.total`），只看实际流水，否则车贷等每天差不多一样的摊销会把所有日子压成同一档；悬停明细仍显示完整金额。
- 订阅和租赁卡片悬停时显示当前周期的备注（没有进行中的周期时取最近一期），由 `currentRecordNote` 实现。备注里不含 # 的只作为提示，不参与统计。

### 订阅付款账户与币种（2026-10-19）

- `type: 'sub'` 新增三个字段：`payer`（`personal` | `company`）、`currency`（`CNY` | `USD`）、`account`（登录账号，只填邮箱或平台账号，不填凭据）。
- 只有「个人 · 人民币」订阅计入收支总览和订阅页顶部的人民币合计。其余（个人美元、公司美元、公司人民币）在订阅页按组单独合计，不做汇率换算；卡片按币种显示 ¥ 或 $。这是用户的决定。
- 真实的订阅账号只存在用户自己的 Supabase 文档里，不写进源码。

公开页面默认只包含“示例”项目。真实数据来源文件不进入 Git：

```text
C:\Users\szy\iCloudDrive\PhD\all_assets_2026-07-02_13_38_22.json
```

Device 的全量导入会替换 `items`、`ledger` 和 `mileage`，登录状态下随后自动保存到 `document_type = device`。卡片列数、财务列数与标签拆分开关属于界面偏好，可继续保留在 localStorage；真实资产和账本不再写入 localStorage。

### 账本行的 note：分类名称 + 银行原文（2026-10-19）

每日账目行的名称是**分类**（吃饭 / 肯德基 / 星巴克 / 沃尔玛 / 购物 / 汽车充电 / 洗车 / 停车费 / 高速费 / 飞机票 / 高铁票 / 医药书 / 转账 / 先用后付还款 / 其他），银行原文放在 `note` 里。这是用户的要求：「支出内容要分类，原始信息是 note」；另外要求把美团月付、抖音月付等**几笔还款合并成一条**，让「先用后付还款」的总额一眼看得见。

- 数据：`ledgerData[日期].expenses[] = { name, amount, note?, until?, paid? }`，`note` 可选。
- 展示：当天收支弹窗里每行有一个虚线框的备注输入框；分类卡片的 `title`、本月/本周横条的 `data-fin-tip` 都会把该分类下的 note 用 ` · ` 串起来。
- 聚合：`aggregateCategories` 里的 `expenseNoteMap` / `incomeNoteMap` 按分类名收集 note，再由 `attachNotes` 挂到 `expenseList` / `incomeList` 的 `notes` 数组上。
- 摊销：`getLedgerRowsForDate` 在按天摊销拆行时会把 `note` 一并带上。
- 生成与写入的脚本在私有的「支出」项目：`scripts/device_merge.py` / `scripts/device_merge.js`。

### 热力图：没数据 / 有数据但为 0 / 小额（2026-10-19）

用户反馈「小额支出看起来和有数据/没数据分不开」。现在三种状态各有明确的视觉：

- **没记录** = `EMPTY_CELL_CLASS`：白底 + 1px 内描边浅灰（一个看得见的「空格」），不是浅灰实心块。
- **有记录、当天数值为 0** = `ZERO_DATA_CELL_CLASS`（`bg-gray-300` 实心灰）。
- **有数值** = 5 档分位色阶；最浅一档也加深到 `bg-red-200` / `bg-emerald-200`，和上面两种区分得开。结余/超支用 `RED5` / `GREEN5`，开支与收入图各一套。

判定顺序在 `buildHeatmap` 里：先按 `colorLevels` 取色阶，取不到且 `detailMap[日期]` 存在就落成实心灰，否则是空格子。

### 本月收支概览的条内标签（2026-10-19）

用户要求：宽得下的段直接写出名字，不要什么都靠悬停。

- `fillSegmentLabel(seg, text, color)`：先量 `seg.clientWidth - 10` 能放多宽，再用离屏探针 `measureBarLabel()` 量出文字在 10px/500 下的实际宽度，**放得下才**插入标签，放不下就只留 `data-fin-tip` 悬停提示。
- 段本身改成 `flex items-center justify-center overflow-hidden`，标签 `pointer-events-none`，不影响悬停。
- 文字颜色由 `textColorOn(hex)` 按亮度决定（深底白字、浅底深字），避免落在浅色段上看不清。
- 同一套色板与 `carColorForName` 的固定色保持一致。

### 金额为 0 的分类不占位置（2026-10-19）

用户截图反馈：收支总览的分类卡片里堆了一屏 `¥0.00 / 0%`（年费订阅在没摊销到的周期、已过期订阅、公司美元订阅等），要求隐藏。

- 过滤放在 `expenseStackToArray()` 这个出口：`Math.abs(amount) > 0.004` 才保留，**负数（退款/冲抵）不会误删**。
- 一处改动同时覆盖分类卡片、本月横条、本周按周 / 本年按月的堆叠条和 `aggregateCategoriesFromStack`，口径保持一致。
- 金额合计用的是原始 map，不受过滤影响。
- 百分比用 `formatPct()`：非零但不足 1% 显示「<1%」，否则 `¥0.99 / 0%` 还会被当成零项。

### 订阅合并成一条「订阅」+ 点开看明细（2026-10-19）

用户要求：PassNAT / iCloud 2T / 爱发电 · Caritas 等订阅在收支总览里**合并成一条「订阅」**，点开能看到每一条。

- 常量 `SUBSCRIPTION_GROUP_NAME = '订阅'`。三处聚合都要合并，否则口径不一致：
  1. `getDayTotals`（每天的分段，供给周/月堆叠条）；
  2. `aggregateCategories` 的 `includeAuto` 分支；
  3. `aggregateCategories` 的 `opts.useSubRentalMonthTotals` 分支（**收支总览的卡片走的是这条**）。
- 合并时把每个订阅的金额累加进 `subDetailMap[订阅名]`；`tagSplitMode` 打开时带 `#tag` 的订阅仍然单独进标签汇总，不并入。
- 返回前把明细挂到「订阅」这一项上：`expenseList[i].details = [{name, amount}]`（按金额降序）。
- 卡片渲染时把 `card.details` 存进 `financeDetailCache[`${kind}|${name}`]`；`openFinanceDetail()` 先查这个缓存，有明细就走 `openBreakdownList()`（一个动态创建、不占静态 HTML 的弹窗），否则维持原来的走势图。
- 明细弹窗列出每一项的名称、占比（用 `formatPct`）和金额，底部给合计。

### Device 只读 MCP（2026-10-31）

`mcp/device/` 是一个 stdio MCP 服务器（Node，`@modelcontextprotocol/sdk` + `@supabase/supabase-js`），把 device 数据开放给 Claude Code。用法见 `mcp/device/README.md`。

- **只读**。工具：`device_status`、`list_items`、`get_item`、`rentals`、`car_loan`、`ledger`、`spending_summary`、`checkins`。写入仍然按私有「支出」项目的流程在网页里做（先备份、只追加）。
- 数据来源：云端优先（读 `user_documents` 中 `document_type = device` 的文档），失败时退回 `DEVICE_MCP_FILE` / `DEVICE_MCP_BACKUP_DIR` 指向的「Export All」备份，`device_status` 会说明来源。
- Supabase URL 和 publishable key 从仓库根目录的 `cloud-config.js` 读取，不另存一份。
- 登录：`npm run login` 用 PKCE 走 GitHub OAuth，回调 `http://localhost:53682/callback`，需要在 Supabase Redirect URLs 里加这个地址。会话存在 `~/.config/szy-device-mcp/auth.json`（0600），不在仓库里。
- 口径与网页一致：记录使用期 `[start, end)`；`spending_summary` 把订阅 / 租赁 / 车贷按天摊销，只计「个人 · 人民币」订阅，收入按到账日计入；不包含网页把本月车贷待还整期计入的特殊处理。
- `rentals` 会跳过起止日期和金额完全相同的重复条目，并在结果里列出。
- `node_modules/` 已在 `mcp/device/.gitignore` 中。冒烟测试 `npm test` 只打印成功与否和结果长度，不输出真实数据。

### 租车 & 用车日记（2026-10-31）

用户要求：一个界面集中补写 / 修改过去租车的备注（有些写错或太简略，比如只写了城市名），并补上自己的车每天的用车日记。

- 新标签页「日记」（`switchTab('diary')`）。打开时收起左侧栏（`#device-aside`）、统计卡（`#main-card`）和卡片区（`#cards-container`，它带 `grid` 类，`hidden` 压不住，所以用 `style.display`），只显示 `#diary-panel`。`render()` 在日记页直接返回，避免打字时被整页重绘打断。
- 租车条目：所有 `isCarRental` 项目的每条记录，直接编辑 `note` 和 `mileage`。备注里以 # 开头的词仍按标签参与统计。
- 用车条目：存在打卡项目「开车」（km 型）当天的记录里，`value` = 当天公里数，`note` = 日记（`packCheckinRecord`）。这样原有的开车热力图、里程统计和「开车 / 租车」使用分布都能用上。没有这个项目时，第一次写会自动新建。公里数默认取 TeslaMate 摘要，可以手动改。
- `carLog`：payload 新增的顶层字段 `{generatedAt, source, days: {日期: {km, min, n, route[], charge?}}}`，由本机脚本从 TeslaMate 生成后用 `mcp/device` 的 `npm run push-carlog` 写入，页面只读。`getDevicePayload` / `applyDevicePayload` / Export All 都带上它；Import All 时文件里没有 `carLog` 就保留当前的，以免旧备份把它清空。**旧版本页面保存时会丢掉 `carLog`**，所以要先部署新页面再推送。
- 列表按月倒序，筛选：全部 / 租车 / 用车 / 待补写（去掉 #标签 后不到 10 个字）；可搜索地点、人、日期；「补写这一天」可以给没有 TeslaMate 记录的日子（如提车后第一趟）加日记。输入后 600 ms 自动保存（`scheduleDeviceSave`）。
- MCP 新增只读工具 `car_diary`。
- 左侧日历缩略图（`diaryCalendarHtml`）：按月显示，橙底=租车、紫底=开车、两者都有为渐变；底部小点绿=已写、黄=待补写。点日期由 `focusDiaryDate` 定位到那天（租车覆盖这天就定位那一单，否则定位/新建当天的用车日记），没记录的日子点一下就能补写。
- 车相关热力图（「开车」打卡、租车、车贷、开车/租车合并图）双击弹出小菜单 `openDayActions`：「编辑这天的日记」加上原来的编辑。车贷不再弹「请点 ✏️」的提示，而是 `editLoanFromDetail` 关掉详情、在左侧表单打开贷款参数；对比模式下双击对方的格子，编辑的是对方（车贷 / 那一单租车 / 当天的用车日记）。

- 租车记录新增可选字段 `model`（车型，用户 2026-10-31 要求：「先租了几次特斯拉」从备注里猜不准）。`normalizeItem` 保留非空的 `model`；日记页每单租车有「车型」输入框（`list="car-model-list"`，候选是常见车型加已填过的车型），没填时按备注猜一个车型显示成提示和「填入」按钮，**不会自动写入**；筛选多了「缺车型」。MCP 的 `rentals` / `car_diary` 输出带上 `model`；`mcp/device` 新增只读命令 `npm run -s dump`，本机分析脚本用它读云端最新数据。

- 日记页布局与其他标签页统一（用户 2026-10-31 要求）：左栏保留，换成 `#diary-side-panel` 日记日历（样式同记账日历，42 格、← → 翻月），单击跳到那天、双击 `openDiaryDialog` 直接弹窗编辑；左栏跟着列表滚动切换月份。右边是和统计概览同款的白色卡片（租车单数、自己的车天数、待补写、缺车型 + 筛选 + 搜索），下面每条日记是独立卡片（日期块 + 类型标签 + 车型/里程小输入框 + 无边框正文），「已保存 ✓」1.5 秒后淡出。
- 车相关热力图双击不再弹小菜单，而是直接 `openDiaryDialog(date, { label, run })`：弹窗里编辑当天的日记（租车覆盖这天就是那一单），原来的编辑（这一单的周期和金额 / 车贷参数 / 当天打卡）放在弹窗底部。弹窗关掉后日记页和详情热力图会重绘。

- 日记页统计卡片下面复制了一张年度热力图（`diaryHeatmapHtml`，详情页里的那张保留）：和租车详情「里程 · 对比：用车」同样的配色（橙=租车日均里程、紫=自己开车里程、同一天两者都有左右各半、有记录没里程是深灰），角上黄点=日记待补写，可翻年。用户写日记主要靠看这张图回忆是哪天：**双击直接弹窗写日记，单击只在下方显示概况**。左栏日历的单击跳转也改成延迟 260 ms 执行，期间出现双击就只开弹窗，避免单击重绘把双击打断。

- 详情页「本年 / 总使用时间分布」标题后面带上本年里程 / 总里程（`usageKmInRange`），只对租车和「开车」打卡生效；租车一单跨年时按天数摊分，和「租车里程统计」的 YEAR TOTAL KM / TOTAL KM 一致。

- 日记页热力图下面还复制了「总使用时间分布」（`diaryUsageHtml`）：从第一条记录到今天，租车 / 自己的车各一行共用时间轴，标题带天数比例和总里程。

### 本月卡片：建行余额（2026-10-31）

- payload 新增顶层字段 `bankBalance: { account, date, amount }`（建行 0929 卡在某天的实际余额），由私有「支出」项目同步流水时写入，和 `carLog` 一样在 `getDevicePayload` / `applyDevicePayload` / Export All / Import All 里携带。**旧版本页面保存时会丢掉它**，部署后再写。
- 「本月」卡片下面 `renderMonthBankLine`：余额日期落在所选那一期时显示「建行 0929余额 ¥X（截至 MM/DD）= 本期结余 + ¥Y（上期结转）」。用户要求页面能对上银行：本期结余 + 上一期剩下的钱 = 卡里余额。只有「补助周期 + 按实付日」下差额才基本等于上期结转，其他口径会注明「以及口径差异」。

### 热力图：里程对比用车、缺数据显示深灰（2026-10-31）

- 租车详情切到「里程」时，对比按钮变成「对比：用车」，把打卡「开车」每天的公里数用 indigo 叠加，共用色阶，摘要显示双方公里数合计。金额指标仍是车贷 ⇄ 租车。
- 用户要求：缺失数据不能不显示颜色。`buildRecordDayMap` 额外返回 `cover`（有记录覆盖的日子，不管这条记录有没有当前指标的数据），`renderHeatmap` 里有记录但没数据的日子画 `ZERO_DATA_CELL_CLASS`（深一点的灰），完全没记录才是 `bg-gray-100`；悬停提示写「有记录，没有里程数据」。打卡项目里值为 0 的日子同理。没里程的租车记录现在也会带出备注。

## 6. Tax 页面模型

`tax.html` 使用年度账本结构：

```text
book
├── activeYear
├── years
│   └── YYYY
│       ├── incomes[]
│       └── deductions
└── migrations
```

每笔收入包含：

- 状态：已发生 `confirmed` / 预计 `projected`。
- 期间、来源、所得类型、备注。
- 申报收入 `gross`。
- 预缴税额 `prepaid`。
- 实际到手 `received`：默认按 `gross - prepaid`，也可手动校准。

所得类型：工资薪金、劳务报酬、稿酬、特许权使用费。

年度链路：

```text
申报收入
→ 按所得类型折算综合所得收入额
→ 减基本/专项/专项附加/其他扣除和捐赠
→ 全年应纳税所得额
→ 年度最终税额
→ 减预缴税额
→ 预计退税或补税
```

页面还展示：

- 全年实际到手合计，不含退税。
- 实际到手加退税后的汇算后总额。
- 年度最终税额按每笔年度收入额占比分摊后的“分摊应缴”。
- `分摊差额 = 实际预缴 − 分摊应缴`：红色表示多缴，绿色表示少缴。该值只用于分析，不是法定月度税额。
- 可拖动并记忆表格列宽。
- 年度扣除项目默认折叠。

Tax 数据 key：`szy_tax_refund_planner_v2`。列宽仅保存在本机 `szy_tax_column_widths_v1`，不属于财务数据。

## 7. 云同步架构

### 登录与路由

1. 页面加载 Supabase JS、`cloud-config.js` 和 `cloud-sync.js`。
2. 未登录时应用脱敏模板。
3. 点击“GitHub 登录”后，经 GitHub OAuth 返回 Supabase callback。
4. Supabase 恢复会话后按当前用户 ID 查询数据。
5. Money、Tax、Device 与 PhD 分别使用 `document_type = money`、`tax`、`device`、`phd-cashflow`。

### 数据表

`public.user_documents` 的主键为 `(user_id, document_type)`：

```text
user_id       auth.users.id
document_type money | tax | device
payload       jsonb
updated_at    timestamptz
```

RLS 强制所有 select/insert/update/delete 都满足 `auth.uid() = user_id`。匿名角色没有表权限。

### 保存行为

- 用户修改数据后调用 `scheduleSave`，650ms 防抖后 upsert。
- 手动同步调用 `saveNow`。
- 未登录时不会保存财务数据，只显示模板。
- 每个 GitHub 用户拥有独立行；其他账号不会看到所有者数据。

### 加密边界

- 网络传输使用 HTTPS。
- Supabase 提供数据库静态加密与平台备份。
- 当前不是客户端端到端加密：Supabase 项目管理员仍具备数据库管理能力。
- 如果以后要求“平台管理员也看不到明文”，需要增加用户侧密钥和客户端加密，不能只依赖 RLS。

## 8. 数据事故与恢复状态

### 发生了什么

2026-08-04 为避免真实财务数据继续存在于公开 Git 历史，执行了安全历史重置：

- `4b85da0`：新的安全根提交，公开默认数据改为模板。
- `0569bea`：写入 Supabase 公开配置并启用线上云同步。

历史重置后，原来写在旧版 Tax 默认值中的个人账本不再出现在远端可达历史中，但本机 Git 对象仍可恢复。旧数据在本机旧提交 `cb50d4b` 的 `tax.html` 中被找回。

首次云端初始化的迁移规则（`cloud-sync.js`）：

- 远端没有行：使用所有者本机旧 localStorage（若存在），写入后删除旧 key。
- 远端有真实数据：直接使用远端，不弹窗、不删除本机旧数据。
- 远端只有模板、本机有非模板旧数据、当前是所有者：弹出确认，选择“导入本机数据”或“保留云端模板”，不会静默覆盖；只有导入成功后才删除旧 key。

Money 的 `legacyStorageKey` 是新的脱敏 key，而不是旧版真实数据使用的 key，因此不能假定旧 Money localStorage 会自动迁移。

PhD 页面不再把现金流写入 localStorage：`persist()` 只在已登录时调用 `scheduleSave`；localStorage 仅保留列宽偏好与旧 key 供一次性迁移。

### 当前恢复状态

- 旧 Tax 账本已从本机 Git 对象提取为一次性恢复 JSON。
- 恢复文件只在本机临时目录，未提交到公开仓库：
  `C:\Users\szy\AppData\Local\Temp\szy-tax-recovery-2026-2027.json`
- 截至本文件更新时间，该恢复文件尚未确认导入 Supabase 用户行。
- 恢复必须在所有者 GitHub 会话登录后，通过 Tax 页“导入”完成并确认右下角显示“已同步”。

不要把恢复 JSON 加入 Git。完成恢复后应先导出一份用户自行保管的备份，再删除临时文件。

## 9. 下次继续时的优先事项

1. 完成 Tax 恢复：用 `AWSzyAI` 登录 Tax 页面，导入临时恢复 JSON，检查 2026/2027 年份和汇总结果，等待云端同步。
2. 立刻从 Tax 页“导出 JSON”保存新的私有备份。
3. 检查 Money 是否仍能在原浏览器找到旧数据；不要在未备份前反复刷新或清理浏览器数据。
4. ~~改进首次迁移策略~~：已在 `cloud-sync.js` 实现显式确认迁移；后续如需更细粒度选择，再考虑三选项对话框。
5. 为 Money 与 Tax 增加可见的“最近云端保存时间”和手动导出提醒。
6. 在 Supabase 执行更新后的 `supabase-setup.sql`，启用 `document_type = device`，再用所有者账号导入 Device 私有 JSON。

### 后续全托管架构迁移（未实施）

目标：后续个人工具和小型出海产品不自购云服务器，不自行维护操作系统、运行环境、Nginx、数据库端口、磁盘和邮件服务器；优先采用按量、免运维、可在免费额度内运行的托管服务。

目标架构：

1. 静态前端部署到 Cloudflare Pages，连接 GitHub；`main` 自动部署，Pull Request 使用预览环境，静态资源由全球 CDN 分发。
2. 后端接口部署到 Cloudflare Workers；私钥只使用 Worker Secrets/Bindings，不进入前端、仓库或构建日志。
3. 结构化业务数据使用 Cloudflare D1；通过版本化 migration 管理 schema，不开放数据库公网端口。
4. 用户上传的文件和图片使用 Cloudflare R2；由 Worker 鉴权并签发受限上传/下载请求，禁止公开暴露私有对象。
5. 验证码和通知邮件由 Worker 调用 Resend；API Key 只保存在 Secret 中，并实现发件域名验证、频率限制、防滥用和退信处理。
6. 登录从当前 Supabase 浏览器端流程迁移前，先在 Worker 实现服务端 GitHub OAuth、HttpOnly/Secure/SameSite 会话和逐用户授权；不得退回前端作者判定。

实施 TODO：

1. 盘点 GitHub Pages、Supabase Auth/Postgres/RLS、静态路径和现有数据，确认 Pages/Workers/D1/R2/Resend 的对应边界。
2. 核对上线时各平台的免费额度、计费项、地区可用性和超额保护；免费层是成本目标，不承诺永久零账单。
3. 建立 Cloudflare 预览环境、生产环境、Wrangler 配置、D1 migrations、R2 bucket 和 Secrets 清单；生产密钥不得提交。
4. 先迁移无状态 API 与静态站，在预览域名完成桌面/移动端、缓存、404、OAuth 回调和安全头验证。
5. 导出并加密备份 Supabase 数据，编写可校验、可重复执行的 D1 迁移；按行数、用户数、文档类型和哈希核对，不迁移公开仓库禁止保存的私密备份。
6. 迁移上传文件到 R2并验证权限、内容类型、大小限制和删除流程；接入 Resend 后验证 SPF、DKIM、DMARC、限流和失败重试。
7. 完成匿名隔离、跨账号隔离、会话失效、CSRF、XSS、上传滥用和邮件滥用检查，再切换正式域名。
8. 保留可回滚窗口；线上读写和备份恢复验证通过后，再删除 GitHub Pages/Supabase 的旧部署、旧回调、旧密钥和兼容代码，保持单一路径。

## 10. 安全操作规则

- 公开仓库中只能存在脱敏模板。
- 不提交 Money/Tax/Device JSON 备份、截图中的真实金额、access token、refresh token、GitHub Client Secret 或 Supabase `service_role` key。
- `cloud-config.js` 只允许 Project URL 和 Publishable key。
- 修改 `supabase-setup.sql` 后必须重新验证匿名读取被拒绝、不同账号互相不可见。
- 在删除 localStorage 前，必须确认云端写入成功并能在刷新后重新读取。
- `blog/` 不得恢复浏览器端 OAuth 或前端作者权限；作者判定必须来自服务端会话。
- 博客内容渲染必须走 `blog/security.js`；禁止 `sanitize: false`、未转义的 `innerHTML`，以及 `polyfill.io` 等已被接管或不可信的第三方脚本。
- 历史重写只用于清除已公开的敏感信息；执行前要保留本地恢复点。
- 2026-10-19 重写过一次 `main` 历史：`PhD.html` 的车贷占位文字和 `PROJECT_MEMORY.md` 里各有一处真实月供金额，用 `git-filter-repo --replace-text --refs main` 替换为占位符，然后 `--force-with-lease` 推送。重写前的完整备份在本机 `~/Downloads/AWSzyAI.github.io-pre-rewrite-2026-10-19.bundle`（旧 `main` 为 `82a7278`），需要时可用 `git clone <bundle>` 恢复。旧提交在 GitHub 上按 SHA 仍可能访问，要彻底清除需联系 GitHub Support。
- 写文档和提交信息时同样不能出现真实金额，用「整期月供」「补助」这类描述代替。

## 11. 开发与验证流程

### 本地检查

```powershell
git diff --check
node --check cloud-config.js
node --check cloud-sync.js
python -m http.server 4173
```

浏览器检查：

- 主页桌面与移动布局无横向溢出。
- 所有导航和项目链接有效。
- Money/Tax/Device 未登录时只显示模板。
- 登录后状态显示 GitHub 用户名与“已同步”。
- 修改数据、等待自动保存、刷新后数据仍存在。
- 用第二个账号登录时只能看到该账号自己的模板或数据。

### 部署检查

```powershell
git push origin main
gh run list --limit 5 --json status,conclusion,headSha,url
```

GitHub Pages 成功后，用带查询参数的地址绕过浏览器缓存：

```text
https://awszyai.github.io/?deploy=<commit>
```

## 12. 关键提交

| 提交 | 含义 |
| --- | --- |
| `423a534` | 主页改为浅色、墨绿色、目录式简约设计 |
| `0569bea` | 配置 Supabase 云同步 |
| `4b85da0` | 安全重置公开历史，移除真实财务默认数据 |
| `cb50d4b` | 本机仍可访问的旧 Tax 实现与恢复来源，不应重新推到公开远端 |

## 13. 下次会话建议开场

可以直接告诉维护者：

> 请先阅读仓库根目录的 `PROJECT_MEMORY.md` 和 `CLOUD_SETUP.md`。先检查 Tax 恢复是否完成，再做其他财务页面改动。不要把本机恢复 JSON 或真实金额提交到 Git。

## 14. 2026-09-11 公开身份与合作主页更新

- 当前公开身份：时子延 / Ziyan Shi；Blux 全栈工程师；西湖大学与深圳医学科学院（SMART）联合培养博士生，神经科学方向。SMART 是深圳医学科学院。
- 内容顺序：合作方向 → 工程实践 → 研究与论文 → 关于我 → 工具与历史笔记 → 联系方式。
- 工程经历为小鼠视觉流程、EEG / SSVEP 机械臂原型；神经动力学、学习记忆与意识体验属于当前训练或研究兴趣，不能写成已经取得的成果。不要把已停止的旧项目列为当前主线。
- 主联系方式统一为 `shiziyan@westlake.edu.cn`，包括历史 HTML、RSS、旧博客演示身份与简历图片。只更新本网站，不修改公司主页或私人 Obsidian 源文件。
- `resume.html` 为简历的当前入口。旧的中英文 Obsidian 简历保留历史正文，增加当前版本提示、canonical 与 noindex。五个旧简历 PNG 路径使用新版网页快照，避免继续展示过期邮箱。
- 搜索入口新增中文姓名与英文姓名的标题、描述、Open Graph、Person/ProfilePage 结构化信息，以及根目录 `robots.txt` / `sitemap.xml`。
- 公开核对来源：Blux 官网、SMART 联培博士官方说明、SciOpen 论文页（DOI 10.1016/j.bidere.2025.100044）、Wiley 论文页（DOI 10.1002/cpe.8128）。第一篇为 2025 在线发表、2026 卷期；共同第一作者信息已核对。
- 内容综合了截至 2026-09-09 的 Obsidian Profile / Statement、轮转与研究规划，并回查原始项目记录。私人规划原文、未公开课题细节、身份号码、财务和内部聊天没有写入公开内容。
- 新版简历 PNG 通过浏览器渲染 `resume.html` 生成，导出时需检查整页包含页尾新邮箱，不能截断。

### 同日内容反馈

- 用户要求专业、直接的公开表达，避免“正在做的事情，不需要包装成口号”等带有提示词痕迹的文案。
- Now 提升为首页主要区块：Blux startup；SMART & Westlake PhD Rotation（全英文课程、全脑神经动力学、睡眠与意识）；睡眠—意识状态动态端到端模型；神经科学学习与综述；连接组与转录组约束的全脑模拟假设检验模型；耦合振荡子与旋转波探索。模型方向按照探索/构想呈现，不写成已完成成果。
- 论文统一标题为“已发表论文”，每篇仅一段引用，自己的名字加粗；补齐 2023 年 BESC 论文。不使用逐篇介绍、贡献标签或年份侧栏。

- 用户要求隐藏具体轮转课题组名称：公开首页与简历只写博士课程和科研轮转，图片快照同步更新。

- 2026-09-11 用户要求恢复品牌资源与原字体：导航 logo 和 favicon 均引用根目录 `szy.ico`；字体恢复原主页的 Georgia / Times New Roman / LXGWWenKai 标题与原正文字体栈。保留新版内容、布局和紧凑顶部间距。

### 2026-09-13 产品官网方向

用户将「时子延」作为个人品牌运营，要求产品官网而非博客格子布局。首页以整屏脑网络动画为主视觉，中文品牌突出、英文为小注释；后续顺序为使命、产品、战略方向、技术架构、公开研究和经历。产品逐个大幅展开，保留 Blux 参与关系与原型状态；使命是建模、编码与检验心智，探索意识与记忆。技术架构用采集 → 建模 → 执行的连续工作流表达。官方 logo 仍各一次，在身份文字右侧横排。纸色、墨绿色与原字体延续。意识图用双色双曲线与状态区间同步，注意游移较明显起伏、专注收敛、脑雾的觉醒与注意分离；不再区分日常与意识障碍视图。前端不出现装饰性的 AI 项目提示。

- 后续反馈确认：留白源于固定 max-width 和画布缩放，不是字体。首屏最终为贯穿浏览器宽高的墨绿色动态场景，左侧使命、右侧放大的脑网络与全屏流动纤维；正文取消 1200px 上限，采用随视口变化的边距。首屏顶部导航同色，滚动后恢复纸色。保留原字体；手机使用上下构图。

- 小鼠视觉升级为 2.5D：斜俯视场地、具有高度的身体/头部/耳朵网格、固定光照、前后遮挡、贴地阴影及脚爪抬落。头部和柔性尾巴仍跟随原行为模型，神经事件与钙成像继续使用同一时钟；手机降低网格精度。

- 用户否定手绘解剖图，要求科技感与可信人脑外形。现改用 Brainder / Anderson Winkler 的 MRI 重建表面，原生 WebGL 绘制皮质沟回、立体线网、动态传播和轻微视角变化；默认「神经网络」，「脑区结构」显示透明皮质与海马、杏仁核等深部结构。下丘脑仅标注区域，不冒称精确分割。几何遵循 CC BY-SA 3.0，页尾链接独立来源页；动画非测量连接组。静态降级图也由同一网格投影生成。
- 光学成像根据用户提供的参考图改为「双侧小鼠脑轮廓＋圆形颅窗」，荧光、组织细纹及血管限定在脑形内，保留中线、颅窗边圈与行为同步时间轴。手机与桌面均已核对。

- 用户要求行为场景成为主体：扩大场地至主要画幅，光学颅窗、神经事件及同步曲线缩为周围悬浮仪器；手机也保留整宽场地。加入共享坐标的立柱、方块和矮平台，小鼠按物体目标探索、避障并停下嗅探。8 项模型检查通过，包括多随机种子下的障碍物间距、边界、无跳位、主动嗅探及神经同步。

- 个人介绍删去「曾参与藻类目标检测」，保留已发表论文记录。加入「一生一芯」项目学习、jyy 操作系统课程、大模型、知识图谱和基于 Obsidian 的知识管理学习，不表述为已完成的项目或成果。

- 最新方向：三种视觉统一墨绿科技风。脑网络不再用视图按钮，采用 28 秒自动淡入淡出循环展示网络与脑区结构，支持暂停。意识状态加入 Apple Watch 与 EEG 采集动画、觉醒/注意双色历史与未来曲线、预测范围及较晚日程对照；咖啡、晚餐、入睡时间可调整，明确为样例日程/情景预测。桌面行为场地采用更开阔的视角填充宽屏，深色场地与发光轨迹连接悬浮光学窗及信号窗；手机保留原构图。

- 用户要求进一步提高行为场景质感：新增 `mouse-renderer.js` 原生 WebGL 渲染，改为平滑低伏的身体、尖吻、薄耳、眼睛高光、细脚爪与柔性尾巴；障碍物采用圆滑边缘、统一材质光照及深度遮挡，原 Canvas 网格仅作降级。光学颅窗、神经事件、同步时间轴显著放大并叠入场地，文字和曲线同步增大；行为模式隐藏导航下重复的姓名，仅保留「行为追踪」标题并上移画幅。行为模型与神经时钟不变，10 项模型检查通过。

- Apple Watch 外观改用苹果开发者站公开的 Series 11 产品边框图（来源与处理见 `assets/devices/README.md`），保留真实表壳、表冠和织物表带，设备正面静置。`watch-display.js` 在正式边框内绘制系统无衬线屏幕：当前状态、双色觉醒/注意趋势、未来两小时状态，跟随现有时间与日程模型更新；删除旧手绘手表、圆环和装饰波形。页尾新增设备素材来源。

### 2026-09-13 SEO 与正式发布

- 首页和简历保留可直接抓取的静态正文，补齐 WebSite / ProfilePage / Person 身份关联、robots meta、独立 canonical、分享元数据及 1200 × 630 品牌分享图。根 robots.txt 开放抓取，sitemap.xml 聚焦首页与当前简历；.nojekyll 明确静态发布。
- 新增 `scripts/check-seo.py` 做抓取与元数据检查，`scripts/submit-indexnow.py` 在确认 Pages 线上文件与本地一致后向 IndexNow 通知两页更新。公开 key 位于根目录 `indexnow-key.txt`，不涉及用户登录凭据。
- 用户已授权 git push 部署，并明确 Google / 百度站长账号验证稍后处理。不得将 IndexNow 接收回执表述为所有搜索引擎已经收录。验证与维护步骤见 `SEO.md`。

### 2026-10-14 Blux 身份更新

- 按用户明确要求，在个人主页、当前简历、电子名片与 AI 内容导航中的 Blux 身份加入准确英文 `Employee #0`；中英文简介与结构化数据同步。
- 保留现有工程职能描述，名片沿用「全栈工程师 + 架构师」，两种配色及 PNG 导出共用同一 SVG。`Employee #0` 是用户选用的身份表述，不代表官方 HR 工号或联合创始人头衔。
- 同步更新 `assets/current-cv.png` 简历快照。

### 2026-10-19 研究场景改为科研图版式

- 用户认为「意识状态」「脑—行为对齐」两个首屏场景不美观，要求体现专业性；用户选定「科研图版式」：保留现有模型与数据，界面改为期刊多面板图（a/b/c… 面板字母、坐标轴与单位、标准术语）。
- 意识状态：a 多模态采集（缩小的 Apple Watch + Fz/Cz/Pz 脑电、PPG、ACC 与 10–20 导联）、b 脑电时频图、c W/REM/N1/N2/N3 睡眠分期、d 觉醒/注意潜变量与 ±95% 区间；控件合并为一行。「脑雾」改称「低注意清醒」。
- 脑—行为对齐：a 俯视相机 + 8 关键点姿态估计、b 宽场钙成像（保留用户参考图形状的颅窗，标注 ROI 1–8）、c 行为分期、d 速度、e ΔF/F、f 神经事件；模型预热 9 s，避免时间轴只显示一小段。旧的 WebGL 斜视小鼠 `mouse-renderer.js` 已删除。
- 细节见 `assets/RESEARCH_VISUALS.md`；同日修复主页横向溢出、论文列表层级与导航高亮滞留。

## DK68 键位工作台

独立静态页 [dk68/](dk68/)，无云同步。Agent 入口 [dk68/llms.txt](dk68/llms.txt)。在仓库根运行 `node dk68/test.mjs`。禁止提交真实设备路径、配置、映射备份或原驱动。USB 读取请求经报告 5 发出，报告 6 回传，二者可能属于不同集合。按 DK68 RGB 键位矩阵核对，不能只认 VID/PID。协议参考 [K500 协议说明](https://github.com/IvelOt/k500-tui/blob/main/docs/PROTOCOL.md)，槽位以 DK68 实测为准，不套用其他机型的写帧。
单键经 WebHID 或 Node + PowerShell 7 直写 0112 版的普通键位。入口为 dk68/board.mjs，按实际键位表核对、保存逆向规则和摘要、写入并完整读回。CLI 用 node dk68/cli.mjs --apply "PgUp=Home,PgDn=End"，--read 核对，--undo 撤销。旧版配置文件路径仍可选。组合键导出 [Keymapper](https://github.com/houmain/keymapper) 设备限定规则，需 Windows Interception。页面和 CLI 均不安装驱动或直接写固件。测试区只模拟事件。发布后核对 /dk68/、/dk68/llms.txt 和两种 #map= 示例。
