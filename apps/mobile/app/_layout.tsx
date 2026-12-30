import '../global.css';
import React, { useEffect } from 'react';
import { Platform } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { MobileStoreProvider } from '@/services/MobileStoreContext';
import { QueryProvider } from '@/services/query/QueryProvider';
import { AuthRequiredModal } from '@/components/ui/AuthRequiredModal';
import { GlobalToast } from '@/components/ui/GlobalToast';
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
      <GlobalToast />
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
        input, textarea, select {
          outline: none !important;
        }
        input:focus, textarea:focus, select:focus, [role="textbox"]:focus {
          outline: none !important;
          outline-width: 0 !important;
          box-shadow: none !important;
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
