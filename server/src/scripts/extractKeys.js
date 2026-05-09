// Extract all t('...') keys from the codebase
const fs = require('fs');
const path = require('path');

function findFiles(dir, ext) {
  let results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory() && entry.name !== 'node_modules') {
      results = results.concat(findFiles(fullPath, ext));
    } else if (ext.some(e => entry.name.endsWith(e))) {
      results.push(fullPath);
    }
  }
  return results;
}

const srcDir = path.join(__dirname, '..', '..', '..', 'client', 'src');
const files = findFiles(srcDir, ['.tsx', '.ts']);
const keys = new Set();
const regex = /t\('([a-z][a-z0-9_]*)'\)/g;

for (const file of files) {
  const content = fs.readFileSync(file, 'utf8');
  let match;
  while ((match = regex.exec(content)) !== null) {
    keys.add(match[1]);
  }
}

const sorted = [...keys].sort();
console.log(`Found ${sorted.length} unique translation keys:\n`);
sorted.forEach(k => console.log(k));
