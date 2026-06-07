## 1. 架构设计
```mermaid
graph TD
    subgraph Frontend["前端应用 (浏览器)"]
        UI["React 组件 (UI层)"]
        State["Zustand (状态管理)"]
        Storage["IndexedDB (本地存储)"]
        VideoProcess["WebCodecs / ffmpeg.wasm (视频解码 & 抽帧)"]
        CanvasEngine["Canvas / OffscreenCanvas (图像处理)"]
        ExportEngine["pdf-lib / gif.js / JSZip (导出模块)"]
        
        UI <--> State
        State <--> VideoProcess
        State <--> CanvasEngine
        State <--> ExportEngine
        State <--> Storage
    end
```

## 2. 技术说明
- 前端框架：Vite + React@18 + TypeScript
- 样式方案：TailwindCSS + shadcn/ui
- 状态管理：Zustand
- 视频处理：HTML5 Video + MediaSource，WebCodecs API (首选) / ffmpeg.wasm (降级兼容)
- 图像处理：Canvas API + OffscreenCanvas + pixelmatch (去重)
- 导出库：pdf-lib, JSZip, gif.js
- 本地存储：IndexedDB
- 无后端、无数据库，100% 浏览器本地运行。

## 3. 路由定义
| 路由 | 用途 |
|------|------|
| / | 首页（单页应用，包含所有功能步骤） |

## 4. API 定义 (无后端)
不涉及后端 API，所有处理通过本地 Web API 完成。

## 5. 数据模型
### 5.1 数据模型定义 (IndexedDB)
```mermaid
erDiagram
    PROJECT {
        string id PK "项目ID"
        string videoName "视频名称"
        string duration "时长"
        int fps "帧率"
        int width "宽度"
        int height "高度"
        json frames "抽帧结果数据"
        json config "配置参数(裁剪、尺寸、页数等)"
        number updatedAt "最后更新时间"
    }
```