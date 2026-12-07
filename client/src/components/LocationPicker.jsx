import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useEffect } from 'react';

// Vite does not resolve Leaflet's default marker images, so use an inline SVG pin.
const pin = L.divIcon({
  className: '',
  html: '<svg width="28" height="36" viewBox="0 0 28 36"><path d="M14 0C6.3 0 0 6.2 0 13.8 0 24 14 36 14 36s14-12 14-22.2C28 6.2 21.7 0 14 0z" fill="#19E58B" stroke="#04210F" stroke-width="1.5"/><circle cx="14" cy="13.5" r="5" fill="#04210F"/></svg>',
  iconSize: [28, 36],
  iconAnchor: [14, 36],
});

function Clicker({ onChange }) {
  useMapEvents({ click: (e) => onChange({ lat: +e.latlng.lat.toFixed(6), lng: +e.latlng.lng.toFixed(6) }) });
  return null;
}
function Recenter({ value }) {
  const map = useMap();
  useEffect(() => { if (value) map.setView([value.lat, value.lng], Math.max(map.getZoom(), 14)); }, [value, map]);
  return null;
}

/** Click the map to drop a pickup pin. `value` = { lat, lng } | null */
export function LocationPicker({ value, onChange, height = 260 }) {
  const center = value ? [value.lat, value.lng] : [26.9124, 75.7873];
  return (
    <div className="overflow-hidden rounded-xl hairline" style={{ height }}>
      <MapContainer center={center} zoom={value ? 14 : 11} style={{ height: '100%', width: '100%' }} scrollWheelZoom={false}>
        <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <Clicker onChange={onChange} />
        <Recenter value={value} />
        {value && <Marker position={[value.lat, value.lng]} icon={pin} />}
      </MapContainer>
    </div>
  );
}

/** Read-only map with many pins (agent route view). */
export function PickupMap({ points, height = 300 }) {
  const valid = points.filter((p) => p.lat != null && p.lng != null);
  if (!valid.length) return null;
  const center = [valid[0].lat, valid[0].lng];
  return (
    <div className="overflow-hidden rounded-xl hairline" style={{ height }}>
      <MapContainer center={center} zoom={12} style={{ height: '100%', width: '100%' }} scrollWheelZoom={false}>
        <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {valid.map((p, i) => <Marker key={i} position={[p.lat, p.lng]} icon={pin} />)}
      </MapContainer>
    </div>
  );
}
