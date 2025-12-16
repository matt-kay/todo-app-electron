export class TodoTitle {
  private constructor(public readonly value: string) {}

  static create(value: string) {
    const v = value?.trim();
    if (!v) throw new Error("Title cannot be empty");
    if (v.length > 120) throw new Error("Title too long");
    return new TodoTitle(v);
  }
}
