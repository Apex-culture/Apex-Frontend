import type { Preview } from '@storybook/react';

const preview: Preview = {
  parameters: {
    backgrounds: {
      default: 'Parchment Cream',
      values: [
        { name: 'Parchment Cream', value: '#FAF6E9' },
        { name: 'Warm White', value: '#FFFDF5' },
        { name: 'Deep Green', value: '#183F32' },
      ],
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
};

export default preview;
