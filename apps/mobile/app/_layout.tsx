import '../global.css';
import React, { useEffect } from 'react';
import { Platform } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { MobileStoreProvider } from '@/services/MobileStoreContext';
import { QueryProvider } from '@/services/query/QueryProvider';
import { AuthRequiredModal } from '@/components/ui/AuthRequiredModal';
import { useAppTheme } from '@/theme/useAppTheme';

function RootNavigator() {
  const theme = useAppTheme();

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    document.body.style.backgroundColor = theme.webBackdrop;
    const root = document.getElementById('root');
    if (root) {
      root.style.backgroundColor = theme.webBackdrop;
    }
  }, [theme.webBackdrop]);

  return (
    <>
      <StatusBar style={theme.isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.surface },
        }}
      />
      <AuthRequiredModal />
    </>
  );
}

export default function RootLayout() {
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const fontId = 'apex-vietnamese-google-fonts';
    if (!document.getElementById(fontId)) {
      const link = document.createElement('link');
      link.id = fontId;
      link.rel = 'stylesheet';
      link.href =
        'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Noto+Serif:ital,wght@0,600;0,700;1,600&family=Playfair+Display:ital,wght@0,600;0,700;1,600&display=swap';
      document.head.appendChild(link);
    }
    const styleId = 'apex-web-base-style';
    let style = document.getElementById(styleId) as HTMLStyleElement | null;
    if (!style) {
      style = document.createElement('style');
      style.id = styleId;
      document.head.appendChild(style);
    }
    style.textContent = `
        html, body, #root {
          background-color: #EDE6D3;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif !important;
          -webkit-font-smoothing: antialiased;
        }
        #root textarea {
          overflow-y: auto;
        }
        #root textarea::-webkit-scrollbar {
          width: 4px;
          height: 4px;
        }
        #root textarea::-webkit-scrollbar-button {
          display: none !important;
          width: 0 !important;
          height: 0 !important;
        }
        #root textarea::-webkit-scrollbar-track {
          background: transparent;
        }
        #root textarea::-webkit-scrollbar-thumb {
          background: transparent;
          border-radius: 999px;
        }
        #root textarea:hover::-webkit-scrollbar-thumb,
        #root textarea:active::-webkit-scrollbar-thumb {
          background: rgba(24, 63, 50, 0.24);
        }
        @supports not selector(::-webkit-scrollbar) {
          #root textarea {
            scrollbar-width: thin;
            scrollbar-color: transparent transparent;
          }
          #root textarea:hover,
          #root textarea:active {
            scrollbar-color: rgba(24, 63, 50, 0.24) transparent;
          }
        }
      `;
  }, []);

  return (
    <SafeAreaProvider>
      <QueryProvider>
        <MobileStoreProvider>
          <RootNavigator />
        </MobileStoreProvider>
      </QueryProvider>
    </SafeAreaProvider>
  );
}
