# ybenzou · 个人作品与实验

[访问站点](https://ybenzou.github.io/personal-platform/) · [直接盲看](https://ybenzou.github.io/personal-platform/#blind) · [MathDesign 1.0.0](https://github.com/ybenzou/math-design/tree/v1.0.0)

**MD-001 研究 AI 如何把构思变成一幅画。** 在决定颜色和质感等细节之前，有没有建立可计算的坐标与曲线底图？有没有依据这份底图推导空间关系，再让同一组几何数据驱动画面？

如果尚未盲选，建议先从上面的盲看链接进入。以下内容公开两组身份。

## MD-001 的发现

两组收到同一句「请设计一只蝴蝶。」和相同的本地交付约定，各生成一次，没有挑图。两组都采用 Canvas、分段曲线、镜像和裁切。在这个任务里，**是否画出曲线无法单独区分有无 Skill。**

| 可核对的问题 | Control · 潮汐 | Experimental · 碧潮 |
| --- | --- | --- |
| 创作期最早存下什么 | 114.589 秒，HTML 已有轮廓、填色和裁切 | 48.492 秒，独立 SVG 草稿。207.007 秒才出现 HTML |
| 坐标系 | 1140 × 800，原点在 (570,382)，纵轴向下 | 1100 × 796，最终原点在 (550,350)，纵轴向上 |
| 程序怎样使用曲线 | 前后翅从初稿沿用到成品，参与绘制、裁切及描边 | 两翼的初稿和最终坐标有差异，成品路径直接参与绘制、裁切及描边 |
| 是否有局部几何推导 | 触角以二次曲线绘制。末端金色椭圆的位置和角度独立指定 | 触角的三次曲线同时给出末端位置和方向，末端装饰读取切线方向 |
| 细绘前是否完成了整幅底图及分析 | 没有足够记录 | 有先行草图和局部推导，缺少串起完整流程的证据 |

[对照原作](archive/md-001/control/original/index.html) · [实验组原始草稿](archive/md-001/experimental/original/sketch.svg) · [实验组原作](archive/md-001/experimental/original/index.html) · [可重算的观测值](projects/math-design/experiments/MD-001/geometry.json) · [五步审计](projects/math-design/experiments/MD-001/audit.json)

### 一个可以核算的细节

实验组右触角由四点 (6,56)、(27,119)、(85,224)、(150,236) 定义。三次贝塞尔曲线末端的导数等于最后两点之差的三倍，即 (195,36)。代码用 `atan2(12,65)` 旋转末端装饰。重新执行原作时，测量器在该装饰的实际画布变换矩阵中检出了相应方向。此结果支持一项具体的局部推导。该段代码在后续细绘时出现，不能用来证明初次渲染前已完成全图推导。

网站上的数学底图由封存后的源码提取。复测程序记录浏览器执行的 Path2D 绘图调用，按路径数据和左右变换匹配。记录中的次数是一次桌面重放的调用次数，不衡量质量。草稿保留原始出处，晚于交付生成的分析图不算作创作期记录。

### 1.0 的局限

实验组没有交付一份能直接串起「草稿 → 可执行底图 → 结构判断 → 绘制」的完整过程记录。草稿很早就带有颜色，部分控制点后来发生变化，未见绘制程序读取独立 SVG。现有证据只能部分支持该流程。缺少记录也无法证明某个思考步骤从未发生。详细证据和后续验证建议见 [审计说明](projects/math-design/experiments/MD-001/AUDIT.md)。

最初的协议还做了眼斑位移和复位测试。两组均通过。这只说明局部程序关系成立。仓库保留当时的预测、截图和测量，网站主要结论采用上面的过程审计。对数学底图的重点分析在原作封存后确定，属于探索性分析，未作为事前登记的主要终点。没有审美排名，也不能从一个样本推断普遍效果。

## 复现

使用 Node.js 20.19 以上版本和 npm。在仓库根目录或解压后的归档根目录运行。

```sh
npm ci
npx playwright install chromium
npm run verify:pair
npm run measure
```

`verify:pair` 复核原件、过程快照、协议、运行器、共同输入和 Skill 实际读取记录。`measure` 在离线 Chromium 中重算曲线及变换，核对封存报告，不会改写文件。原作可直接打开。`npm run check:secondary` 复测附属位移实验。原记录使用 Windows 和 Chromium 145.0.7632.6，不同平台的像素读数可能波动。

完整仓库或 SITE-001 压缩包还支持以下命令。

```sh
npx playwright install firefox webkit
npm run verify
npm test
npm start
```

本地入口为 http://127.0.0.1:4173/personal-platform/ 。`npm run build` 输出静态 dist 目录，包含原作、带哈希的证据、MD-001 和 SITE-001 复现包。用 HTTPS 或本地 HTTP 服务打开平台。盲选票据保存在当前浏览器，允许自行导出，未建立回传服务。

### 重新生成

[冻结协议](archive/md-001/protocol.json) 记录共同输入和技术环境。生成与复测分开，常规构建和测试均不调用模型。若要自行发起一次新的付费或计额度生成，需要可用的同型号 Codex CLI 登录、该模型权限、匹配的 app-server 协议、Playwright Chromium 与相同磁盘上可用的本机用户配置。先将 `MD_REPO` 指向包含公开提交的 math-design Git 仓库，默认位置是上级目录的 math-design/public。

```sh
npm run check
node lab/experiment.mjs pair replication-01
```

新结果写入独立的 .private 子目录，使用未占用的名称。检查隔离工具报告通过后再生成。若需逐字重放主站输入，复制 archive/site-001/inputs/ 的所有文件到以 inputs/ 为键前缀的 UTF-8 字典 .private/site-inputs.json，然后运行 `node lab/experiment.mjs host replication-site`。只有相同条件可以复建，模型输出和服务端快照不保证相同。生成运行器需要已登录的 CLI，会在本机临时配置目录建立该登录文件的临时硬链接，结束后清理。凭据不进入虚拟目录和公开归档。

每次会话使用独立工作根和临时配置，清空可发现的系统 Skill，关闭 shell、应用、插件、图像生成、搜索和记忆。文件操作仅作用于本组内存字典，浏览器预览由隔离上下文提供，网络请求只匹配虚拟资源。记录的是可见消息、工具输入输出、时间、文件版本和截图。没有访问模型内部思维或完整预训练数据。Token 总量包含重复上下文和缓存，不能直接换算为费用。

### 主站与扩展

主站是使用真实项目资料的 AI + MathDesign 实例，没有同条件的主站对照。第一版主站任务在研究问题修正时中止，只留下草稿，见 archive/interrupted。正式任务使用更新后的功能约定和数据，站点视觉由新的隔离会话决定。编排、数据接口、校验与部署由独立基础设施承担。两次建站尝试均未反馈至蝴蝶生成会话。

每个项目在 projects 下提供同名目录和 project.json。数据接口由 src/runtime.ts 定义。目录索引检查稳定 ID、项目资料和实验 ID；没有实验时可使用空数组。不同研究问题应提供自己的数据适配器与测量脚本。生产构建排除测试数据。GitHub Pages 由 main 的发布流程部署，旧仓库历史独立保留。

MathDesign 1.0.0 的原始说明在工具记录中按原文留存。附 [MathDesign License 与版权声明](lab/MathDesign-LICENSE.txt)。公开归档免费提供。未修改发布版 Skill。
