module.exports = {
  roots: [
    '<rootDir>/test',
  ],
  transform: {
    '^.+\\.ts$': 'ts-jest',
  },
  testMatch: [
    "<rootDir>/test/**/test_*.{js,jsx,ts,tsx}",
  ],
  cacheDirectory: '<rootDir>/.jest-cache',
};
