// @ts-check
import eslint from '@eslint/js';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';
import eslintPluginPrettierRecommended from 'eslint-plugin-prettier/recommended';
import globals from 'globals';

export default defineConfig(
  { ignores: ['dist/**', 'coverage/**', 'eslint.config.mjs'] },
  eslint.configs.recommended,
  tseslint.configs.recommendedTypeChecked,
  eslintPluginPrettierRecommended,
  {
    languageOptions: {
      globals: { ...globals.node, ...globals.jest },
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  {
    rules: {
      // Company rule: use the Nest Logger, never console.*
      'no-console': 'error',
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-floating-promises': 'warn',
      // allows `const { _id, __v, ...rest } = obj` to drop fields
      '@typescript-eslint/no-unused-vars': ['error', { ignoreRestSiblings: true }],
      complexity: ['warn', 15],
      'max-lines': ['warn', 400],
    },
  },
  {
    // Tests: `expect(mock.method).toHaveBeenCalled()` is the normal Jest style,
    // and the mocked methods never use `this`, so this rule only adds noise here.
    files: ['**/*.spec.ts', 'test/**/*.ts'],
    rules: { '@typescript-eslint/unbound-method': 'off' },
  },
  {
    // Phase 1 exercises: console.log is fine here (never in src/)
    files: ['scratch/**/*.ts'],
    rules: { 'no-console': 'off' },
  },
);
