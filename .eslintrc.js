const offlineMessage = 'Noirly Gym is fully offline: no network APIs are allowed in app code.';

module.exports = {
  root: true,
  extends: '@react-native',
  ignorePatterns: [
    'node_modules/',
    'android/',
    'ios/',
    'coverage/',
    'src/db/migrations/',
    'src/data/*.generated.*',
  ],
  rules: {
    'no-restricted-globals': [
      'error',
      { name: 'fetch', message: offlineMessage },
      { name: 'XMLHttpRequest', message: offlineMessage },
      { name: 'WebSocket', message: offlineMessage },
      { name: 'EventSource', message: offlineMessage },
    ],
    'react-native/no-inline-styles': 'off',
    // React Navigation's headerRight/headerLeft take render functions by design.
    'react/no-unstable-nested-components': ['warn', { allowAsProps: true }],
    '@typescript-eslint/no-unused-vars': [
      'error',
      { argsIgnorePattern: '^_', varsIgnorePattern: '^_', ignoreRestSiblings: true },
    ],
  },
  overrides: [
    {
      files: ['scripts/**/*.{js,mjs,ts}', '*.config.js', '.eslintrc.js'],
      env: { node: true, es2022: true },
      parserOptions: { sourceType: 'module', ecmaVersion: 2022, requireConfigFile: false },
      rules: { 'no-restricted-globals': 'off' },
    },
    {
      files: ['**/__tests__/**', 'jest.setup.js', 'test/**'],
      env: { jest: true },
    },
  ],
};
