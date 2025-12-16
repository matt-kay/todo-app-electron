import { app, BrowserWindow } from "electron";
import path from "node:path";
import { registerTodoIpc } from "./ipc/todoIpc";

function createWindow() {
  const win = new BrowserWindow({
    width: 1100,
    height: 700,
    webPreferences: {
      // when compiled, this becomes dist-electron/electron/preload.js
      preload: path.join(__dirname, "preload.js")
    }
  });

  const devUrl = process.env.VITE_DEV_SERVER_URL || "http://localhost:5173";

  if (!app.isPackaged) {
    win.loadURL(devUrl);
    win.webContents.openDevTools({ mode: "detach" });
  } else {
    // main.js will live in dist-electron/electron, so go up two levels to dist/
    win.loadFile(path.join(__dirname, "../../dist/index.html"));
  }
}

app.whenReady().then(() => {
  registerTodoIpc();
  createWindow();
});
