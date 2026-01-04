# 智能房租管理系统

## 项目介绍

这是一个基于HTML、CSS、JavaScript开发的智能房租管理系统，用于上传水电表数据，生成房租明细单，并支持将房租明细复制为照片。

## 功能特点

- 上传Excel文件解析水电表数据
- 生成房租明细单
- 动态选择年份和房间范围
- 可点击的房间号快速定位
- 复制房租明细为照片
- 支持直接粘贴到微信等应用

## 技术栈

- HTML5
- CSS3 (Tailwind CSS)
- JavaScript (ES6+)
- SheetJS (Excel解析)
- html2canvas (HTML转图片)
- Anime.js (动画效果)

## 如何运行

### 直接在浏览器中运行

1. 启动HTTP服务器
   ```bash
   python3 -m http.server 8000
   ```

2. 在浏览器中访问
   ```
   http://localhost:8000
   ```

### 打包为桌面可执行文件

本项目可以使用Electron打包为跨平台桌面可执行文件（Windows、macOS、Linux）。

#### 打包步骤

1. **安装Node.js**
   从官网下载并安装Node.js：https://nodejs.org/

2. **初始化Electron项目**
   ```bash
   # 在项目根目录执行
   npm init -y
   ```

3. **安装Electron依赖**
   ```bash
   npm install electron --save-dev
   npm install electron-packager --save-dev
   ```

4. **创建Electron主进程文件**
   在项目根目录创建`main.js`（注意与现有main.js区分，可重命名现有main.js为app.js）
   ```javascript
   const { app, BrowserWindow } = require('electron');
   const path = require('path');

   function createWindow () {
     const win = new BrowserWindow({
       width: 1200,
       height: 800,
       webPreferences: {
         nodeIntegration: true,
         contextIsolation: false
       }
     });

     win.loadFile('rent-manager.html');
   }

   app.whenReady().then(() => {
     createWindow();

     app.on('activate', () => {
       if (BrowserWindow.getAllWindows().length === 0) {
         createWindow();
       }
     });
   });

   app.on('window-all-closed', () => {
     if (process.platform !== 'darwin') {
       app.quit();
     }
   });
   ```

5. **修改package.json**
   ```json
   {
     "name": "rent-manager",
     "version": "1.0.0",
     "description": "智能房租管理系统",
     "main": "main.js",
     "scripts": {
       "start": "electron .",
       "package-win": "electron-packager . rent-manager --platform=win32 --arch=x64 --out=dist/win --overwrite",
       "package-mac": "electron-packager . rent-manager --platform=darwin --arch=x64 --out=dist/mac --overwrite",
       "package-linux": "electron-packager . rent-manager --platform=linux --arch=x64 --out=dist/linux --overwrite"
     },
     "keywords": [],
     "author": "",
     "license": "ISC",
     "devDependencies": {
       "electron": "^28.0.0",
       "electron-packager": "^17.1.2"
     }
   }
   ```

6. **重命名现有main.js**
   ```bash
   mv main.js app.js
   ```

7. **修改HTML文件中的脚本引用**
   ```html
   <script src="app.js"></script>
   ```

8. **运行Electron应用**
   ```bash
   npm start
   ```

9. **打包为可执行文件**
   ```bash
   # 打包Windows版本
   npm run package-win
   
   # 打包macOS版本
   npm run package-mac
   
   # 打包Linux版本
   npm run package-linux
   ```

10. **查看打包结果**
    打包后的可执行文件将生成在`dist`目录中。

## 打包选项比较

| 方案 | 优点 | 缺点 | 适用场景 |
|------|------|------|----------|
| **Electron** | 跨平台、成熟稳定、社区活跃、支持复杂功能 | 安装包较大、内存占用高 | 复杂桌面应用、跨平台需求 |
| **NW.js** | 类似Electron、支持Node.js API | 生态相对较小 | 简单桌面应用、跨平台需求 |
| **PWA** | 轻量级、无需安装、可离线使用 | 功能受限、浏览器依赖 | 简单应用、移动端优先 |
| **Cordova/Capacitor** | 可打包为移动应用 | 性能受限、原生功能调用复杂 | 移动应用需求 |
| **WebView** | 轻量级、与系统集成度高 | 跨平台复杂、需要原生开发 | 深度系统集成需求 |

## 最佳实践

1. **直接使用**：如果只是内部使用，直接通过HTTP服务器运行最方便
2. **Electron**：如果需要跨平台桌面应用，Electron是最佳选择
3. **PWA**：如果需要移动端支持，PWA是不错的选择

## 注意事项

1. 打包前确保所有资源路径正确
2. 注意文件大小，Electron打包后文件较大
3. 定期更新依赖，确保安全性
4. 测试不同平台的兼容性

## 项目结构

```
.
├── index.html              # 重定向页面
├── rent-manager.html       # 主页面
├── app.js                  # 应用逻辑（原main.js）
├── main.js                 # Electron主进程（打包时使用）
├── package.json            # 项目配置
└── README.md               # 项目说明
```

## 版权信息

MIT License
