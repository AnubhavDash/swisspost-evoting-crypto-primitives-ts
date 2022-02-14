import config from "./jest.config";

// noinspection JSUnusedGlobalSymbols
export default {
  ...config,
  testEnvironment: "jest-bench/environment",
  testEnvironmentOptions: {
    testEnvironment: "jest-environment-node",
  },
  testRegex: "((\\.|/)bench)\\.[jt]sx?$",
  reporters: ["default", "jest-bench/reporter"],
};