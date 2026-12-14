import { defineConfig } from "vite";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { createHash } from "node:crypto";
const optionalFiles = new Set([
  "apple-touch-icon.png",
  "favicon.png",
  "gale-192.png",
  "gale-512.png",
  "gale-mark-192.png",
  "gale-mark-512.png",
]);

function offlineBuild() {
  let output;
  return {
    name: "gale-offline-shell",
    apply: "build",
    configResolved(config) {
      output = resolve(config.root, config.build.outDir);
    },
    async closeBundle() {
      const files = [];
      async function walk(dir, prefix = "") {
        for (const entry of await readdir(dir, { withFileTypes: true })) {
          const relative = prefix + entry.name;
          if (entry.isDirectory())
            await walk(join(dir, entry.name), relative + "/");
          else if (
            !optionalFiles.has(relative) &&
            !relative.endsWith(".map") &&
            !relative.endsWith("-OFL.txt") &&
            relative !== "sw.js"
          ) files.push("/" + relative);
        }
      }
      await walk(output);
      const hash = createHash("sha256");
      for (const path of files.sort())
        hash.update(await readFile(join(output, path.slice(1))));
      const cache = "gale-shell-" + hash.digest("hex").slice(0, 12);
      const worker = `const CACHE=${JSON.stringify(cache)};
const SHELL=${JSON.stringify(files)};
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL))));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('gale-shell-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('message',event=>{if(event.data?.type==='SKIP_WAITING')self.skipWaiting();});
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==self.location.origin)return;
 if(request.mode==='navigate')event.respondWith(fetch(request).catch(()=>caches.match('/index.html')));
 else if(SHELL.includes(url.pathname))event.respondWith(caches.match(request).then(cached=>cached||fetch(request)));
});\n`;
      await writeFile(join(output, "sw.js"), worker);
      console.log(`Offline shell: ${files.length} files, ${cache}`);
    },
  };
}
export default defineConfig({
  root: ".",
  publicDir: "public",
  plugins: [offlineBuild()],
  build: { outDir: "dist" },
  server: { port: 3000, open: false },
});
