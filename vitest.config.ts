import { defineConfig } from "vitest/config";
import { holidayMdx } from "./build/holidayMdx";

export default defineConfig({
  plugins: [holidayMdx],
  test: {
    include: ["tests/**/*.test.ts"],
  },
});
