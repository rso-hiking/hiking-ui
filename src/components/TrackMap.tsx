import { MapContainer, Marker, Polyline, TileLayer } from 'react-leaflet'
import { LINE_COLOR, markerIcon, OSM_ATTRIBUTION, OSM_TILE_URL } from '../map'
import type { GeoPoint } from '../types/trail'

/** One trail's route: the track as a line and a pin at the start, zoomed so the whole track fits. */
export default function TrackMap({ track }: { track: GeoPoint[] }) {
  // Leaflet wants [lat, lon] pairs; our points have named fields, so the order is clear here.
  const positions = track.map((point): [number, number] => [point.lat, point.lon])
  // Can't happen with catalog data (an imported track needs 2+ points), but Leaflet would
  // crash on an empty bounds list, so guard anyway.
  if (positions.length === 0) return null

  return (
    // `bounds` replaces center + zoom: Leaflet picks the view that fits all these points.
    // Like center/zoom, it's only read when the map is created.
    <MapContainer bounds={positions} boundsOptions={{ padding: [30, 30] }} className="track-map">
      <TileLayer url={OSM_TILE_URL} attribution={OSM_ATTRIBUTION} />
      <Polyline positions={positions} pathOptions={{ color: LINE_COLOR, weight: 4 }} />
      <Marker position={positions[0]} icon={markerIcon} title="Izhodišče" />
    </MapContainer>
  )
}
