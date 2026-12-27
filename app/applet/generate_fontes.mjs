import fs from 'fs';
import path from 'path';

const rootDir = process.cwd();
const outputFile = path.join(rootDir, 'fontes_glorio.txt');

function getAllFiles(dirPath, arrayOfFiles = []) {
  if (!fs.existsSync(dirPath)) return arrayOfFiles;
  const files = fs.readdirSync(dirPath);
  files.forEach(file => {
    const fullPath = path.join(dirPath, file);
    if (fs.statSync(fullPath).isDirectory()) {
      if (!['node_modules', 'dist', '.git', '.aistudio'].includes(file)) {
        arrayOfFiles = getAllFiles(fullPath, arrayOfFiles);
      }
    } else {
      if (['.ts', '.tsx', '.js', '.mjs', '.css', '.json', '.html', '.rules'].some(ext => file.endsWith(ext) || file === 'firestore.rules')) {
        arrayOfFiles.push(path.relative(rootDir, fullPath));
      }
    }
  });
  return arrayOfFiles;
}

const rootFiles = ['server.ts', 'package.json', 'firestore.rules', 'vite.config.ts', 'tsconfig.json', 'metadata.json', 'index.html'];
const srcFiles = getAllFiles(path.join(rootDir, 'src'));
const allFiles = [...rootFiles.filter(f => fs.existsSync(path.join(rootDir, f))), ...srcFiles].sort();

let output = '';
for (const f of allFiles) {
  const fullPath = path.resolve(rootDir, f);
  if (fs.existsSync(fullPath)) {
    const content = fs.readFileSync(fullPath, 'utf8');
    output += `=== FILE: ${f} ===\n${content}\n\n`;
  }
}

fs.writeFileSync(outputFile, output, 'utf8');
console.log('fontes_glorio.txt generated successfully with', allFiles.length, 'files.');
