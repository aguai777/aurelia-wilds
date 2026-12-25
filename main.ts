// Packaging entry for the AURELIA WILDS make.fun submission.
//
// Builds the submission dossier with the vendored make.fun helper, then
// stages the playable game, its screenshots, and dossier.json into the
// output directory the platform expects. The output directory can be
// overridden with MAKEFUN_OUTPUT_DIR; it defaults to /output.

import { cp, mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { buildDossier } from "./vendor/makefun-game.ts";

// Size and count limits for this bounty submission.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

async function stageDirectory(name: string): Promise<void> {
  await cp(join(repoRoot, name), join(outputDir, name), {
    recursive: true,
    force: true,
  });
}

async function main(): Promise<void> {
  const dossier = await buildDossier(repoRoot, caps);

  await mkdir(outputDir, { recursive: true });
  await Promise.all([stageDirectory("game"), stageDirectory("screenshots")]);
  // buildDossier returns the dossier already serialized (bytes or text);
  // only fall back to JSON encoding if it ever returns a plain object.
  await writeFile(
    join(outputDir, "dossier.json"),
    typeof dossier === "string" || dossier instanceof Uint8Array
      ? dossier
      : `${JSON.stringify(dossier, null, 2)}\n`,
  );

  console.log(`Staged game/, screenshots/ and dossier.json in ${outputDir}`);
}

await main();
