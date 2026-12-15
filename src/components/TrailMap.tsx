import { Circle, MapContainer, Marker, Popup, TileLayer, useMapEvents } from 'react-leaflet'
import { Link } from 'react-router'
import { LINE_COLOR, markerIcon, OSM_ATTRIBUTION, OSM_TILE_URL, SLOVENIA_CENTER } from '../map'
import type { GeoPoint, NearPoint, Trail } from '../types/trail'

interface Props {
  trails: Trail[]
  /** The "near a point" search area, drawn as a circle. */
  near?: NearPoint
  /** Called with the clicked spot when the user clicks the map (clicks on markers don't count). */
  onPick?: (point: GeoPoint) => void
}

export default function TrailMap({ trails, near, onPick }: Props) {
  return (
    <MapContainer center={SLOVENIA_CENTER} zoom={8} className="trail-map">
      <TileLayer url={OSM_TILE_URL} attribution={OSM_ATTRIBUTION} />
      {onPick && <ClickListener onPick={onPick} />}
      {near && (
        // Leaflet's radius is in metres.
        <Circle
          center={[near.lat, near.lon]}
          radius={near.radiusKm * 1000}
          pathOptions={{ color: LINE_COLOR }}
        />
      )}
      {trails.map((trail) => (
        // Leaflet wants [lat, lon]; the API gives named fields, so the order can't get mixed up.
        <Marker
          key={trail.id}
          position={[trail.startPoint.lat, trail.startPoint.lon]}
          icon={markerIcon}
        >
          <Popup>
            <strong>{trail.name}</strong>
            <br />
            {trail.lengthKm} km, {trail.ascentM} m vzpona
            <br />
            {/* react-leaflet renders popup content with React, so a router Link works here */}
            <Link to={`/poti/${trail.id}`}>Podrobnosti</Link>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  )
}

/** Listens for clicks on the map. react-leaflet's hooks only work inside <MapContainer>, so
 * this is a tiny component that renders nothing and only registers the listener. */
function ClickListener({ onPick }: { onPick: (point: GeoPoint) => void }) {
  useMapEvents({
    click(event) {
      // Leaflet calls longitude "lng"; our API and types call it "lon".
      onPick({ lat: event.latlng.lat, lon: event.latlng.lng })
    },
  })
  return null
}
