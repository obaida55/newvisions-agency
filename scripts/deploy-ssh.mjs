import { Client } from "ssh2";
import fs from "fs";
import path from "path";
import { execSync } from "child_process";
import dotenv from "dotenv";

dotenv.config({ path: ".env.deploy" });

let privateKey = undefined;
if (process.env.SSH_KEY_PATH && fs.existsSync(process.env.SSH_KEY_PATH)) {
  privateKey = fs.readFileSync(process.env.SSH_KEY_PATH);
}

const SSH_CONFIG = {
  host: process.env.SSH_HOST || "178.16.136.55",
  port: parseInt(process.env.SSH_PORT || "65002", 10),
  username: process.env.SSH_USER || "u956831493",
  password: process.env.SSH_PASSWORD,
  privateKey,
  tryKeyboard: true,
  keepaliveInterval: 10000,
  keepaliveCountMax: 10,
  readyTimeout: 30000,
};

const ARCHIVE_FILE = "deploy-bundle.tar.gz";

// Check if credentials are set
if (!SSH_CONFIG.password && !SSH_CONFIG.privateKey) {
  console.error("❌ ERROR: Neither SSH_PASSWORD nor SSH_KEY_PATH is set in .env.deploy");
  process.exit(1);
}

function runRemoteCommand(conn, cmd) {
  return new Promise((resolve, reject) => {
    conn.exec(cmd, (err, stream) => {
      if (err) return reject(err);
      let stdout = "";
      let stderr = "";
      stream.on("data", (d) => {
        const text = d.toString();
        stdout += text;
        process.stdout.write(text);
      });
      stream.stderr.on("data", (d) => {
        const text = d.toString();
        stderr += text;
        process.stderr.write(text);
      });
      stream.on("close", (code) => {
        resolve({ code, stdout, stderr });
      });
    });
  });
}

function uploadFile(conn, localPath, remotePath) {
  return new Promise((resolve, reject) => {
    conn.sftp((err, sftp) => {
      if (err) return reject(err);
      console.log(`📤 Uploading ${path.basename(localPath)} -> ${remotePath}...`);
      const readStream = fs.createReadStream(localPath);
      const writeStream = sftp.createWriteStream(remotePath);

      writeStream.on("close", () => {
        console.log(`✅ Upload complete: ${remotePath}`);
        resolve();
      });
      writeStream.on("error", (e) => reject(e));
      readStream.pipe(writeStream);
    });
  });
}

async function createProjectArchive() {
  console.log("\n🔨 [STEP 1/4] Building Next.js production bundle locally first...");
  execSync("npm.cmd run build", { stdio: "inherit" });

  console.log("\n📦 [STEP 2/4] Packaging deployment bundle with pre-built .next...");
  if (fs.existsSync(ARCHIVE_FILE)) {
    fs.unlinkSync(ARCHIVE_FILE);
  }
  
  // Use bsdtar/tar built into Windows - INCLUDES .next, excludes node_modules, .git, db, uploads
  execSync(
    `tar.exe -czf "${ARCHIVE_FILE}" --exclude="node_modules" --exclude=".git" --exclude=".env.deploy" --exclude="*.log" --exclude="${ARCHIVE_FILE}" --exclude="prisma/dev.db*" --exclude="public/uploads" .`,
    { stdio: "inherit" }
  );

  const stats = fs.statSync(ARCHIVE_FILE);
  console.log(`✅ Bundle created with pre-built .next: ${(stats.size / 1024 / 1024).toFixed(2)} MB`);
}

async function main() {
  const isCheckOnly = process.argv.includes("--check");

  console.log("==================================================");
  console.log("🚀 NEW VISION AGENCY - HOSTINGER SSH DEPLOYMENT");
  console.log("==================================================");
  console.log(`Host: ${SSH_CONFIG.host}:${SSH_CONFIG.port}`);
  console.log(`User: ${SSH_CONFIG.username}`);
  console.log(`Target Domain: newvisions-agency.com`);
  console.log(`Mode: ${isCheckOnly ? "Environment Discovery & Health Check" : "Full Production Deployment"}`);
  console.log("--------------------------------------------------");

  // Build archive LOCALLY FIRST before opening SSH connection so connection never idles!
  if (!isCheckOnly) {
    await createProjectArchive();
  }

  console.log("\n⚡ [STEP 3/4] Connecting to Hostinger server via SSH...");
  const conn = new Client();

  conn.on("keyboard-interactive", (name, instructions, instructionsLang, prompts, finish) => {
    finish(prompts.map(() => SSH_CONFIG.password));
  });

  conn.on("error", (err) => {
    console.error("\n❌ SSH Connection Failed:", err.message);
  });

  conn.on("ready", async () => {
    console.log("✅ SSH Connection verified successfully!\n");

    try {
      // 1. Environment Discovery
      console.log("🔍 Checking server environment...");
      await runRemoteCommand(conn, "whoami && pwd && uname -s -m");
      
      console.log("\n📦 Checking Node.js & npm versions on server...");
      const nodePathProbe = `
        export PATH=/opt/alt/alt-nodejs20/root/usr/bin:$PATH
        echo "Node: $(node -v)"
        echo "NPM: $(npm -v)"
      `;
      await runRemoteCommand(conn, nodePathProbe);

      const remoteAppDir = "/home/u956831493/domains/newvisions-agency.com/public_html";
      console.log(`\n🎯 Target Application Directory: ${remoteAppDir}`);

      if (isCheckOnly) {
        console.log("\n✅ Health check complete. Run `npm run deploy` to deploy.");
        conn.end();
        return;
      }

      // 2. Production Database & Uploads Protection Check
      console.log("\n🛡️ Verifying Production Data Protection status...");
      const checkDbCmd = `[ -f "${remoteAppDir}/prisma/dev.db" ] && echo "EXISTS" || echo "NOT_FOUND"`;
      const dbCheckRes = await runRemoteCommand(conn, checkDbCmd);
      const isDbExisting = dbCheckRes.stdout.includes("EXISTS");

      if (isDbExisting) {
        console.log("🔒 [PROTECTED] Production database (prisma/dev.db) already exists on server.");
        console.log("   -> SKIPPING database overwrite to protect live articles, projects, and leads!");
      } else {
        console.log("🆕 [FIRST DEPLOY] Initializing production database with local seed schema...");
      }

      const checkUploadsCmd = `[ -d "${remoteAppDir}/public/uploads" ] && echo "EXISTS" || echo "NOT_FOUND"`;
      const uploadsCheckRes = await runRemoteCommand(conn, checkUploadsCmd);
      const isUploadsExisting = uploadsCheckRes.stdout.includes("EXISTS");

      if (isUploadsExisting) {
        console.log("🔒 [PROTECTED] Production uploads directory already exists on server.");
        console.log("   -> SKIPPING uploads overwrite to protect client uploaded media!");
      }

      // 3. Ensure Remote Directory Exists & Remove default placeholder
      console.log(`\n📁 Preparing remote directory at ${remoteAppDir}...`);
      await runRemoteCommand(conn, `mkdir -p "${remoteAppDir}/prisma" "${remoteAppDir}/public/uploads" && rm -f "${remoteAppDir}/default.php"`);

      // 4. Upload Bundle
      console.log("\n📤 Uploading pre-built bundle to server...");
      const remoteArchive = `${remoteAppDir}/${ARCHIVE_FILE}`;
      await uploadFile(conn, ARCHIVE_FILE, remoteArchive);

      // 5. Extract Bundle Remotely
      console.log("\n📦 Extracting deployment bundle on server...");
      await runRemoteCommand(conn, `cd "${remoteAppDir}" && tar -xzf ${ARCHIVE_FILE} && rm -f ${ARCHIVE_FILE}`);

      // 6. First-time DB upload if not existing
      if (!isDbExisting && fs.existsSync("prisma/dev.db")) {
        console.log("\n📤 First deployment: Uploading initial prisma/dev.db...");
        await uploadFile(conn, "prisma/dev.db", `${remoteAppDir}/prisma/dev.db`);
      }

      // 7. First-time uploads copy if not existing
      if (!isUploadsExisting && fs.existsSync("public/uploads")) {
        console.log("\n📤 First deployment: Uploading initial public/uploads media...");
        const localUploads = fs.readdirSync("public/uploads");
        for (const f of localUploads) {
          const lPath = path.join("public/uploads", f);
          if (fs.statSync(lPath).isFile()) {
            await uploadFile(conn, lPath, `${remoteAppDir}/public/uploads/${f}`);
          }
        }
      }

      // 8. Remote Dependencies & Prisma & Daemon Start
      console.log("\n⚙️ [STEP 4/4] Installing dependencies, generating Linux Prisma engine, and starting daemon...");
      const buildCmd = `
        cd "${remoteAppDir}"
        export PATH=/opt/alt/alt-nodejs20/root/usr/bin:$HOME/.local/bin:$PATH
        echo "Active Node: $(node -v)"
        echo "Active NPM: $(npm -v)"
        
        # Install production runtime dependencies
        npm install --omit=dev --legacy-peer-deps
        
        # Generate Linux x86_64 Prisma Client (pinned to 5.22.0 to match schema)
        npx prisma@5.22.0 generate
        
        # Configure LiteSpeed Reverse Proxy in .htaccess
        cat << 'HTACCESS' > .htaccess
# Next.js LiteSpeed Reverse Proxy for newvisions-agency.com
RewriteEngine On
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule ^(.*)$ http://127.0.0.1:3000/$1 [P,L]
RequestHeader set X-Forwarded-Proto "https"
HTACCESS

        # Cleanup any lingering heavy PM2 processes and start lightweight Next.js daemon
        echo "🔄 Starting lightweight application daemon on port 3000..."
        pm2 kill 2>/dev/null || true
        pkill -f "next" 2>/dev/null || true
        
        export UV_THREADPOOL_SIZE=2
        nohup /opt/alt/alt-nodejs20/root/usr/bin/node ./node_modules/.bin/next start -p 3000 > nextjs.log 2>&1 &
        
        sleep 4
        echo "Checking process list:"
        ps aux | grep -E "next|node" | grep -v grep | head -n 5
      `;
      await runRemoteCommand(conn, buildCmd);

      console.log("\n==================================================");
      console.log("🎉 DEPLOYMENT FINISHED SUCCESSFULLY!");
      console.log("🌐 Live URL: https://newvisions-agency.com");
      console.log("==================================================");
    } catch (err) {
      console.error("\n❌ Deployment error occurred:", err);
    } finally {
      // Clean up local bundle
      if (fs.existsSync(ARCHIVE_FILE)) {
        fs.unlinkSync(ARCHIVE_FILE);
      }
      conn.end();
    }
  }).connect(SSH_CONFIG);
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
