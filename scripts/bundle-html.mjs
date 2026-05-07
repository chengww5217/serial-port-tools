#!/usr/bin/env node
// 将 Vite 生产包（dist/）打包成单一 HTML 文件：
// - 把所有 <script src="..."> 与 <link rel="stylesheet" href="..."> 内联
// - 把 <link rel="icon" href="..."> 转成 data URI
// - 产物写到 dist/serial-port-tools.offline.html，可直接拖进浏览器离线打开
//
// 用法：
//   node scripts/bundle-html.mjs            # 先构建后打包
//   node scripts/bundle-html.mjs --no-build # 只打包现有 dist
import { spawn } from 'node:child_process';
import { readFile, writeFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const OUT = join(DIST, 'serial-port-tools.offline.html');

const skipBuild = process.argv.includes('--no-build');

function run(cmd, args) {
  return new Promise((ok, fail) => {
    const p = spawn(cmd, args, { stdio: 'inherit', cwd: ROOT, shell: false });
    p.on('exit', (code) =>
      code === 0 ? ok() : fail(new Error(`${cmd} ${args.join(' ')} exited ${code}`)),
    );
    p.on('error', fail);
  });
}

async function exists(p) {
  try {
    await stat(p);
    return true;
  } catch {
    return false;
  }
}

function resolveAsset(href) {
  // 绝对路径 `/assets/x.js` 视作 dist 根；相对路径也挂到 dist 下
  const clean = href.replace(/^\.?\//, '');
  return join(DIST, clean);
}

function mimeFor(href) {
  if (href.endsWith('.svg')) return 'image/svg+xml';
  if (href.endsWith('.png')) return 'image/png';
  if (href.endsWith('.ico')) return 'image/x-icon';
  if (href.endsWith('.jpg') || href.endsWith('.jpeg')) return 'image/jpeg';
  return 'application/octet-stream';
}

async function main() {
  if (!skipBuild) {
    console.log('▶ 构建生产包...');
    await run('npx', ['vite', 'build']);
  }

  const htmlPath = join(DIST, 'index.html');
  if (!(await exists(htmlPath))) {
    throw new Error(`找不到 ${htmlPath}，请先运行 vite build`);
  }

  let html = await readFile(htmlPath, 'utf8');
  let scriptCount = 0;
  let cssCount = 0;

  // 内联 <script src="...">...</script>
  const scriptRe = /<script\b[^>]*\bsrc="([^"]+)"[^>]*>\s*<\/script>/g;
  const scriptTasks = [];
  html = html.replace(scriptRe, (full, src) => {
    const placeholder = `__SCRIPT_${scriptCount++}__`;
    scriptTasks.push({ placeholder, src, full });
    return placeholder;
  });
  for (const { placeholder, src, full } of scriptTasks) {
    try {
      const code = await readFile(resolveAsset(src), 'utf8');
      const safe = code.replace(/<\/script>/gi, '<\\/script>');
      const typeAttr = /type="module"/.test(full) ? ' type="module"' : '';
      const replacement = `<script${typeAttr}>${safe}</script>`;
      html = html.replace(placeholder, () => replacement);
    } catch (e) {
      console.warn(`! 无法内联脚本 ${src}: ${e.message}`);
      html = html.replace(placeholder, full);
    }
  }

  // 内联 <link rel="stylesheet" href="...">
  const linkRe = /<link\b[^>]*\brel="stylesheet"[^>]*>/g;
  const linkTasks = [];
  html = html.replace(linkRe, (full) => {
    const hrefMatch = full.match(/\shref="([^"]+)"/);
    if (!hrefMatch) return full;
    const placeholder = `__CSS_${cssCount++}__`;
    linkTasks.push({ placeholder, href: hrefMatch[1], full });
    return placeholder;
  });
  for (const { placeholder, href, full } of linkTasks) {
    try {
      const css = await readFile(resolveAsset(href), 'utf8');
      const replacement = `<style>${css}</style>`;
      html = html.replace(placeholder, () => replacement);
    } catch (e) {
      console.warn(`! 无法内联样式 ${href}: ${e.message}`);
      html = html.replace(placeholder, full);
    }
  }

  // 内联 favicon 为 data URI
  const iconRe = /<link\b[^>]*\brel="icon"[^>]*>/;
  const iconMatch = html.match(iconRe);
  if (iconMatch) {
    const full = iconMatch[0];
    const hrefMatch = full.match(/\shref="([^"]+)"/);
    if (hrefMatch) {
      const href = hrefMatch[1];
      try {
        const buf = await readFile(resolveAsset(href));
        const mime = mimeFor(href);
        const dataUri = `data:${mime};base64,${buf.toString('base64')}`;
        html = html.replace(full, `<link rel="icon" type="${mime}" href="${dataUri}">`);
      } catch (e) {
        console.warn(`! 无法内联 favicon ${href}: ${e.message}`);
      }
    }
  }

  await writeFile(OUT, html);
  const size = (await stat(OUT)).size;
  console.log(`✓ 单文件已生成: ${OUT}`);
  console.log(`  大小: ${(size / 1024).toFixed(1)} KB`);
  console.log(`  已内联: ${scriptCount} 个 script / ${cssCount} 个 stylesheet`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
