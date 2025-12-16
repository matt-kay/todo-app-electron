export type TodoDTO = {
  id: string;
  title: string;
  status: "OPEN" | "DONE";
  createdAt: string;
  updatedAt: string;
};

declare global {
  interface Window {
    todoApi: {
      list(): Promise<TodoDTO[]>;
      create(title: string): Promise<TodoDTO>;
      complete(id: string): Promise<void>;
      remove(id: string): Promise<void>;
    };
  }
}
export {};
