import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const backendEnv = path.join(rootDir, 'backend', '.env');
const isWin = process.platform === 'win32';
const npmCmd = isWin ? 'npm.cmd' : 'npm';

if (!fs.existsSync(backendEnv) && !process.env.MONGODB_URI) {
  console.error('\x1b[33m[WARN]\x1b[0m backend/.env not found. The API will require MONGODB_URI and JWT_SECRET.');
  console.error('       Create it in PowerShell with: Copy-Item backend\\.env.example backend\\.env\n');
}

const processes = [];

function start(name, color, args) {
  const child = spawn(npmCmd, args, {
    cwd: rootDir,
    stdio: ['ignore', 'pipe', 'pipe'],
    shell: isWin,
  });

  const prefix = `${color}[${name}]\x1b[0m `;
  const pipeLines = (stream, dest) => {
    let buffer = '';
    stream.on('data', (chunk) => {
      buffer += chunk.toString();
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() ?? '';
      for (const line of lines) {
        if (line.length > 0) dest.write(prefix + line + '\n');
      }
    });
    stream.on('end', () => {
      if (buffer.length > 0) dest.write(prefix + buffer + '\n');
    });
  };

  pipeLines(child.stdout, process.stdout);
  pipeLines(child.stderr, process.stderr);

  child.on('exit', (code) => {
    if (code && code !== 0) {
      process.stderr.write(`${prefix}exited with code ${code}\n`);
    }
  });

  processes.push(child);
  return child;
}

console.log('\x1b[32mStarting FootballHub (Backend API + Frontend Vite dev server)...\x1b[0m');
console.log('  Backend API:  http://localhost:5000 (Health: http://localhost:5000/api/health)');
console.log('  Frontend Web: http://localhost:5173\n');

start('API', '\x1b[32m', ['--prefix', 'backend', 'run', 'dev']);
start('WEB', '\x1b[36m', ['--prefix', 'frontend', 'run', 'dev']);

let shuttingDown = false;
function shutdown() {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log('\nStopping FootballHub dev servers...');
  for (const child of processes) {
    if (!child.pid) continue;
    try {
      if (isWin) {
        spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
      } else {
        child.kill('SIGTERM');
      }
    } catch {
      // ignore already exited
    }
  }
  setTimeout(() => process.exit(0), 500);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
