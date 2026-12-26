import { packager } from "@electron/packager";
import { execFileSync } from "node:child_process";
import { cp, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const pkg = JSON.parse(await readFile(new URL("package.json", import.meta.url), "utf8"));
const temporary = await mkdtemp(join(tmpdir(), "infinite-canvas-desktop-"));
try {
    await cp(new URL("main.mjs", import.meta.url), join(temporary, "main.mjs"));
    await writeFile(join(temporary, "package.json"), JSON.stringify({ name: "infinite-canvas", productName: pkg.productName, version: pkg.version, type: "module", main: "main.mjs" }));
    await packager({
        dir: temporary, out: fileURLToPath(new URL("dist/", import.meta.url)), name: pkg.productName,
        appBundleId: "com.wuxiantv.desktop", electronVersion: pkg.devDependencies.electron,
        icon: fileURLToPath(new URL("icon.ico", import.meta.url)),
        tmpdir: "G:\\bt",
        asar: false, prune: false, overwrite: true,
        afterCopy: [async ({ buildPath }) => {
            // node-linker=hoisted：部署出无符号链接的平铺 node_modules，这样 NSIS 安装器/zip 解压后依赖才不会丢（默认 .pnpm 链接布局在安装后 open 等包的依赖解析不到）。
            execFileSync("pnpm", ["--filter", "@basketikun/infinite-canvas", "deploy", "--prod", "--ignore-scripts", "--config.node-linker=hoisted", join(buildPath, "cli")], {
                cwd: fileURLToPath(new URL("../../", import.meta.url)), stdio: "inherit", shell: true,
            });
        }],
    });
} finally {
    await rm(temporary, { recursive: true, force: true });
}
