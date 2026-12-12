module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    // zod 4 uses `export * as ns from`, which Metro's preset doesn't transform.
    '@babel/plugin-transform-export-namespace-from',
    ['inline-import', { extensions: ['.sql'] }],
    [
      'module-resolver',
      {
        root: ['./'],
        alias: { '@': './src' },
        extensions: ['.ios.js', '.android.js', '.js', '.ts', '.tsx', '.json'],
      },
    ],
  ],
};
