module.exports = {
  preset: '@react-native/jest-preset',
  // The first render in a file also loads and compiles React Native's parts. Without a cache, on
  // GitHub's machines, that alone can take longer than the usual 5 seconds.
  testTimeout: 30_000,
  setupFiles: ['<rootDir>/jest.setup.js'],
  moduleNameMapper: {
    '\\.(png|webp|mp4)$': '<rootDir>/__mocks__/fileMock.js',
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|@react-navigation|react-native-.*)/)',
  ],
};
