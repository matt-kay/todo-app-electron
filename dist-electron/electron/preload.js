"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
electron_1.contextBridge.exposeInMainWorld("todoApi", {
    list: () => electron_1.ipcRenderer.invoke("todo:list"),
    create: (title) => electron_1.ipcRenderer.invoke("todo:create", { title }),
    complete: (id) => electron_1.ipcRenderer.invoke("todo:complete", { id }),
    remove: (id) => electron_1.ipcRenderer.invoke("todo:remove", { id })
});
