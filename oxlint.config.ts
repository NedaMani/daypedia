import { defineConfig } from '@fullstacksjs/oxlint-config'

export default defineConfig({
  // Strict community preset (base, TypeScript, import, promise, regexp…)
  // plus the modules this stack actually uses.
  modules: {
    vitest: true,
    tailwind: { entryPoint: 'app/assets/css/main.css' },
  },
  plugins: ['vue'],
  options: {
    strict: true,
    typeAware: true,
    esm: true,
  },
  ignorePatterns: ['.nuxt/**', '.output/**', 'node_modules/**'],
  overrides: [
    {
      // Generated shadcn-vue registry code (index <-> component re-exports);
      // the cycle/extension rules would otherwise reject the upstream pattern.
      files: ['app/components/ui/**/*.ts', 'app/components/ui/**/*.vue'],
      rules: {
        'import/no-cycle': 'off',
        'import/extensions': 'off',
      },
    },
    {
      files: ['tests/**/*.ts'],
      rules: {
        'vitest/no-conditional-expect': 'off',
      },
    },
  ],
})
