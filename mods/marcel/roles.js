import { div } from "gpui-kit";
import { closeOverlay, checking, settings, notify } from "herdr";
import { openField } from "./geometry.js";
import { fieldOverlay, setFieldOverlay, activeTab, layoutSig } from "./sim.js";
import { openHost } from "./host.js";

export class Start {
  constructor(p) {
    this.p = p;
  }

  init(cx) {
    if (checking()) return;
    cx.timer.after(30, () => {
      openHost();
      notify({ title: "Marcel is here", body: "Look for him at the bottom of your tabs.", level: "success" });
      closeOverlay(this.p.overlay);
    });
  }

  render() {
    return div();
  }
}

export class Measure {
  constructor(p) {
    this.p = p;
  }

  init() {}

  measured(size) {
    if (this.done) return;
    this.done = true;
    try {
      const zoom = Number(settings().zoom ?? 1) || 1;
      const { tab, withMarcel, key, layout } = this.p;
      const current = fieldOverlay();
      if (current.key !== key) return;
      if (tab === activeTab() && layout === layoutSig()) {
        setFieldOverlay({ id: openField(size.width / zoom, size.height / zoom, tab, withMarcel, key), key, prev: current.prev ?? null });
      } else {
        setFieldOverlay({ id: current.prev ?? null, key: null, prev: null });
      }
    } finally {
      closeOverlay(this.p.overlay);
    }
  }

  render() {
    return div().id("marcel-measure").size_full().on_size_change((size) => this.measured(size));
  }
}
