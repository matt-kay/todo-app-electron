export class TodoId {
  private constructor(public readonly value: string) {}

  static create(value: string) {
    if (!value || value.trim().length < 8) throw new Error("Invalid TodoId");
    return new TodoId(value);
  }
}
