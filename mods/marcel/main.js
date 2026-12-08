import { View } from "gpui-kit";
import { props } from "herdr";
import { Field } from "./field.js";
import { Host } from "./host.js";
import { Start, Measure } from "./roles.js";

export default class Marcel extends View {
  init(_props, cx) {
    const p = props() ?? {};
    this.role = p.host ? new Host(p) : p.measure ? new Measure(p) : p.field ? new Field(p) : new Start(p);
    this.role.init(cx);
  }

  render(cx) {
    return this.role.render(cx);
  }

  async close(cx) {
    await this.role.close?.(cx);
  }
}
