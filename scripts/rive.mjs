import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { copyFile, mkdir, readdir } from 'node:fs/promises';
import { homedir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const project = path.join(root, 'animations/study-companion');
const cliVersion = '1.8.0';
const binaryName = process.platform === 'win32' ? 'rive.exe' : 'rive';
const riveHome = process.env.RIVE_HOME || path.join(homedir(), '.rive');
const candidates = [
  process.env.RIVE_CLI,
  path.join(riveHome, 'versions', cliVersion, binaryName),
  path.join(riveHome, 'bin', binaryName),
].filter(Boolean);
const binary = candidates.find((candidate) => existsSync(candidate)) || 'rive';
const version = spawnSync(binary, ['--version'], { encoding: 'utf8', windowsHide: true });

if (version.error || version.status !== 0) {
  console.error('Rive CLI no está disponible. Consulta docs/animation-environment.md o configura RIVE_CLI con su ruta.');
  process.exit(1);
}
if (!new RegExp(`^rive ${cliVersion.replaceAll('.', '\\.')}\\s*$`).test(version.stdout.trim())) {
  console.error(`Este proyecto valida Rive CLI ${cliVersion}; se encontró ${version.stdout.trim()}. Usa RIVE_CLI para seleccionar la versión comprobada.`);
  process.exit(1);
}

const run = (args) => {
  const result = spawnSync(binary, args, { cwd: root, stdio: 'inherit', windowsHide: true });
  if (result.error) console.error(result.error.message);
  if (result.error || result.status !== 0) process.exit(result.status || 1);
};

const check = () => {
  run([project, '--verify', '--format=json']);
  run(['inspect', project, '--summary']);
};

// Scripted builds need signing before a web export; never publish implicitly.
async function hasScripts(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || entry.name === 'build') continue;
    const source = path.join(directory, entry.name);
    if (entry.isDirectory() && await hasScripts(source)) return true;
    if (entry.isFile() && /\.(luau|as)$/i.test(entry.name)) return true;
  }
  return false;
}

const [command = 'help', ...args] = process.argv.slice(2);
switch (command) {
  case 'check':
    check();
    break;
  case 'build':
    check();
    run([project, '--once', '--format=json']);
    break;
  case 'export': {
    if (await hasScripts(project)) {
      console.error('Hay scripts Rive. La exportación web requiere una compilación firmada; consulta docs/animation-environment.md. No se ha publicado ni copiado nada.');
      process.exit(1);
    }
    check();
    run([project, '--once', '--format=json']);
    const destination = path.join(root, 'public/animations/study-companion.riv');
    await mkdir(path.dirname(destination), { recursive: true });
    await copyFile(path.join(project, 'build/study-companion.riv'), destination);
    console.log(`Archivo preparado para el frontend: ${destination}`);
    break;
  }
  case 'preview':
    run([project, ...args]);
    break;
  case 'serve':
    run([project, '--headless-serve', '--serve=9640', ...args]);
    break;
  case 'snapshot':
    run([project, '--screenshot', '--advance=1', ...args]);
    break;
  case 'help':
    console.log('npm run rive -- <comando de Rive> | npm run rive:check | rive:build | rive:export | rive:preview | rive:serve | rive:snapshot');
    break;
  default:
    run([command, ...args]);
}
