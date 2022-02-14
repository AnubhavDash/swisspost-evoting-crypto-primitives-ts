export default {
	preset: 'ts-jest',
	testEnvironment: 'node',
	moduleNameMapper: {
		"crypto-primitives/(.*)": "<rootDir>/src/$1",
		"crypto-primitives-test/(.*)": "<rootDir>/test/$1",
		"vjsc/(.*)": "<rootDir>/vendor/vjsc/$1"
	},
	coveragePathIgnorePatterns: ['<rootDir>/vendor'],
};