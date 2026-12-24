// The files in src/ share one scope, so they are checked together: every name used must exist, every name defined must be used.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Linter } from 'eslint';
import globals from 'globals';

const dir = fileURLToPath(new URL('../src/', import.meta.url)),
  files = fs
    .readdirSync(dir)
    .filter(f => f.endsWith('.js'))
    .sort(),
  starts = [];
let code = '';
for (const f of files) {
  starts.push([code.split('\n').length, f]);
  code += fs.readFileSync(dir + f, 'utf8') + '\n';
}
const found = new Linter().verify(code, {
  languageOptions: { sourceType: 'module', globals: globals.browser },
  rules: {
    'no-undef': 2,
    'no-unused-vars': [2, { args: 'none', caughtErrors: 'none' }],
    'no-redeclare': 2,
    'no-dupe-keys': 2,
    'no-unreachable': 2,
  },
});
for (const m of found) {
  const [line, f] = starts.findLast(([n]) => n <= m.line);
  console.log(`src/${f}:${m.line - line + 1} ${m.message}`);
}
process.exit(found.length ? 1 : 0);
