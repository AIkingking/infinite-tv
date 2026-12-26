#!/usr/bin/env node
/**
 * 无限TV 一键发布
 * 构建 → 打包 zip → 提交推送 → 创建 GitHub Release 并上传安装包
 *
 * 用法:
 *   node scripts/publish.mjs                  # 完整发布（版本取 VERSION 文件）
 *   node scripts/publish.mjs --version 1.2.0  # 指定版本
 *   node scripts/publish.mjs --skip-build     # 跳过构建，用现有 dist 打包上传
 *   node scripts/publish.mjs --dry-run        # 只打印将执行的动作
 *   node scripts/publish.mjs --no-release     # 只推代码，不发 Release
 *
 * Token: 环境变量 GITHUB_TOKEN，或仓库根目录 .env.publish 里的 GITHUB_TOKEN=...
 */

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const OWNER = "AIkingking";
const REPO = "infinite-tv";
const SEVEN_ZIP = "C:\\Program Files\\7-Zip\\7z.exe";

// ---------- 参数 ----------
const argv = process.argv.slice(2);
const has = (f) => argv.includes(f);
const val = (f, d) => {
    const i = argv.indexOf(f);
    return i >= 0 && argv[i + 1] ? argv[i + 1] : d;
};

const DRY = has("--dry-run");
const SKIP_BUILD = has("--skip-build");
const NO_RELEASE = has("--no-release");
const NO_INSTALLER = has("--no-installer");
const APP_NAME = "无限TV";

// ---------- 工具 ----------
const log = (m) => console.log(`\x1b[36m▸\x1b[0m ${m}`);
const ok = (m) => console.log(`\x1b[32m✓\x1b[0m ${m}`);
const warn = (m) => console.log(`\x1b[33m!\x1b[0m ${m}`);
const die = (m) => {
    console.error(`\x1b[31m✗ ${m}\x1b[0m`);
    process.exit(1);
};
const run = (cmd, args, opts = {}) => {
    if (DRY) {
        console.log(`  [dry-run] ${cmd} ${args.join(" ")}`);
        return "";
    }
    return execFileSync(cmd, args, { cwd: ROOT, stdio: "inherit", shell: false, ...opts });
};
const runCapture = (cmd, args) =>
    execFileSync(cmd, args, { cwd: ROOT, encoding: "utf8" }).trim();

// ---------- Token ----------
function resolveToken() {
    if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN;
    if (process.env.GH_TOKEN) return process.env.GH_TOKEN;
    const envFile = join(ROOT, ".env.publish");
    if (existsSync(envFile)) {
        const line = readFileSync(envFile, "utf8")
            .split(/\r?\n/)
            .find((l) => l.trim().startsWith("GITHUB_TOKEN="));
        if (line) return line.split("=").slice(1).join("=").trim();
    }
    return null;
}

// ---------- 版本 ----------
function resolveVersion() {
    const explicit = val("--version", null);
    if (explicit) return explicit.replace(/^v/, "");
    const vf = join(ROOT, "VERSION");
    if (existsSync(vf)) return readFileSync(vf, "utf8").trim().replace(/^v/, "");
    die("找不到 VERSION 文件，请用 --version 指定版本号");
}

async function ghApi(method, path, body, { soft = false } = {}) {
    const token = resolveToken();
    if (!token) die("缺少 GITHUB_TOKEN（环境变量或 .env.publish）");
    const res = await fetch(`https://api.github.com${path}`, {
        method,
        headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/vnd.github+json",
            "Content-Type": "application/json",
        },
        body: body ? JSON.stringify(body) : undefined,
    });
    const text = await res.text();
    if (!text.trim()) return {};
    let json;
    try {
        json = JSON.parse(text);
    } catch {
        die(`GitHub API 返回非 JSON: ${text.slice(0, 200)}`);
    }
    if (!res.ok) {
        if (soft && res.status === 404) return null;
        die(`GitHub API ${method} ${path} 失败 (${res.status}): ${json.message ?? text.slice(0, 200)}`);
    }
    return json;
}

// ---------- 主流程 ----------
const version = resolveVersion();
const tag = `v${version}`;
const zipName = `WuxianTV-${tag}-win32-x64.zip`;
const distDir = join(ROOT, "apps", "desktop", "dist", `${APP_NAME}-win32-x64`);
const releaseDir = join(ROOT, "release");
const zipPath = join(releaseDir, zipName);

console.log(`\n\x1b[1m无限TV 发布\x1b[0m  ${tag}  →  github.com/${OWNER}/${REPO}${DRY ? "  \x1b[33m(dry-run)\x1b[0m" : ""}\n`);

// 1. 构建
if (SKIP_BUILD) {
    warn("跳过构建，使用现有 dist");
    if (!existsSync(distDir)) die(`dist 不存在: ${distDir}`);
} else {
    log("构建桌面版（前端 + Electron 打包）");
    run("pnpm", ["build:desktop"], {
        shell: true,
        env: {
            ...process.env,
            ELECTRON_MIRROR: "https://cdn.npmmirror.com/binaries/electron/",
            ELECTRON_CACHE: "G:\\electron-cache",
        },
    });
    ok("构建完成");
}

if (!existsSync(distDir)) die(`构建产物不存在: ${distDir}`);

// 2. 打 zip
log("压缩发布包");
if (!DRY) mkdirSync(releaseDir, { recursive: true });
if (existsSync(zipPath) && !DRY) {
    warn(`${zipName} 已存在，将覆盖`);
}
// -mx=1：低内存压缩。本机内存紧张时 -mx=5 会让 7z 报 Can't allocate required memory 而失败。
run(SEVEN_ZIP, ["a", "-tzip", "-mx=1", zipPath, join(distDir, "*"), "-bso0", "-bsp0"]);
if (!DRY) ok(`压缩完成 ${(statSync(zipPath).size / 1048576).toFixed(1)} MB`);

// 2.5 生成 Windows 安装器
const setupName = `WuxianTV-Setup-${version}-x64.exe`;
const setupPath = join(ROOT, "release", "installer", setupName);
if (!NO_INSTALLER) {
    log("生成 Windows 安装器（NSIS）");
    const cleanEnv = { ...process.env };
    delete cleanEnv.NODE_OPTIONS; // 环境注入的 shim 会拦截 vite/packager 清理输出目录
    run("npx", ["electron-builder", "--win", "nsis", "--prepackaged", distDir, "--config", "electron-builder.yml", "--publish", "never"], {
        shell: true,
        env: {
            ...cleanEnv,
            ELECTRON_BUILDER_BINARIES_MIRROR: "https://npmmirror.com/mirrors/electron-builder-binaries/",
        },
    });
    if (!DRY && existsSync(setupPath)) ok(`安装器就绪 ${(statSync(setupPath).size / 1048576).toFixed(1)} MB`);
}

// 3. 提交推送
log("提交并推送源码");
const dirty = runCapture("git", ["status", "--porcelain"]);
if (dirty) {
    run("git", ["add", "-A"]);
    run("git", ["commit", "-m", `release: ${tag}`]);
    ok("已提交");
} else {
    warn("工作区干净，跳过提交");
}
if (!DRY) {
    const token = resolveToken();
    if (!token) die("缺少 GITHUB_TOKEN");
    execFileSync(
        "git",
        ["push", `https://x-access-token:${token}@github.com/${OWNER}/${REPO}.git`, "HEAD:refs/heads/main"],
        { cwd: ROOT, stdio: "inherit" }
    );
    ok("已推送 main");
}

if (NO_RELEASE) {
    ok("\n完成（未发布 Release）");
    process.exit(0);
}

// 4. Release
log("检查 Release");
let release = await ghApi("GET", `/repos/${OWNER}/${REPO}/releases/tags/${tag}`, undefined, { soft: true });

if (release) {
    warn(`Release ${tag} 已存在，仅上传/替换安装包`);
    for (const asset of release.assets ?? []) {
        if (asset.name === zipName) {
            log(`删除旧安装包 ${asset.name}`);
            if (DRY) console.log("  [dry-run] DELETE asset");
            else await ghApi("DELETE", `/repos/${OWNER}/${REPO}/releases/assets/${asset.id}`);
        }
    }
} else if (DRY) {
    console.log(`  [dry-run] 创建 Release ${tag}`);
} else {
    log(`创建 Release ${tag}`);
    release = await ghApi("POST", `/repos/${OWNER}/${REPO}/releases`, {
        tag_name: tag,
        target_commitish: "main",
        name: `${APP_NAME} ${tag}`,
        body: `## 下载\n\n- Windows 桌面版：\`${zipName}\`\n- 解压后双击 \`${APP_NAME}.exe\`，无需安装、无需注册\n`,
        draft: false,
        prerelease: false,
    });
    ok("Release 已创建");
}

if (DRY) {
    ok("\ndry-run 结束，未上传");
    process.exit(0);
}

// 5. 上传安装包
// 5. 上传产物（安装版 + 免安装版）
const uploads = [{ path: zipPath, name: zipName, type: "application/zip" }];
if (!NO_INSTALLER && existsSync(setupPath)) {
    uploads.push({ path: setupPath, name: setupName, type: "application/octet-stream" });
}
const token = resolveToken();
for (const item of uploads) {
    const sizeMB = (statSync(item.path).size / 1048576).toFixed(1);
    log(`上传 ${item.name}（${sizeMB} MB）`);
    execFileSync(
        "curl",
        [
            "-s", "-X", "POST",
            "-H", `Authorization: Bearer ${token}`,
            "-H", `Content-Type: ${item.type}`,
            "--data-binary", `@${item.path}`,
            `${release.upload_url.split("{")[0]}?name=${encodeURIComponent(item.name)}`,
        ],
        { cwd: ROOT, stdio: "inherit" }
    );
}

ok(`\n发布完成: https://github.com/${OWNER}/${REPO}/releases/tag/${tag}\n`);
