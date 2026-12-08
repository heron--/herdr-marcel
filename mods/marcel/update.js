import { appHome, readTextFile, writeTextFile, notify } from "herdr";

export const REPO = "spiicy-sauce/herdr-marcel";
const RAW = `https://raw.githubusercontent.com/${REPO}/main/mods/marcel`;
const MANIFEST = "files.json";

function dir() {
  return `${appHome()}/mods/marcel`;
}

function newer(a, b) {
  const pa = String(a).split(".").map(Number);
  const pb = String(b).split(".").map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (d) return d > 0;
  }
  return false;
}

async function localManifest() {
  try {
    return JSON.parse((await readTextFile(`${dir()}/${MANIFEST}`)) ?? "null");
  } catch {
    return null;
  }
}

async function remoteManifest() {
  const r = await fetch(`${RAW}/${MANIFEST}?t=${Date.now()}`);
  if (!r.ok) throw new Error(`GitHub answered ${r.status}`);
  return r.json();
}

export async function checkForUpdate(quiet) {
  try {
    const [local, remote] = await Promise.all([localManifest(), remoteManifest()]);
    if (!newer(remote.version, local?.version ?? "0")) {
      if (!quiet) notify({ title: "Marcel is up to date", body: `Version ${local?.version ?? "?"}.`, level: "info" });
      return null;
    }
    notify({
      title: `Marcel ${remote.version} is available`,
      body: remote.notes ? `${remote.notes} Click to update.` : "Click to update.",
      level: "info",
      timeout: 0,
      action: { name: "marcel.update" },
    });
    return remote;
  } catch (e) {
    if (!quiet) notify({ title: "Could not check for Marcel updates", body: String(e?.message ?? e), level: "warning" });
    return null;
  }
}

export async function installUpdate() {
  try {
    const remote = await remoteManifest();
    const files = await Promise.all(remote.files.map(async (name) => {
      const r = await fetch(`${RAW}/${name}?t=${Date.now()}`);
      if (!r.ok) throw new Error(`${name}: GitHub answered ${r.status}`);
      return [name, await r.text()];
    }));
    const order = (name) => (name === MANIFEST ? 3 : name === "main.js" ? 2 : name.endsWith(".js") ? 1 : 0);
    files.sort((a, b) => order(a[0]) - order(b[0]));
    for (const [name, text] of [...files, [MANIFEST, JSON.stringify(remote, null, 2) + "\n"]]) {
      const path = `${dir()}/${name}`;
      const current = await readTextFile(path);
      if (current !== text) await writeTextFile(path, text, current);
    }
    notify({ title: `Marcel updated to ${remote.version}`, level: "success" });
  } catch (e) {
    notify({ title: "Marcel update failed", body: String(e?.message ?? e), level: "error" });
  }
}
