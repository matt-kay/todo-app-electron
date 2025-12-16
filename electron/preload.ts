import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("todoApi", {
  list: () => ipcRenderer.invoke("todo:list"),
  create: (title: string) => ipcRenderer.invoke("todo:create", { title }),
  complete: (id: string) => ipcRenderer.invoke("todo:complete", { id }),
  remove: (id: string) => ipcRenderer.invoke("todo:remove", { id })
});
