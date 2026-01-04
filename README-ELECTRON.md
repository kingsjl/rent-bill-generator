# 智能房租管理系统 - Electron打包指南

本指南将帮助您在Windows环境下将智能房租管理系统打包为可执行文件。

## 环境准备

### 1. 安装Node.js

- 访问 [Node.js官网](https://nodejs.org/zh-cn/download/)
- 下载 **LTS版本**（长期支持版本，更稳定）
- 运行安装程序，勾选 `Add to PATH` 选项
- 安装完成后，打开命令提示符（Win+R → cmd）
- 验证安装：
  ```bash
  node -v
  npm -v
  ```
  如能显示版本号，则安装成功。

### 2. 准备项目文件

- 将项目复制到Windows电脑上
- 确保项目包含以下文件：
  - `electron-main.js`：Electron主进程文件
  - `package.json`：Electron项目配置
  - `rent-manager.html`：主页面
  - `main.js`：应用逻辑
  - 其他HTML、CSS和JavaScript文件

## 安装依赖

1. 打开命令提示符
2. 进入项目目录（例如：`cd D:\rent-manager`）
3. 执行以下命令安装Electron依赖：
   ```bash
   npm install
   ```

## 运行Electron应用

安装依赖后，可以先运行Electron应用，测试是否正常工作：

```bash
npm start
```

如果应用能正常打开并运行，说明配置正确。

## 打包Windows版本

### 1. 打包64位版本（推荐）

```bash
npm run package-win
```

### 2. 打包32位版本（兼容旧系统）

```bash
npm run package-win-32
```

## 打包结果

- 打包完成后，可执行文件将生成在 `dist` 目录中
- 64位版本：`dist\win\smart-rent-manager-win32-x64`
- 32位版本：`dist\win32\smart-rent-manager-win32-ia32`
- 可执行文件：`smart-rent-manager.exe`

## 运行打包后的应用

1. 进入生成的目录
2. 双击 `smart-rent-manager.exe` 即可运行
3. 可将整个文件夹压缩后分发给他人

## 打包选项说明

| 选项 | 说明 |
|------|------|
| `--platform=win32` | 打包为Windows平台版本 |
| `--arch=x64` | 64位架构 |
| `--arch=ia32` | 32位架构 |
| `--out=dist/win` | 输出目录 |
| `--overwrite` | 覆盖现有文件 |
| `--icon=app-icon.ico` | 应用图标（可选，需自行准备） |

## 自定义配置

### 1. 修改窗口大小

编辑 `electron-main.js` 文件，修改以下代码：

```javascript
const win = new BrowserWindow({
  width: 1200,  // 宽度
  height: 800,  // 高度
  // ...
});
```

### 2. 修改应用图标

- 准备一个 `.ico` 格式的图标文件，命名为 `app-icon.ico`
- 放置在项目根目录
- 如果不需要自定义图标，可删除 `--icon=app-icon.ico` 参数

### 3. 修改应用名称

编辑 `package.json` 文件，修改以下字段：

```json
{
  "name": "smart-rent-manager",
  "version": "1.0.0",
  "description": "智能房租管理系统 - 上传水电表数据，生成房租明细单"
}
```

## 常见问题

### 1. 安装依赖失败

- 检查网络连接
- 尝试使用国内镜像：
  ```bash
  npm config set registry https://registry.npmmirror.com
  npm install
  ```

### 2. 打包失败

- 检查Node.js版本是否兼容
- 确保项目路径不包含中文或特殊字符
- 尝试清理缓存后重新安装：
  ```bash
  npm cache clean --force
  npm install
  ```

### 3. 运行时白屏

- 检查 `electron-main.js` 中的文件路径是否正确
- 确保 `rent-manager.html` 存在且路径正确
- 打开开发者工具查看错误：
  ```javascript
  win.webContents.openDevTools();
  ```

## 分发建议

1. **压缩文件夹**：将打包后的文件夹压缩为 `.zip` 文件
2. **创建安装包**：使用 Inno Setup 或 NSIS 创建安装程序
3. **数字签名**：如果需要企业分发，建议为可执行文件添加数字签名

## 其他平台打包

### macOS版本

```bash
npm run package-mac
```

### Linux版本

```bash
npm run package-linux
```

## 注意事项

1. Electron打包后的文件较大（约100MB左右），这是正常现象
2. 应用运行时需要管理员权限（某些系统）
3. 定期更新Electron版本，确保安全性
4. 测试不同Windows版本的兼容性

## 卸载依赖（可选）

如果需要清理项目，可以删除 `node_modules` 文件夹：

```bash
rmdir /s /q node_modules
```

## 联系支持

如有任何问题，欢迎联系开发者获取支持。

---

**智能房租管理系统**
**版本：1.0.0**
**日期：2025-12-08**