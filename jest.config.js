module.exports = {
  preset: '@react-native/jest-preset',
  setupFiles: ['<rootDir>/jest.setup.js'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '\\.png$': '<rootDir>/__mocks__/fileMock.js',
  },
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|@react-navigation|react-native-.*|@shopify/flash-list|@bryllim/workout-guide|@op-engineering|@dr.pogodin|drizzle-orm|i18next|nitro-core|react-native-nitro-modules|react-native-mmkv|react-i18next)/)',
  ],
  testPathIgnorePatterns: ['/node_modules/', '/e2e/'],
};
