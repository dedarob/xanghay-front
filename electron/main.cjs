const { app, BrowserWindow } = require("electron");

// A aceleracao de hardware fica ligada (desligar forcava renderizacao por software, mais lenta).
// Se alguma maquina tiver tela preta/piscando, rode com XANGHAY_SEM_GPU=1 para desligar.
if (process.env.XANGHAY_SEM_GPU === "1") {
  app.disableHardwareAcceleration();
}

function createWindow() {
  const win = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      nodeIntegration: true,
    },
  });
  // DevTools so quando pedido (XANGHAY_DEVTOOLS=1); aberto sempre consumia memoria e CPU.
  if (process.env.XANGHAY_DEVTOOLS === "1") {
    win.webContents.openDevTools();
  }
  win.loadURL("http://localhost:5173"); // URL onde o frontend (npm start) roda
}

app.whenReady().then(() => {
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
