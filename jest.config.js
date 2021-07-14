module.exports = {
	preset: 'ts-jest',
	testEnvironment: 'node',
	moduleNameMapper: {
		"crypto-primitives/(.*)": "<rootDir>/src/$1",
		"crypto-primitives-test/(.*)": "<rootDir>/test/$1"
	}
};