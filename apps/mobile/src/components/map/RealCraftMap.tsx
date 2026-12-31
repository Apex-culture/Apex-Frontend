import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import {
  buildLeafletHtml,
  REGION_BOUNDS,
  REGION_GEO_BOUNDS,
  type RealCraftMapHandle,
  type RealCraftMapProps,
} from './leafletMapHtml';

export type { RealCraftMapHandle, RealMapVillagePin } from './leafletMapHtml';

const NativeWebView = WebView as unknown as React.ComponentType<
  Record<string, unknown>
>;

export const RealCraftMap = forwardRef<RealCraftMapHandle, RealCraftMapProps>(
  function RealCraftMap(
    {
      villages,
      selectedId,
      region,
      selectedProvince,
      focusCenter = null,
      focusPoints,
      isDark,
      lockBounds = false,
      showRouteLine = false,
      onSelectVillage,
    },
    ref
  ) {
    const webViewRef = useRef<{ injectJavaScript: (s: string) => void } | null>(
      null
    );
    const [mapReady, setMapReady] = useState(false);
    const prevScopeKeyRef = useRef<string>('');
    const html = useMemo(() => buildLeafletHtml(), []);

    const postCommand = (payload: Record<string, unknown>) => {
      const escaped = JSON.stringify(JSON.stringify(payload));
      webViewRef.current?.injectJavaScript(
        `window.__APEX_MAP_CMD__ && window.__APEX_MAP_CMD__(${escaped}); true;`
      );
    };

    useImperativeHandle(ref, () => ({
      zoomIn: () => postCommand({ type: 'ZOOM_IN' }),
      zoomOut: () => postCommand({ type: 'ZOOM_OUT' }),
      resetView: () => {
        const fallback = REGION_BOUNDS[region] ?? REGION_BOUNDS['Tất cả'];
        postCommand({
          type: 'RESET_VIEW',
          regionBounds:
            region !== 'Tất cả' && !selectedProvince
              ? REGION_GEO_BOUNDS[region]
              : null,
          fallbackCenter: fallback.center,
          fallbackZoom: fallback.zoom,
        });
      },
      focusVillage: (id: string) =>
        postCommand({ type: 'FOCUS_VILLAGE', id }),
    }));

    useEffect(() => {
      if (!mapReady) return;
      postCommand({ type: 'SET_THEME', isDark });
    }, [mapReady, isDark]);

    useEffect(() => {
      if (!mapReady) return;
      postCommand({ type: 'SET_LOCK', lockBounds });
    }, [mapReady, lockBounds]);

    useEffect(() => {
      if (!mapReady) return;
      const scopeKey = `${region}__${selectedProvince ?? ''}__${villages.length}`;
      const shouldFit = prevScopeKeyRef.current !== scopeKey;
      prevScopeKeyRef.current = scopeKey;
      const fallback = REGION_BOUNDS[region] ?? REGION_BOUNDS['Tất cả'];

      const regionBounds =
        region !== 'Tất cả' && !selectedProvince
          ? REGION_GEO_BOUNDS[region]
          : null;

      postCommand({
        type: 'SET_STATE',
        villages,
        selectedId,
        showRouteLine: Boolean(showRouteLine),
        fitBounds: shouldFit,
        focusCenter,
        focusPoints,
        regionBounds,
        lockBounds,
        fallbackCenter: fallback.center,
        fallbackZoom: fallback.zoom,
      });
    }, [mapReady, villages, selectedId, region, selectedProvince, focusCenter, focusPoints, lockBounds, showRouteLine]);

    const handleNativeMessage = (event: WebViewMessageEvent) => {
      try {
        const data = JSON.parse(event.nativeEvent.data);
        if (data?.type === 'MAP_READY') {
          setMapReady(true);
        } else if (data?.type === 'SELECT_VILLAGE' && data.id) {
          onSelectVillage(data.id);
        }
      } catch {
        // Ignore malformed messages
      }
    };

    return (
      <View style={styles.container}>
        <NativeWebView
          ref={webViewRef}
          source={{ html }}
          style={styles.webview}
          onMessage={handleNativeMessage}
          javaScriptEnabled
          domStorageEnabled
          originWhitelist={['*']}
          scrollEnabled={false}
          nestedScrollEnabled
          bounces={false}
          showsHorizontalScrollIndicator={false}
          showsVerticalScrollIndicator={false}
        />
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  webview: {
    flex: 1,
    backgroundColor: 'transparent',
  },
});
