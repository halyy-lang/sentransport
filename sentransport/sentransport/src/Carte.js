import { useState, useEffect } from 'react';
import {
MapContainer,
TileLayer,
Marker,
Popup,
useMap
} from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './Carte.css';

// Corriger les icônes Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
iconRetinaUrl:
'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
iconUrl:
'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
shadowUrl:
'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const iconeProche = new L.Icon({
iconUrl:
'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
shadowUrl:
'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
iconSize: [25, 41],
iconAnchor: [12, 41]
});

function BoutonCentrer({ position }) {
const map = useMap();

return (
<button
onClick={() => {
if (position) {
map.setView(position, 15);
}
}}
>
Centrer sur ma position
</button>
);
}

// Calculer la distance entre 2 points GPS
function calculerDistance(lat1, lon1, lat2, lon2) {
const R = 6371;

const dLat = (lat2 - lat1) * Math.PI / 180;
const dLon = (lon2 - lon1) * Math.PI / 180;

const a =
Math.sin(dLat / 2) * Math.sin(dLat / 2) +
Math.cos(lat1 * Math.PI / 180) *
Math.cos(lat2 * Math.PI / 180) *
Math.sin(dLon / 2) * Math.sin(dLon / 2);

const c = 2 * Math.atan2(
Math.sqrt(a),
Math.sqrt(1 - a)
);

return R * c;
}

function Carte() {
const [arrets, setArrets] = useState([]);
const [positionUtilisateur, setPositionUtilisateur] = useState(null);
const [arretProche, setArretProche] = useState(null);
const [arretsProches, setArretsProches] = useState([]);

const DAKAR = [14.6928, -17.4467];

useEffect(() => {
fetch("http://localhost:5000/arrets")
.then(r => r.json())
.then(data => setArrets(data))
.catch(err =>
console.error("Erreur arrêts :", err)
);
}, []);

useEffect(() => {
if (navigator.geolocation) {
navigator.geolocation.getCurrentPosition(
pos => {
setPositionUtilisateur([
pos.coords.latitude,
pos.coords.longitude
]);
},
() => console.log("Géolocalisation refusée")
);
}
}, []);

useEffect(() => {
  if (positionUtilisateur && arrets.length > 0) {

    const distances = arrets.map(a => ({
      ...a,
      distance: calculerDistance(
        positionUtilisateur[0],
        positionUtilisateur[1],
        a.lat,
        a.lon
      )
    }));

    distances.sort((a, b) => a.distance - b.distance);

    setArretProche(distances[0]);
    setArretsProches(distances.slice(0, 3));
  }
}, [positionUtilisateur, arrets]);

return (
<div className="carte-container">
<h2 className="carte-titre">
Carte des arrêts
</h2>

  {arretProche && (
    <p className="arret-proche">
      Arrêt le plus proche :
      <strong> {arretProche.nom}</strong>
      {" "}
      ({arretProche.distance.toFixed(1)} km)
    </p>
  )}
{arretsProches.length > 0 && (
  <div>
    <h3>3 arrêts les plus proches</h3>
    <ul>
      {arretsProches.map(a => (
        <li key={a.id}>
          {a.nom} ({a.distance.toFixed(1)} km)
        </li>
      ))}
    </ul>
  </div>
)}

<MapContainer center={DAKAR} zoom={13} className="carte"></MapContainer>
  <MapContainer
    center={DAKAR}
    zoom={13}
    className="carte"
  >
    <TileLayer
      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      attribution="&copy; OpenStreetMap"
    />

    <BoutonCentrer
      position={positionUtilisateur}
    />

    {arrets.map(a => (
      <Marker
        key={a.id}
        position={[a.lat, a.lon]}
        icon={
          arretProche &&
          a.id === arretProche.id
            ? iconeProche
            : new L.Icon.Default()
        }
      >
        <Popup>
          <strong>{a.nom}</strong>
          <br />
          Lignes : {a.lignes.join(", ")}
        </Popup>
      </Marker>
    ))}

    {positionUtilisateur && (
      <Marker position={positionUtilisateur}>
        <Popup>
          Vous êtes ici
        </Popup>
      </Marker>
    )}
  </MapContainer>
</div>

);
}

export default Carte;