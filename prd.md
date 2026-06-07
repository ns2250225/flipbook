# 产品定位

## 一句话介绍

上传视频 → 浏览器本地处理 → 自动生成手翻书 → 在线预览 → 导出打印 PDF

---

# 产品目标

### 核心原则

* 无需登录
* 无需注册
* 无需上传服务器
* 无需付费
* 本地运行

用户的视频永远不离开设备。

---

# 技术架构

```text
Browser

├── 视频解码
├── 帧提取
├── 图片处理
├── 手翻书生成
├── PDF生成
└── 本地导出
```

无后端。

---

# 技术栈

## 前端框架

```text
Next.js
TypeScript
```

或

```text
Vite
React
TypeScript
```

推荐：

```text
Vite + React + TS
```

启动更快。

---

## UI

```text
TailwindCSS
shadcn/ui
```

---

## 状态管理

```text
Zustand
```

---

## 文件处理

### 视频读取

```text
HTML5 Video
MediaSource
```

---

### 视频解码

方案1

```text
WebCodecs API
```

现代浏览器支持很好。

性能最佳。

---

方案2（兼容）

```text
ffmpeg.wasm
```

作为降级方案。

---

# 核心处理流程

```text
上传视频

↓

解析视频

↓

抽取帧

↓

生成页面

↓

动画预览

↓

生成PDF

↓

下载
```

全部浏览器完成。

---

# 模块设计

## 视频上传

支持：

```text
MP4
MOV
WEBM
AVI
MKV
```

方式：

```text
拖拽
点击上传
```

---

# 视频信息分析

读取：

```json
{
  "duration": "12.3s",
  "fps": 30,
  "width": 1920,
  "height": 1080
}
```

展示：

```text
视频长度
分辨率
预计页数
```

---

# 抽帧引擎

## 自动模式

系统推荐：

```text
24页
48页
60页
100页
```

根据时长计算。

---

## 自定义模式

用户指定：

```text
页数
```

例如：

```text
30
50
100
150
```

---

# 抽帧算法

## 均匀抽帧

例如：

```text
10秒视频

生成100页

每0.1秒取一帧
```

---

## 智能去重

利用：

```javascript
pixelmatch
```

比较相邻帧。

删除：

```text
重复帧
```

---

# 图像处理模块

浏览器Canvas完成。

---

## 裁剪

```text
原始比例
正方形
竖版
横版
```

---

## 缩放

```text
Fit
Fill
Stretch
```

---

## 黑白模式

适合打印。

```text
彩色
灰度
纯黑白
```

---

# 手翻书生成器

## 页面结构

```text
+--------------+
|              |
|    图片      |
|              |
|         001  |
+--------------+
```

---

## 纸张尺寸

### Mini

```text
5cm × 8cm
```

---

### Pocket

```text
7cm × 10cm
```

---

### A6

```text
105mm × 148mm
```

---

### 自定义

用户输入。

---

# 在线预览

这是产品亮点。

---

## 播放器

使用：

```text
Canvas
```

实现。

---

支持：

```text
播放
暂停
倍速
拖动
循环
```

---

## 模拟真实翻页

动画：

```text
上一页
下一页
快速翻页
```

实现类似电子书效果。

---

# PDF导出模块

推荐：

```text
pdf-lib
```

完全前端。

---

生成：

```text
封面
所有页面
页码
裁切线
```

---

导出：

```text
flipbook.pdf
```

---

# 打印模式

额外生成：

```text
裁切辅助线
装订线
```

---

示例：

```text
┌────────────┐
│            │
│    图片    │
│            │
└────────────┘
      ↑
    裁切线
```

---

# 导出格式

## PDF

```text
打印
```

---

## PNG Zip

```text
单页图片
```

---

## GIF

将抽出的帧生成：

```text
动画GIF
```

使用：

```text
gif.js
```

---

## WebP动画

体积更小。

---

# 本地项目保存

无需数据库。

使用：

```text
IndexedDB
```

---

保存：

```text
视频信息
抽帧结果
配置参数
```

---

用户刷新页面后：

```text
继续编辑
```

---

# 页面结构

```text
首页

├── 上传区
├── 参数设置
├── 帧预览
├── Flipbook预览
├── PDF导出
└── 打印说明
```

---

# MVP开发顺序

## 第一阶段

```text
视频上传
视频解析
WebCodecs抽帧
帧预览
Flipbook播放器
pdf-lib导出
打印布局
UI优化
```

# 最终技术方案

```text
Vite
React
TypeScript
Tailwind
shadcn/ui
Zustand

WebCodecs
Canvas API
OffscreenCanvas

pdf-lib
JSZip
gif.js

IndexedDB
```

## 成本

```text
服务器：0元

数据库：0元

对象存储：0元

带宽：0元
```

部署到：

* [Cloudflare Pages](https://pages.cloudflare.com/?utm_source=chatgpt.com)
* [Vercel](https://vercel.com/?utm_source=chatgpt.com)
* [Netlify](https://www.netlify.com/?utm_source=chatgpt.com)

即可上线。

这种模式最大的卖点不是“AI”，而是：

> **100% 本地处理，视频永不上传，打开网页即可生成可打印手翻书。**

对于隐私敏感用户和创作者来说，这个卖点往往比 AI 更有吸引力。
