module.exports = {
  preset: '@react-native/jest-preset',
  setupFiles: ['<rootDir>/jest.setup.js'],
  moduleNameMapper: {
    '\\.(png|webp|mp4)$': '<rootDir>/__mocks__/fileMock.js',
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|@react-navigation|react-native-.*|@shopify/flash-list|@bryllim/workout-guide|@op-engineering|@dr.pogodin|drizzle-orm|i18next|nitro-core|react-native-nitro-modules|react-native-mmkv|react-i18next)/)',
  ],
  testPathIgnorePatterns: ['/node_modules/', '/e2e/'],
};
