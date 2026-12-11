import { useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

export interface MapPoint {
  id: string;
  lat: number;
  lng: number;
  title?: string;
  description?: string;
  color?: string;
}

function FitPoints({ points }: { points: MapPoint[] }) {
  const map = useMap();
  const key = points.map((p) => p.id).join(',');
  useEffect(() => {
    if (points.length === 0) return;
    if (points.length === 1) {
      map.setView([points[0].lat, points[0].lng], 13);
      return;
    }
    const bounds = L.latLngBounds(points.map((p) => [p.lat, p.lng] as [number, number]));
    map.fitBounds(bounds.pad(0.25));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return null;
}

function Recenter({ center, zoom, signal }: { center?: [number, number]; zoom: number; signal: number }) {
  const map = useMap();
  useEffect(() => {
    if (center && signal > 0) {
      map.flyTo(center, zoom, { duration: 0.8 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signal]);
  return null;
}

export default function MapView({
  points,
  center,
  zoom = 13,
  onOpen,
  className,
  recenterSignal = 0,
  fit = false,
}: {
  points: MapPoint[];
  center?: [number, number];
  zoom?: number;
  onOpen?: (id: string) => void;
  className?: string;
  recenterSignal?: number;
  fit?: boolean;
}) {
  const resolvedCenter: [number, number] =
    center || (points[0] ? [points[0].lat, points[0].lng] : [20, 0]);

  return (
    <MapContainer
      center={resolvedCenter}
      zoom={center ? zoom : points.length ? 11 : 2}
      className={className}
      scrollWheelZoom
      attributionControl
    >
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
      />
      {center && <Recenter center={center} zoom={zoom} signal={recenterSignal} />}
      {!center && fit && <FitPoints points={points} />}
      {points.map((p) => {
        const isMe = p.id.startsWith('me-');
        return (
          <CircleMarker
            key={p.id}
            center={[p.lat, p.lng]}
            radius={isMe ? 8 : 9}
            pathOptions={{
              color: '#ffffff',
              weight: 2,
              fillColor: p.color || '#EC8FA3',
              fillOpacity: 1,
            }}
          >
            <Popup>
              <div className="min-w-[140px]">
                <p className="text-sm font-semibold">{p.title || (isMe ? 'You are here' : 'Untitled memory')}</p>
                {p.description && <p className="mt-0.5 text-xs opacity-70">{p.description}</p>}
                {onOpen && !isMe && (
                  <button
                    onClick={() => onOpen(p.id)}
                    className="mt-2 text-xs font-semibold"
                    style={{ color: '#EC8FA3' }}
                  >
                    Open memory →
                  </button>
                )}
              </div>
            </Popup>
          </CircleMarker>
        );
      })}
    </MapContainer>
  );
}
