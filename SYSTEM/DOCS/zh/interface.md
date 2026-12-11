# 界面：工具栏与页面任务

两个从原库保留下来、值得了解的界面功能。

## 首页操作

桌面和手机都打开 [HUB/Homepage.md](../../../HUB/Homepage.md)。宽分栏并排显示任务和最近编辑，窄分栏按顺序堆叠。**Today**、**This Week**、**This Month** 使用已有 Journals 命令。常用入口直接写在 **Quick Links** 的 Markdown 列表里。换封面时改首页的 `banner` 链接，随库图片是 `SYSTEM/BANNER/banner-home.png`。分栏布局在 `.obsidian/snippets/homepage.css`。

在 **Tasks** 选 **Due Today**、**Overdue** 或 **No Date**。点任务标题会打开原笔记并定位到该行。旁边的状态按钮会改写该行，依次切换未开始、进行中、完成、取消，再回到未开始。进入完成时补上缺少的完成日期，离开完成时移除日期。如果原行已移动、文字或状态已改，或有无法区分的同文任务，面板会提示刷新。仍有同文歧义时，直接在原笔记操作。**Mail Box** 管理整篇笔记的 frontmatter 状态。

## Note Toolbar（笔记工具栏）

每篇笔记顶部都有一条小工具栏，具体显示哪条，取决于笔记在哪个文件夹——[Note Toolbar](https://github.com/chrisgurney/obsidian-note-toolbar) 插件把文件夹映射到不同工具栏。

- 在 `PARA/PROJECTS`、`PARA/AREAS` 里，工具栏带有新建对应子笔记的按钮（项目笔记、领域笔记、文档…）。
- 其它地方是一条通用工具栏：回 HUB、打开今天的日记、新建笔记、搜索、快速切换、切换页面任务、打开设置。

想改工具栏内容或文件夹映射，去 Note Toolbar 插件设置里调。

## 页面级任务

复选框任务是写在笔记**里面**的（`- [ ] #task …`）；**页面任务**不一样——整篇笔记本身就是那件待办。这正是 `HUB/Mail Box.md` 管的东西。

- **把一篇笔记标成任务**：点它工具栏上的 **Toggle Page Task**，会给这篇笔记的 frontmatter 加一个状态字段，于是笔记本身成了一条待办。
- **挨个处理**：打开 `HUB/Mail Box.md`，这是个收件箱式的列表，列出你那些待处理的笔记和页面任务（还有没处理的会议），能按名字、路径、日期筛。
- **处理掉一个**：在 Mail Box 里勾掉它的复选框，这篇笔记就被标记为完成、并写上 `closed` 时间；打开「Completions」开关能回看已完成的。

什么时候用页面任务：当**这篇笔记本身**就是要去做的事——一个要推进的项目、一篇要读的文章、一个要跟进的人——而不是笔记里的某一行清单项。

Mail Box 只收明确的页面任务状态、`file_state: unchecked_task` 或带日期且 `meeting_status` 为布尔值的会议。普通无状态笔记不再进入；SYSTEM/HUB/DAILY/INBOX、文献、永久笔记、归档项目和临时区也被排除。字段读写忽略大小写并保留原拼写。Completions 内可恢复任务：状态任务恢复先前状态，旧版仅有 closed 的页面任务恢复 file_state；筛选或任务数减少后分页保持有效。

搜索和快速切换按钮使用 Obsidian 原生命令，无需 Omnisearch 或 Quick Switcher++。Homepage 打开阅读模式；其它页面可用原生视图切换。页面任务保留 Iconic 图标，不依赖 Tasks 插件。详见[插件清单](plugins.md)。
