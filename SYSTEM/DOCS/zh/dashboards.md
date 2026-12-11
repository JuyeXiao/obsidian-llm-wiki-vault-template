# 仪表盘

`HUB/` 下的页面都是**实时的 [Datacore](https://github.com/blacksmithgu/datacore) 仪表盘**——按 `type` 和标签去查你的笔记，而不是手工维护的列表。它们复用 helper 模块 [`SYSTEM/SCRIPTS/datacore_helpers.md`](../../SCRIPTS/datacore_helpers.md)，组件、列、表格都定义在那儿。

## 都有哪些页

- **`HUB/Homepage.md`**：起点，放导航、统计和快捷入口。
- **`HUB/Map of Content.md`**：兼容旧链接的导航页，指向五类 MOC。
- **`HUB/MOC/`**：统一五类内容地图（Permanent、Literature、Projects、Areas、Sources）。
- **`HUB/PARA-Wiki Atlas.md`**：桥接视图，按簇把 wiki 页和映射到它的 PARA 页摆在一起。
- **`HUB/Mail Box.md`**：全库的页面级任务清单。

## 按主题连续读几篇文献

在[首页](../../../HUB/Homepage.md)点 **Literature**，选择 **Productivity**。搜索框匹配标题、摘要和关键词。来源筛选读取文献 `reference` 指向的 raw 目录，出现两类及以上时显示 **Web Clips**（剪藏）、**Book Highlights**（书摘）、**Podcasts**、**Videos** 或 **Other**。缺少可识别引用的文献保留在全部列表。只有随库示例时，页面会隐藏来源按钮。

点 **Title**、**Created** 或 **Modified** 排序。**List** 每页十篇，**By Month** 按创建月分组，每个月可单独翻页。打开 **Note-Taking Basics (example)**，点正文 **Source** 下的完整链接查看同名原文。在同一分栏使用 Obsidian 的后退按钮两次，目录会恢复搜索词、主题、来源、排序、视图和页码。更改筛选会回第一页。不同分栏分别保留进度，关闭分栏或重启后无需恢复。

领域、项目和联系人看板显示带本标签或子标签的任务。标准笔记的反链表共用 `SYSTEM/SCRIPTS/datacore_helpers.md`，按当前库的索引更新，保留原空提示和每页十行的设置。

## 笔记里也内嵌仪表盘

领域页和项目页各自带一个仪表盘（用的是同一套 helper）：领域页会列出它的子区域、笔记、关联项目、会议、相关 wiki 和任务；项目页列子笔记和没完成的任务。这些都靠笔记的 `type` 和标签驱动——所以**用模板新建很重要**。

## 大致原理

- 笔记带着 `type`（像 `area_family`、`project_note`、`wiki_concept`）和标签。
- 仪表盘对它们跑 `dc.useQuery(...)`，再用共用组件（`TabbedView`、可排序的 `Table`、chip）渲染出来。
- 空库就是空仪表盘。你用模板建的笔记越多，仪表盘自动填得越满。

> 想改：动 `datacore_helpers.md` 是全局改列和文案，动某个 `HUB/*.md` 只影响那一个视图。`type` 的值是笔记和仪表盘之间的约定——保持一致就行。

关联选择器按笔记目录查询候选，用 `useLinks(true)` 保存路径限定链接。反向连接优先匹配完整路径，短名和目录后缀须在全库唯一；别名、锚点和相对路径保留目标身份，歧义名称不猜测。月记的周摘要按周期元数据的区间相交筛选，包含跨月周。

Permanent MOC 另用 `SYSTEM/SCRIPTS/permanent_moc_helpers.md` 读取真实正文标记。它支持标题/摘要/关键词搜索、主题与待补观点筛选、列表/按主题视图、分页、空状态和有名称的原生控件。Unmarked 不是已确认，读取失败单独显示。详见[按需求指南](by-need.md)。
