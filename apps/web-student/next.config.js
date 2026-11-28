/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@mindspace/ui", "@mindspace/types", "@mindspace/utils", "@mindspace/sdk"],
  experimental: {
    turbo: {
      resolveAlias: {
        "@mindspace/ui": "./packages/ui/src/index.ts",
        "@mindspace/types": "./packages/types/src/index.ts",
        "@mindspace/utils": "./packages/utils/src/index.ts",
        "@mindspace/sdk": "./packages/sdk/src/index.ts",
      },
    },
  },
};

module.exports = nextConfig;
