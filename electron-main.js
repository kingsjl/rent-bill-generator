const { app, BrowserWindow } = require('electron');
const path = require('path');

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });
  
  // 加载主页面
  win.loadFile('rent-manager.html');
  
  // 打开开发者工具（可选，发布时可注释）
  // win.webContents.openDevTools();
}

// 应用就绪后创建窗口
app.whenReady().then(() => {
  createWindow();
  
  // macOS特有：点击dock图标时重新创建窗口
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// Windows和Linux特有：关闭所有窗口时退出应用
app.on('window-all-closed', () => {
  // macOS下保持应用在dock中运行
  if (process.platform !== 'darwin') {
    app.quit();
  }
});