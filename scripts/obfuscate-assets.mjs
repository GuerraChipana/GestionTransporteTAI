import { readdir, readFile, writeFile, unlink, copyFile } from "node:fs/promises";
import { join, dirname, basename } from "node:path";
import { spawnSync } from "node:child_process";

const assetsDirectory = join(process.cwd(), "dist", "assets");
const obfuscatorVersion = "5.9.0";

async function collectJavaScript(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const fullPath = join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...await collectJavaScript(fullPath));
      continue;
    }

    if (
      entry.isFile() &&
      entry.name.endsWith(".js") &&
      !/^vendor(?:_|-|\.)/i.test(entry.name) &&
      !/^rolldown-runtime(?:_|-|\.)/i.test(entry.name) &&
      !entry.name.endsWith(".protected.js")
    ) {
      files.push(fullPath);
    }
  }

  return files;
}

const files = await collectJavaScript(assetsDirectory);

if (files.length === 0) {
  throw new Error("No se encontraron chunks JavaScript propios para proteger en dist/assets.");
}

for (const inputFile of files) {
  const outputFile = join(dirname(inputFile), `.${basename(inputFile)}.protected.js`);
  const args = [
    "--yes",
    `--package=javascript-obfuscator@${obfuscatorVersion}`,
    "javascript-obfuscator",
    inputFile,
    "--output",
    outputFile,
    "--options-preset",
    "low-obfuscation",
    "--compact",
    "true",
    "--string-array",
    "true",
    "--string-array-threshold",
    "0.25",
    "--string-array-encoding",
    "base64",
    "--control-flow-flattening",
    "false",
    "--dead-code-injection",
    "false",
    "--rename-globals",
    "false",
    "--rename-properties",
    "false",
    "--self-defending",
    "false",
    "--debug-protection",
    "false",
    "--source-map",
    "false",
  ];

  const result = spawnSync("npx", args, {
    stdio: "inherit",
    shell: process.platform === "win32",
  });

  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(`Falló la ofuscación de ${inputFile} (código ${result.status}).`);
  }

  const protectedCode = await readFile(outputFile, "utf8");
  await writeFile(inputFile, protectedCode, "utf8");
  await unlink(outputFile);

  const syntaxCheck = spawnSync(process.execPath, ["--check", inputFile], { stdio: "inherit" });
  if (syntaxCheck.error) throw syntaxCheck.error;
  if (syntaxCheck.status !== 0) {
    throw new Error(`El chunk protegido no supera la validacion de sintaxis: ${inputFile}`);
  }
  console.log(`Chunk protegido: ${basename(inputFile)}`);
}

await copyFile(join(process.cwd(), "public", ".htaccess"), join(process.cwd(), "dist", ".htaccess"));
console.log("Reglas de cPanel copiadas a dist/.htaccess.");
console.log(`Protección selectiva completada: ${files.length} chunk(s). Dependencias vendor excluidas.`);
