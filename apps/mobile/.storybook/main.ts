import type { StorybookConfig } from '@storybook/react-vite';
import react from '@vitejs/plugin-react';
import { transformWithEsbuild } from 'vite';
import path from 'path';

const config: StorybookConfig = {
  stories: ['../src/components/ui/**/*.stories.@(ts|tsx)'],
  addons: ['@storybook/addon-essentials'],
  framework: {
    name: '@storybook/react-vite',
    options: {},
  },
  viteFinal: async (viteConfig) => {
    viteConfig.plugins = viteConfig.plugins || [];
    viteConfig.plugins.push(
      {
        name: 'expo-vector-icons-jsx',
        enforce: 'pre',
        async transform(code, id) {
          if (id.includes('@expo/vector-icons') && id.endsWith('.js')) {
            return transformWithEsbuild(code, id, { loader: 'jsx' });
          }
          return null;
        },
      },
      react({ jsxRuntime: 'automatic' })
    );

    viteConfig.resolve = viteConfig.resolve || {};
    viteConfig.resolve.alias = {
      ...(viteConfig.resolve.alias || {}),
      'react-native': path.resolve(__dirname, './react-native-shim.ts'),
      'expo-font': path.resolve(__dirname, './expo-font-shim.ts'),
      'expo-modules-core': path.resolve(
        __dirname,
        './expo-modules-core-shim.ts'
      ),
      '@react-native/assets-registry/registry': path.resolve(
        __dirname,
        './assets-registry-shim.ts'
      ),
      '@': path.resolve(__dirname, '../src'),
      '@apex/shared': path.resolve(__dirname, '../../../packages/shared/src'),
    };
    viteConfig.resolve.extensions = [
      '.web.tsx',
      '.web.ts',
      '.web.js',
      '.tsx',
      '.ts',
      '.jsx',
      '.js',
    ];

    viteConfig.define = {
      ...(viteConfig.define || {}),
      __DEV__: JSON.stringify(true),
      'process.env.EXPO_OS': JSON.stringify('web'),
    };

    viteConfig.optimizeDeps = viteConfig.optimizeDeps || {};
    viteConfig.optimizeDeps.esbuildOptions = {
      ...(viteConfig.optimizeDeps.esbuildOptions || {}),
      resolveExtensions: [
        '.web.tsx',
        '.web.ts',
        '.web.js',
        '.tsx',
        '.ts',
        '.jsx',
        '.js',
      ],
      loader: {
        '.js': 'jsx',
      },
    };

    return viteConfig;
  },
};

export default config;
