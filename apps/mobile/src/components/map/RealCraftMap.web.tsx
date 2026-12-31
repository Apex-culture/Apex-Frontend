import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import { StyleSheet, View } from 'react-native';
import {
  buildLeafletHtml,
  REGION_BOUNDS,
  REGION_GEO_BOUNDS,
  type RealCraftMapHandle,
  type RealCraftMapProps,
} from './leafletMapHtml';

export type { RealCraftMapHandle, RealMapVillagePin } from './leafletMapHtml';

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
    const iframeRef = useRef<HTMLIFrameElement | null>(null);
    const [mapReady, setMapReady] = useState(false);
    const prevScopeKeyRef = useRef<string>('');
    const html = useMemo(() => buildLeafletHtml(), []);

    const postCommand = (payload: Record<string, unknown>) => {
      iframeRef.current?.contentWindow?.postMessage(JSON.stringify(payload), '*');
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

    useEffect(() => {
      const handleWebMessage = (event: MessageEvent) => {
        try {
          const data =
            typeof event.data === 'string'
              ? JSON.parse(event.data)
              : event.data;
          if (data?.type === 'MAP_READY') {
            setMapReady(true);
          } else if (data?.type === 'SELECT_VILLAGE' && data.id) {
            onSelectVillage(data.id);
          }
        } catch {
          // Ignore unrelated postMessage payloads
        }
      };
      window.addEventListener('message', handleWebMessage);
      return () => window.removeEventListener('message', handleWebMessage);
    }, [onSelectVillage]);

    return (
      <View style={styles.container}>
        <iframe
          ref={(el) => {
            iframeRef.current = el;
          }}
          srcDoc={html}
          style={{ width: '100%', height: '100%', border: 'none' }}
          title="Bản đồ làng nghề Việt Nam"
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
});
