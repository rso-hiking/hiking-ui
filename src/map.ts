import { icon, type LatLngExpression } from 'leaflet'
// Leaflet's own CSS (map tiles, controls, popups). Imported here once for every map.
import 'leaflet/dist/leaflet.css'
import markerIconUrl from 'leaflet/dist/images/marker-icon.png'
import markerIcon2xUrl from 'leaflet/dist/images/marker-icon-2x.png'
import markerShadowUrl from 'leaflet/dist/images/marker-shadow.png'

// Settings shared by all our maps (TrailMap: all trails, TrackMap: one trail's route).

// Leaflet finds its default marker images through a path in its CSS, which breaks once Vite
// bundles and renames the files (markers would be invisible in the built app). So we import
// the images ourselves (Vite gives us their final URLs) and build the icon explicitly.
// The sizes are Leaflet's defaults for these images.
export const markerIcon = icon({
  iconUrl: markerIconUrl,
  iconRetinaUrl: markerIcon2xUrl,
  shadowUrl: markerShadowUrl,
  iconSize: [25, 41],
  iconAnchor: [12, 41], // the tip of the pin sits on the coordinate
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
})

// Roughly the middle of Slovenia; zoom 8 shows the whole country.
export const SLOVENIA_CENTER: LatLngExpression = [46.12, 14.82]

// OpenStreetMap tiles: free, but the credit line is required by their licence.
export const OSM_TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
export const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'

// Colour of our own lines on the map (search circle, track): light blue, easy to see on OSM tiles.
export const LINE_COLOR = '#3399ff'
