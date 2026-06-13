import { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';
import type { MapMarker, Region } from '../types';

type MapWebViewProps = {
  markers: MapMarker[];
  center: Pick<Region, 'latitude' | 'longitude'>;
  onMarkerPress?: (login: string) => void;
};

const buildMapHtml = (markers: MapMarker[], center: Pick<Region, 'latitude' | 'longitude'>) => {
  const escapedMarkers = JSON.stringify(markers).replace(/</g, '\\u003c');

  return `
<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <style>
    html, body, #map {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
      background: #e8eef9;
    }
    .leaflet-container {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    }
  </style>
</head>
<body>
  <div id="map"></div>

  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <script>
    const markers = ${escapedMarkers};
    const map = L.map('map', { zoomControl: true });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    const bounds = [];

    for (const markerData of markers) {
      const marker = L.marker([markerData.latitude, markerData.longitude]).addTo(map);
      marker.bindPopup('<strong>' + markerData.title + '</strong><br />' + markerData.subtitle);

      if (markerData.login && window.ReactNativeWebView) {
        marker.on('click', () => {
          window.ReactNativeWebView.postMessage(JSON.stringify({
            type: 'openProfile',
            login: markerData.login,
          }));
        });
      }

      bounds.push([markerData.latitude, markerData.longitude]);
    }

    if (bounds.length === 1) {
      map.setView(bounds[0], 13);
    } else if (bounds.length > 1) {
      map.fitBounds(bounds, { padding: [28, 28] });
    } else {
      map.setView([${center.latitude}, ${center.longitude}], 13);
    }
  </script>
</body>
</html>`;
};

export function MapWebView({ markers, center, onMarkerPress }: MapWebViewProps) {
  const html = useMemo(() => buildMapHtml(markers, center), [markers, center]);

  return (
    <WebView
      source={{ html }}
      style={styles.map}
      originWhitelist={['*']}
      javaScriptEnabled
      domStorageEnabled
      startInLoadingState
      onMessage={(event) => {
        if (!onMarkerPress) {
          return;
        }

        try {
          const payload = JSON.parse(event.nativeEvent.data) as {
            type?: string;
            login?: string;
          };

          if (payload.type === 'openProfile' && payload.login) {
            onMarkerPress(payload.login);
          }
        } catch {
          // Ignore malformed messages from the embedded web map.
        }
      }}
    />
  );
}

const styles = StyleSheet.create({
  map: {
    ...StyleSheet.absoluteFillObject,
  },
});