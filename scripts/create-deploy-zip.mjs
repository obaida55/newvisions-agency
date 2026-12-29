import fs from "fs";
import { execSync } from "child_process";

const OUTPUT_ZIP = "newvision-deploy.zip";

console.log("==================================================");
console.log("📦 NEW VISION - CREATING CLEAN DEPLOYMENT ZIP");
console.log("==================================================");

if (fs.existsSync(OUTPUT_ZIP)) {
  console.log(`Removing previous ${OUTPUT_ZIP}...`);
  fs.unlinkSync(OUTPUT_ZIP);
}

console.log("Packaging project files (excluding node_modules, .next, .git, and local secrets)...");

const tarCmd = `tar.exe -a -c -f "${OUTPUT_ZIP}" ` +
  `--exclude="node_modules" ` +
  `--exclude=".next" ` +
  `--exclude=".git" ` +
  `--exclude=".env.deploy" ` +
  `--exclude=".ssh_deploy_key*" ` +
  `--exclude="*.log" ` +
  `--exclude="${OUTPUT_ZIP}" ` +
  `--exclude="*.tar.gz" ` +
  `--exclude="*.zip" ` +
  `.`;

execSync(tarCmd, { stdio: "inherit" });

if (fs.existsSync(OUTPUT_ZIP)) {
  const stats = fs.statSync(OUTPUT_ZIP);
  console.log(`\n🎉 SUCCESS! Clean deployment archive ready:`);
  console.log(`📦 File: ${OUTPUT_ZIP}`);
  console.log(`📊 Size: ${(stats.size / 1024 / 1024).toFixed(2)} MB (${stats.size.toLocaleString()} bytes)`);
  console.log(`📍 Location: ${process.cwd()}\\${OUTPUT_ZIP}`);
} else {
  console.error("❌ Failed to create zip archive.");
  process.exit(1);
}
console.log("==================================================");
