import js from '@eslint/js';
import globals from 'globals';

// The files in src/ are joined into one script, so a name used in one file may be defined in another. The build's own check catches real typos.
export default [
  { ignores: ['dist/', 'vendor/', 'private/', 'node_modules/', 'test-results/', 'src/'] },
  js.configs.recommended,
  { languageOptions: { globals: { ...globals.node, ...globals.browser, ...globals.serviceworker } } },
];
