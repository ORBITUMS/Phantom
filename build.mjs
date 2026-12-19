import * as esbuild from "esbuild";
import fs from "node:fs";
import path from "node:path";

const isWatch = process.argv.includes("--watch");
const VERSION = "0.9.0";

const BASE_MANIFEST = {
  manifest_version: 3,
  name: "Noir Glass TG",
  version: VERSION,
  description:
    "Dark Frosted Glass UI, Quick Contacts, Local Folders, Privacy Blur & Templates for Telegram Web K",
  permissions: ["storage"],
  content_scripts: [
    {
      matches: ["https://web.telegram.org/k/*"],
      css: ["styles/theme.css"],
      js: ["scripts/content.js"],
      run_at: "document_start",
    },
  ],
};

const CHROME_MANIFEST = {
  ...BASE_MANIFEST,
  icons: {
    48: "icons/eye48.png",
    128: "icons/eye128.png",
  },
  action: {
    default_popup: "popup/popup.html",
    default_title: "Noir Glass TG",
    default_icon: {
      48: "icons/eye48.png",
      128: "icons/eye128.png",
    },
  },
};

const FIREFOX_MANIFEST = {
  ...BASE_MANIFEST,
  icons: {
    48: "icons/eye.svg",
    96: "icons/eye.svg",
  },
  action: {
    default_popup: "popup/popup.html",
    default_title: "Noir Glass TG",
    default_icon: "icons/eye.svg",
  },
  browser_specific_settings: {
    gecko: {
      id: "noir-glass-tg-webk@local",
      data_collection_permissions: {
        required: ["none"],
      },
    },
  },
};

function copyDir(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(srcPath, destPath);
    else fs.copyFileSync(srcPath, destPath);
  }
}

function syncStaticAssets(targetDir, manifest) {
  fs.mkdirSync(path.join(targetDir, "scripts"), { recursive: true });
  copyDir("icons", path.join(targetDir, "icons"));
  copyDir("popup", path.join(targetDir, "popup"));
  copyDir("styles", path.join(targetDir, "styles"));
  fs.writeFileSync(
    path.join(targetDir, "manifest.json"),
    JSON.stringify(manifest, null, 2) + "\n",
  );
}

const buildOptions = {
  entryPoints: ["src/index.js"],
  bundle: true,
  format: "iife",
  target: ["chrome114", "firefox115"],
  charset: "utf8",
  minify: false,
  write: false,
};

async function runBuild() {
  const t0 = performance.now();
  const result = await esbuild.build(buildOptions);
  const code = result.outputFiles[0].text;

  for (const [dir, manifest] of [
    ["dist-chrome", CHROME_MANIFEST],
    ["dist-firefox", FIREFOX_MANIFEST],
  ]) {
    syncStaticAssets(dir, manifest);
    fs.writeFileSync(path.join(dir, "scripts/content.js"), code);
  }

  console.log(
    `[Noir Glass TG v${VERSION}] Built dist-chrome & dist-firefox in ${(performance.now() - t0).toFixed(0)}ms`,
  );
}

let buildTimer = null;
let isBuilding = false;
let rebuildQueued = false;

async function triggerBuild() {
  if (isBuilding) {
    rebuildQueued = true;
    return;
  }
  isBuilding = true;
  try {
    await runBuild();
  } catch (err) {
    console.error(err);
  } finally {
    isBuilding = false;
    if (rebuildQueued) {
      rebuildQueued = false;
      triggerBuild();
    }
  }
}

if (isWatch) {
  await triggerBuild();
  for (const dir of ["src", "styles", "popup", "icons"]) {
    if (!fs.existsSync(dir)) continue;
    fs.watch(dir, { recursive: true }, () => {
      clearTimeout(buildTimer);
      buildTimer = setTimeout(() => triggerBuild(), 120);
    });
  }
  console.log("Watching src/, styles/, popup/, icons/...");
} else {
  await triggerBuild();
}
