'use strict';

const js = require('@eslint/js');
const globals = require('globals');

module.exports = [
  {
    ignores: ['dist/', 'web/assets/tinycon.min.js', 'web/assets/ansi_up.js'],
  },
  js.configs.recommended,
  {
    files: ['**/*.js'],
    languageOptions: { sourceType: 'commonjs', globals: globals.node },
  },
  {
    files: ['test/**/*.js'],
    languageOptions: { globals: globals.mocha },
  },
  {
    files: ['web/assets/**/*.js'],
    languageOptions: { sourceType: 'script', globals: globals.browser },
  },
];
