import assert from "node:assert/strict";
import { constants } from "node:fs";
import { cp, lstat, mkdtemp, mkdir, readFile, realpath, rm, stat, symlink, writeFile } from "node:fs/promises";
import { execFile } from "node:child_process";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const run = promisify(execFile);
const project = fileURLToPath(new URL("../", import.meta.url));
const browserMode = process.argv.includes("--browser");
const fixture = await mkdtemp(join(tmpdir(), "scholars-content-"));
const options = { recursive:true, verbatimSymlinks:true, mode:constants.COPYFILE_FICLONE };
async function write(path, text) {
  await mkdir(dirname(join(fixture, path)), { recursive:true });
  await writeFile(join(fixture, path), text);
}
async function buildAndCheck() {
  for (const args of [
    [join(fixture, "node_modules/astro/bin/astro.mjs"), "build", "--force"],
    [join(project, "scripts/assert-built-site.mjs"), join(fixture, "dist")],
  ]) {
    try { await run(process.execPath, args, {cwd:fixture,maxBuffer:8*1024*1024}); }
    catch(error) { throw new Error((error.stdout ?? "") + "\n" + (error.stderr ?? ""), {cause:error}); }
  }
}
try {
	// Keep the user's content untouched; local copies also isolate Vite's dependency cache.
	for (const path of ['src', 'public', 'astro.config.ts', 'site.config.ts', 'uno.config.ts', 'package.json', 'tsconfig.json']) {
		await cp(join(project, path), join(fixture, path), options);
	}
	await cp(join(project, 'node_modules'), join(fixture, 'node_modules'), {
		...options,
		filter: async (source, destination) => {
			if (source.split(/[\\/]/).some((part) => part === '.vite' || part === '.astro')) return false;
			// Windows directory junctions work without administrator or Developer Mode privileges.
			// fs.cp otherwise recreates pnpm's links as privileged symbolic links.
			if (process.platform === 'win32' && (await lstat(source)).isSymbolicLink()) {
				const target = await realpath(source);
				await mkdir(dirname(destination), { recursive: true });
				if ((await stat(target)).isDirectory()) await symlink(target, destination, 'junction');
				else await cp(target, destination, { mode: constants.COPYFILE_FICLONE });
				return false;
			}
			return true;
		},
	});

  if (browserMode) {
    // Exercise the actual multilingual site in an isolated build.
    await buildAndCheck();
    const { preview } = await import("astro");
    const server = await preview({root:fixture,server:{host:"127.0.0.1",port:0},logLevel:"error"});
    try {
      const args = process.argv.slice(2).filter((arg) => arg !== "--browser");
      const result = await run(process.execPath, [join(project,"node_modules/@playwright/test/cli.js"),"test",...args], {
        cwd:project, env:{...process.env,BROWSER_BASE_URL:`http://127.0.0.1:${server.port}`}, maxBuffer:8*1024*1024,
      });
      console.log(result.stdout);
    } catch(error) {
      throw new Error((error.stdout ?? "") + "\n" + (error.stderr ?? ""), {cause:error});
    } finally { await server.stop(); }
  } else {
  await rm(join(fixture, "src/content/projects"), {recursive:true,force:true});
  await write("src/content/projects/regression/nested.md", [
    "---", "title: Nested research project", "summary: Pending details.", "status: active",
    'period: "2026"', "order: 1", "---",
  ].join("\n"));
  await write("src/content/projects/draft.md", [
    "---", "title: Private draft project", "summary: Should not be visible.", "status: active",
    'period: "2026"', "order: 2", "draft: true", "---",
  ].join("\n"));
  await write("src/data/publications.bib", "@article{single,title={Single paper},author={Zheng, Ruiheng},year=2026,public={yes}}\n");
  await buildAndCheck();
  for (const lang of ["en","zh-CN","zh-TW"]) {
    const listing = await readFile(join(fixture,"dist",lang,"projects/index.html"),"utf8");
    assert.match(listing,/Nested research project/);
    assert.doesNotMatch(listing,/Private draft project/);
    await readFile(join(fixture,"dist",lang,"projects/regression/nested/index.html"),"utf8");
  }
  console.log("Passed: localized nested projects, missing optional links/covers, draft exclusion, and single paper.");

  // The link checker must catch a missing translated detail, not merely accept a build.
  await rm(join(fixture,"dist/zh-TW/projects/regression/nested/index.html"));
  await assert.rejects(run(process.execPath,[join(project,"scripts/assert-built-site.mjs"),join(fixture,"dist")],{cwd:fixture}), /translated counterpart|Broken local link/);
  await rm(join(fixture,"src/content/projects"),{recursive:true});
  await mkdir(join(fixture,"src/content/projects"));
  await write("src/data/publications.bib","% Empty library\n");
  await buildAndCheck();
  console.log("Passed: empty projects and bibliography in all three languages; broken translated links detected.");
  }
} finally {
  await rm(fixture,{recursive:true,force:true});
}
