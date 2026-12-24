import { defineConfig } from "vitest/config";
import { paraglideVitePlugin } from "@inlang/paraglide-js";
import { holidayMdx } from "./build/holidayMdx";

export default defineConfig({
  plugins: [paraglideVitePlugin({ project: "./project.inlang" }), holidayMdx],
  test: {
    include: ["tests/**/*.test.ts"],
  },
});
