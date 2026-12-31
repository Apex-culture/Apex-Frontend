import type { Region } from '@apex/shared';

export interface RealMapVillagePin {
  id: string;
  slug: string;
  name: string;
  category: string;
  province: string;
  district: string;
  region: Region;
  lat: number;
  lng: number;
  heroImage: string;
  isVerified?: boolean;
  postCount?: number;
}

export interface RealCraftMapHandle {
  zoomIn: () => void;
  zoomOut: () => void;
  resetView: () => void;
  focusVillage: (id: string) => void;
}

export interface RealCraftMapProps {
  villages: RealMapVillagePin[];
  selectedId: string | null;
  region: 'Tất cả' | Region;
  selectedProvince: string | null;
  focusCenter?: [number, number] | null;
  focusPoints?: Array<[number, number]>;
  regionBounds?: [[number, number], [number, number]] | null;
  isDark: boolean;
  lockBounds?: boolean;
  showRouteLine?: boolean;
  onSelectVillage: (id: string) => void;
}

export const REGION_GEO_BOUNDS: Record<
  Region,
  [[number, number], [number, number]]
> = {
  'Miền Bắc': [
    [20.2, 102.8],
    [23.2, 107.9],
  ],
  'Miền Trung': [
    [11.8, 106.2],
    [19.5, 109.5],
  ],
  'Miền Nam': [
    [8.6, 104.2],
    [12.1, 107.6],
  ],
};

export const REGION_BOUNDS: Record<
  'Tất cả' | Region,
  { center: [number, number]; zoom: number }
> = {
  'Tất cả': { center: [15.8, 108.8], zoom: 5 },
  'Miền Bắc': { center: [21.5, 105.5], zoom: 7 },
  'Miền Trung': { center: [15.5, 107.8], zoom: 6 },
  'Miền Nam': { center: [10.3, 105.8], zoom: 7 },
};

export function buildLeafletHtml(): string {
  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <style>
    * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
    html, body, #map {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
      overflow: hidden;
      background: #F4EFE0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }
    body.dark, body.dark #map { background: #141F1B; }
    .leaflet-tile-pane {
      filter: saturate(0.62) sepia(0.1) brightness(1.03);
    }
    body.dark .leaflet-tile-pane {
      filter: invert(90%) hue-rotate(180deg) saturate(0.55) brightness(92%) contrast(92%);
    }
    .leaflet-control-attribution {
      font-size: 9px !important;
      background: rgba(255, 253, 245, 0.72) !important;
      color: #5E6E64 !important;
      padding: 1px 5px !important;
      border-top-left-radius: 6px;
    }
    body.dark .leaflet-control-attribution {
      background: rgba(20, 31, 27, 0.75) !important;
      color: #9FB1A6 !important;
    }
    .apex-pin-wrap {
      display: flex;
      flex-direction: column;
      align-items: center;
      transform: translate(-50%, -50%);
      cursor: pointer;
    }
    .apex-pin-dot {
      position: relative;
      width: 18px;
      height: 18px;
      border-radius: 50%;
      border: 2.5px solid #FFFDF5;
      background: #D6B85A;
      box-shadow: 0 2px 6px rgba(24, 63, 50, 0.35);
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform 0.16s ease, background 0.16s ease;
    }
    .apex-pin-dot::after {
      content: '';
      width: 5px;
      height: 5px;
      border-radius: 50%;
      background: #FFFDF5;
    }
    .apex-pin-dot.region-north {
      background: #17634B;
    }
    .apex-pin-dot.region-central {
      background: #D97706;
    }
    .apex-pin-dot.region-south {
      background: #2563EB;
    }
    .apex-pin-dot.active {
      width: 24px;
      height: 24px;
      border-color: #FFFDF5;
      box-shadow: 0 0 0 6px rgba(23, 99, 75, 0.24), 0 3px 10px rgba(24, 63, 50, 0.42);
    }
    .apex-pin-dot.region-central.active {
      box-shadow: 0 0 0 6px rgba(217, 119, 6, 0.26), 0 3px 10px rgba(24, 63, 50, 0.42);
    }
    .apex-pin-dot.region-south.active {
      box-shadow: 0 0 0 6px rgba(37, 99, 235, 0.26), 0 3px 10px rgba(24, 63, 50, 0.42);
    }
    .apex-pin-dot.active::after {
      width: 7px;
      height: 7px;
    }
    .apex-pin-count {
      position: absolute;
      top: -4px;
      right: -4px;
      min-width: 16px;
      height: 16px;
      border-radius: 8px;
      background: #17634B;
      color: #FFFDF5;
      border: 1.5px solid #FFFDF5;
      font-size: 9px;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0 3px;
    }
    .apex-pin-label {
      margin-top: 2px;
      padding: 1.5px 6px;
      border-radius: 999px;
      background: rgba(255, 253, 245, 0.94);
      border: 1px solid #D6B85A;
      color: #183F32;
      font-size: 9.5px;
      font-weight: 700;
      white-space: nowrap;
      max-width: 108px;
      overflow: hidden;
      text-overflow: ellipsis;
      box-shadow: 0 2px 5px rgba(24, 63, 50, 0.16);
    }
    .apex-pin-label.region-north { border-color: #17634B; color: #17634B; }
    .apex-pin-label.region-central { border-color: #D97706; color: #B45309; }
    .apex-pin-label.region-south { border-color: #2563EB; color: #1D4ED8; }
    .apex-pin-label.active.region-north {
      background: #17634B;
      border-color: #FFFDF5;
      color: #FFFDF5;
    }
    .apex-pin-label.active.region-central {
      background: #D97706;
      border-color: #FFFDF5;
      color: #FFFDF5;
    }
    .apex-pin-label.active.region-south {
      background: #2563EB;
      border-color: #FFFDF5;
      color: #FFFDF5;
    }
    .apex-island-wrap {
      display: flex;
      flex-direction: column;
      align-items: center;
      transform: translate(-50%, -50%);
      pointer-events: none;
    }
    .apex-island-star {
      width: 14px;
      height: 14px;
      border-radius: 50%;
      background: #C0392B;
      border: 2px solid #FFFDF5;
      box-shadow: 0 2px 5px rgba(24, 63, 50, 0.28);
      display: flex;
      align-items: center;
      justify-content: center;
      color: #FACC15;
      font-size: 8px;
      line-height: 1;
    }
    .apex-island-label {
      margin-top: 2px;
      padding: 2px 7px;
      border-radius: 999px;
      background: rgba(255, 253, 245, 0.92);
      border: 1px solid #C0392B;
      color: #991B1B;
      font-size: 9px;
      font-weight: 700;
      white-space: nowrap;
      text-align: center;
      line-height: 1.25;
      box-shadow: 0 2px 5px rgba(24, 63, 50, 0.14);
    }
    .apex-island-sub {
      display: block;
      font-size: 7.5px;
      font-weight: 600;
      color: #6B7B72;
    }
  </style>
</head>
<body>
  <div id="map"></div>
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <script>
    (function () {
      var VIETNAM_BOUNDS = L.latLngBounds([[7.0, 101.5], [24.0, 117.5]]);
      var map = L.map('map', {
        center: [15.8, 108.8],
        zoom: 5,
        minZoom: 5,
        maxZoom: 18,
        zoomSnap: 0.25,
        zoomDelta: 0.5,
        maxBounds: VIETNAM_BOUNDS,
        maxBoundsViscosity: 1.0,
        zoomControl: false,
        tap: true
      });
      var currentLockBounds = false;
      var activeAreaBounds = null;

      var baseTiles = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
        {
          maxZoom: 18,
          attribution: '&copy; Esri, OpenStreetMap contributors'
        }
      );

      var currentIsDark = false;
      baseTiles.addTo(map);

      var markersLayer = L.layerGroup().addTo(map);
      var routeLayer = L.layerGroup().addTo(map);
      var sovereigntyLayer = L.layerGroup().addTo(map);
      var currentVillages = [];
      var currentSelectedId = null;

      function renderSovereigntyArchipelagos() {
        sovereigntyLayer.clearLayers();
        var islands = [
          {
            name: 'Quần đảo Hoàng Sa',
            sub: 'TP. Đà Nẵng · Việt Nam',
            lat: 16.53,
            lng: 111.95
          },
          {
            name: 'Quần đảo Trường Sa',
            sub: 'Tỉnh Khánh Hòa · Việt Nam',
            lat: 9.95,
            lng: 114.35
          }
        ];

        islands.forEach(function (isl) {
          var html =
            '<div class="apex-island-wrap">' +
              '<div class="apex-island-star">&#9733;</div>' +
              '<div class="apex-island-label">' +
                escapeHtml(isl.name) +
                '<span class="apex-island-sub">' + escapeHtml(isl.sub) + '</span>' +
              '</div>' +
            '</div>';

          var icon = L.divIcon({
            className: '',
            html: html,
            iconSize: [0, 0],
            iconAnchor: [0, 0]
          });

          L.marker([isl.lat, isl.lng], {
            icon: icon,
            interactive: false,
            zIndexOffset: 5
          }).addTo(sovereigntyLayer);
        });
      }

      renderSovereigntyArchipelagos();

      function sendToHost(payload) {
        var msg = JSON.stringify(payload);
        if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
          window.ReactNativeWebView.postMessage(msg);
        } else if (window.parent && window.parent !== window) {
          window.parent.postMessage(msg, '*');
        }
      }

      function escapeHtml(str) {
        return String(str || '')
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;');
      }

      function shortLabel(name) {
        var cleaned = String(name || '').replace(/^Làng\\s+/i, '');
        return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
      }

      function regionClass(regionName) {
        if (regionName === 'Miền Trung') return 'region-central';
        if (regionName === 'Miền Nam') return 'region-south';
        return 'region-north';
      }

      function renderMarkers(villages, selectedId) {
        markersLayer.clearLayers();
        currentVillages = villages || [];
        currentSelectedId = selectedId || null;

        currentVillages.forEach(function (v) {
          var lat = Number(v.lat);
          var lng = Number(v.lng);
          if (!isFinite(lat) || !isFinite(lng)) return;
          var isActive = v.id === currentSelectedId;
          var rCls = regionClass(v.region);

          var labelHtml =
            '<div class="apex-pin-label ' + rCls + (isActive ? ' active' : '') + '">' +
              escapeHtml(shortLabel(v.name)) +
            '</div>';

          var html =
            '<div class="apex-pin-wrap">' +
              '<div class="apex-pin-dot ' + rCls + (isActive ? ' active' : '') + '"></div>' +
              labelHtml +
            '</div>';

          var icon = L.divIcon({
            className: '',
            html: html,
            iconSize: [0, 0],
            iconAnchor: [0, 0]
          });

          var marker = L.marker([lat, lng], {
            icon: icon,
            zIndexOffset: isActive ? 1000 : 10
          });

          marker.on('click', function () {
            sendToHost({ type: 'SELECT_VILLAGE', id: v.id });
          });

          marker.addTo(markersLayer);
        });
      }

      function renderRouteLine(villages, showRouteLine) {
        routeLayer.clearLayers();
        if (!showRouteLine || !Array.isArray(villages) || villages.length < 2) {
          return;
        }
        var coords = villages
          .map(function (v) {
            return [Number(v.lat), Number(v.lng)];
          })
          .filter(function (pt) {
            return isFinite(pt[0]) && isFinite(pt[1]);
          });
        if (coords.length < 2) return;
        L.polyline(coords, {
          color: '#17634B',
          weight: 3.5,
          opacity: 0.85,
          dashArray: '7, 7'
        }).addTo(routeLayer);
      }

      function applyBoundsLock(shouldLock) {
        currentLockBounds = Boolean(shouldLock);
        if (!currentLockBounds) {
          map.setMaxBounds(VIETNAM_BOUNDS);
          map.setMinZoom(5);
          return;
        }
        var targetBounds = activeAreaBounds || map.getBounds().pad(0.15);
        map.setMaxBounds(targetBounds);
        var minZ = Math.max(5, Math.min(13, map.getBoundsZoom(targetBounds, true)));
        map.setMinZoom(minZ);
      }

      function fitToVillages(villages, fallbackCenter, fallbackZoom, animateFlag) {
        var useAnim = animateFlag !== false;
        var valid = (villages || [])
          .map(function (v) {
            return { lat: Number(v.lat), lng: Number(v.lng) };
          })
          .filter(function (v) {
            return isFinite(v.lat) && isFinite(v.lng);
          });
        if (valid.length === 0) {
          activeAreaBounds = null;
          map.setView(fallbackCenter, fallbackZoom, { animate: useAnim });
          return;
        }
        if (valid.length === 1) {
          var singleLatLng = L.latLng(valid[0].lat, valid[0].lng);
          activeAreaBounds = singleLatLng.toBounds(22000);
          map.setView([valid[0].lat, valid[0].lng], 12, { animate: useAnim });
          return;
        }
        var points = valid.map(function (v) { return [v.lat, v.lng]; });
        var bounds = L.latLngBounds(points);
        activeAreaBounds = bounds.pad(0.25);
        map.fitBounds(bounds, { padding: [44, 44], maxZoom: 12, animate: useAnim });
      }

      function handleCommand(raw) {
        var data = typeof raw === 'string' ? JSON.parse(raw) : raw;
        if (!data || !data.type) return;

        if (data.type === 'SET_THEME') {
          var nextDark = Boolean(data.isDark);
          if (nextDark !== currentIsDark) {
            currentIsDark = nextDark;
            if (nextDark) {
              document.body.classList.add('dark');
            } else {
              document.body.classList.remove('dark');
            }
          }
        } else if (data.type === 'SET_STATE') {
          renderMarkers(data.villages, data.selectedId);
          renderRouteLine(data.villages, Boolean(data.showRouteLine));
          if (data.fitBounds) {
            // Always unlock bounds before panning/zooming to a new region/province
            map.setMaxBounds(VIETNAM_BOUNDS);
            map.setMinZoom(5);
            var shouldAnimate = !data.lockBounds;
            if (Array.isArray(data.focusCenter) && data.focusCenter.length === 2) {
              var fc = L.latLng(data.focusCenter[0], data.focusCenter[1]);
              activeAreaBounds = fc.toBounds(45000);
              map.setView(data.focusCenter, 10, { animate: shouldAnimate });
            } else if (Array.isArray(data.focusPoints) && data.focusPoints.length > 0) {
              var fitTarget = data.focusPoints.map(function (pt) { return { lat: pt[0], lng: pt[1] }; });
              fitToVillages(fitTarget, data.fallbackCenter || [15.8, 108.8], data.fallbackZoom || 5, shouldAnimate);
            } else if (Array.isArray(data.regionBounds) && data.regionBounds.length === 2) {
              var rb = L.latLngBounds(data.regionBounds);
              activeAreaBounds = rb.pad(0.08);
              map.fitBounds(rb, { padding: [24, 24], animate: shouldAnimate });
            } else {
              fitToVillages(data.villages, data.fallbackCenter || [15.8, 108.8], data.fallbackZoom || 5, shouldAnimate);
            }
          }
          if (typeof data.lockBounds === 'boolean') {
            var lockVal = data.lockBounds;
            setTimeout(function () {
              applyBoundsLock(lockVal);
            }, 60);
          }
        } else if (data.type === 'SET_LOCK') {
          applyBoundsLock(Boolean(data.lockBounds));
        } else if (data.type === 'FOCUS_VILLAGE') {
          var target = currentVillages.find(function (v) { return v.id === data.id; });
          if (target) {
            map.flyTo([target.lat, target.lng], Math.max(map.getZoom(), 12), { duration: 0.55 });
          }
        } else if (data.type === 'ZOOM_IN') {
          map.zoomIn();
        } else if (data.type === 'ZOOM_OUT') {
          map.zoomOut();
        } else if (data.type === 'RESET_VIEW') {
          map.setMaxBounds(VIETNAM_BOUNDS);
          map.setMinZoom(5);
          if (Array.isArray(data.regionBounds) && data.regionBounds.length === 2) {
            var resetRb = L.latLngBounds(data.regionBounds);
            activeAreaBounds = resetRb.pad(0.08);
            map.fitBounds(resetRb, { padding: [24, 24], animate: true });
            if (currentLockBounds) applyBoundsLock(true);
          } else {
            fitToVillages(currentVillages, data.fallbackCenter || [15.8, 108.8], data.fallbackZoom || 5);
          }
        }
      }

      window.__APEX_MAP_CMD__ = handleCommand;
      map.on('zoomend', function () {
        if (currentVillages.length > 0) {
          renderMarkers(currentVillages, currentSelectedId);
        }
      });
      window.addEventListener('message', function (event) {
        try {
          handleCommand(event.data);
        } catch (e) {}
      });

      sendToHost({ type: 'MAP_READY' });
    })();
  </script>
</body>
</html>`;
}
