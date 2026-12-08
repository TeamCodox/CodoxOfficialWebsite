import { readdir, stat } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const failures = [];

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await walk(fullPath));
    else files.push(fullPath);
  }
  return files;
}

async function measureImages() {
  for (const relativeDirectory of ["src/assets/team", "src/assets/projects"]) {
    const directory = path.join(root, relativeDirectory);
    const files = await walk(directory);
    for (const file of files) {
      const size = (await stat(file)).size;
      if (/\.(png|jpe?g)$/i.test(file)) {
        failures.push(`${path.relative(root, file)} is still using a PNG/JPEG (${size} bytes)`);
      }
      if (/\.webp$/i.test(file) && size > 100 * 1024) {
        failures.push(`${path.relative(root, file)} exceeds 100 KB (${size} bytes)`);
      }
    }
  }
}

async function measureStaticChunks() {
  const staticDirectory = path.join(root, ".next/static");
  let files;
  try {
    files = await walk(staticDirectory);
  } catch {
    failures.push("Run npm run build before npm run check:performance");
    return;
  }

  const jsFiles = files.filter((file) => file.endsWith(".js"));
  for (const file of jsFiles) {
    const size = (await stat(file)).size;
    if (size > 250 * 1024) {
      failures.push(`${path.relative(root, file)} exceeds 250 KB (${size} bytes)`);
    }
  }
}

await measureImages();
await measureStaticChunks();

if (failures.length > 0) {
  console.error("Performance budget failures:");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log("Performance budgets passed.");
