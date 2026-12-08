import { defineConfig } from "vite-plus";

const ignorePatterns = ["**/routeTree.gen.ts", "**/convex/_generated/**"];

export default defineConfig({
  fmt: { ignorePatterns },
  lint: {
    ignorePatterns,
    jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
    options: { typeAware: true, typeCheck: true },
  },
});
