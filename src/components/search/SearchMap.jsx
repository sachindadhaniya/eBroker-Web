import { validPoint } from './validPoint.mjs';
import React, { useEffect, useRef } from 'react';
import { CircleMarker, MapContainer, Polygon, TileLayer, Tooltip, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

function Results({ clusters, pins, onSelect, selectedPin, drawing, polygon, addVertex, onZoom, heatmap }) {
  const centered = useRef(false);
  const map = useMapEvents({
    zoomend: () => onZoom(map.getZoom()),
    click: ({ latlng }) => {
      if (drawing) addVertex({ lat: latlng.lat, lng: latlng.lng });
    },
  });

  useEffect(() => {
    const points = clusters.length ? clusters.map(c => c.center) : pins.map(p => p.position);
    if (points.length && !centered.current) {
      centered.current = true;
      map.fitBounds(points, { padding: [40, 40], maxZoom: 14 });
    }
  }, [clusters, pins, map]);

  return (
    <>
      {heatmap.map(({lat, lng, weight}, i) => (
        <CircleMarker key={i} center={{lat, lng}} radius={24} interactive={false}
          pathOptions={{ stroke: false, fillColor: weight > .6 ? '#dc2626' : '#f59e0b', fillOpacity: weight * .55 }} />
      ))}
      {polygon.length > 0 && <Polygon positions={polygon} interactive={false} />}
      {clusters.length ? clusters.map(cluster => (
        <CircleMarker key={cluster.cluster_id} center={cluster.center} radius={16}
          eventHandlers={{ click: () => map.setView(cluster.center, 14) }}>
          <Tooltip permanent direction="center">{cluster.count} · {cluster.price_label}</Tooltip>
        </CircleMarker>
      )) : pins.map(pin => (
        <CircleMarker key={pin.type + pin.id} center={pin.position} radius={10}
          pathOptions={{ color: selectedPin?.id === pin.id ? '#ea580c' : '#1d4ed8' }}
          eventHandlers={{ click: () => onSelect(pin) }}>
          <Tooltip permanent direction="top">{pin.price_label}</Tooltip>
        </CircleMarker>
      ))}
    </>
  );
}

export default function SearchMap(props) {
  const clusters = (props.clusters ?? []).filter(c => validPoint(c.center));
  const pins = (props.pins ?? []).filter(p => validPoint(p.position));
  const heatmap = (props.heatmap ?? []).filter(validPoint);
  const center = clusters[0]?.center ?? pins[0]?.position ?? heatmap[0];
  const viewport = center
    ? { center, zoom: props.zoom }
    : { bounds: [[-85, -180], [85, 180]] };
  const polygon = props.polygon ?? [];
  return (
    <MapContainer {...viewport} className="w-full h-full z-0">
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' />
      <Results {...props} clusters={clusters} pins={pins} heatmap={heatmap} polygon={polygon} />
    </MapContainer>
  );
}
