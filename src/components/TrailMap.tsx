import { icon, type LatLngExpression } from 'leaflet'
import 'leaflet/dist/leaflet.css'
import markerIconUrl from 'leaflet/dist/images/marker-icon.png'
import markerIcon2xUrl from 'leaflet/dist/images/marker-icon-2x.png'
import markerShadowUrl from 'leaflet/dist/images/marker-shadow.png'
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet'
import type { Trail } from '../types/trail'

// Leaflet finds its default marker images through a path in its CSS, which breaks once Vite
// bundles and renames the files (markers would be invisible in the built app). So we import
// the images ourselves (Vite gives us their final URLs) and build the icon explicitly.
// The sizes are Leaflet's defaults for these images.
const markerIcon = icon({
  iconUrl: markerIconUrl,
  iconRetinaUrl: markerIcon2xUrl,
  shadowUrl: markerShadowUrl,
  iconSize: [25, 41],
  iconAnchor: [12, 41], // the tip of the pin sits on the coordinate
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
})

// Roughly the middle of Slovenia; zoom 8 shows the whole country.
const SLOVENIA_CENTER: LatLngExpression = [46.12, 14.82]

export default function TrailMap({ trails }: { trails: Trail[] }) {
  return (
    <MapContainer center={SLOVENIA_CENTER} zoom={8} className="trail-map">
      {/* OpenStreetMap tiles: free, but the credit line is required by their licence. */}
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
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
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  )
}
