import type { Preview } from '@storybook/react';
import ioniconsTtf from '@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/Ionicons.ttf';

if (typeof document !== 'undefined') {
  const styleId = 'apex-storybook-icon-fonts';
  if (!document.getElementById(styleId)) {
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `
      @font-face {
        font-family: 'ionicons';
        src: url(${JSON.stringify(ioniconsTtf)}) format('truetype');
        font-weight: normal;
        font-style: normal;
      }
    `;
    document.head.appendChild(style);
  }
}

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
