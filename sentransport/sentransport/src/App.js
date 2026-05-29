import { useState, useEffect } from 'react';
import './App.css';
import Header from './header';
import Recherche from './recherche';
import ListeLignes from './ListeLignes';
import DetailLigne from './DetailLigne';
import Footer from './footer';
import Carte from './Carte';

function App() {
const [recherche, setRecherche] = useState("");
const [ligneSelectionnee, setLigneSelectionnee] = useState(null);
const [nbRecherches, setNbRecherches] = useState(0);
const [lignes, setLignes] = useState([]);
const [chargement, setChargement] = useState(true);
const [erreur, setErreur] = useState(null);

function chargerLignes() {
setChargement(true);

fetch("http://localhost:5000/lignes")
  .then(response => {
    if (!response.ok) {
      throw new Error("Erreur serveur : " + response.status);
    }
    return response.json();
  })
  .then(data => {
    setLignes(data);
    setChargement(false);
  })
  .catch(error => {
    setErreur(error.message);
    setChargement(false);
  });

}

useEffect(() => {
chargerLignes();
}, []);

async function handleClickLigne(ligne) {
if (ligneSelectionnee && ligneSelectionnee.id === ligne.id) {
setLigneSelectionnee(null);
} else {
try {
const response = await fetch(
"http://localhost:5000/lignes/${ligne.id}"
);

    const detail = await response.json();

    setLigneSelectionnee(detail);
  } catch (error) {
    console.error(error);
  }
}

}

const lignesFiltrees = lignes.filter(
(l) =>
l.depart.toLowerCase().includes(recherche.toLowerCase()) ||
l.arrivee.toLowerCase().includes(recherche.toLowerCase()) ||
l.numero.includes(recherche)
);

if (chargement) {
return (
<div className="App">
<Header />
<main className="contenu">
<p className="message-chargement">
Chargement des lignes...
</p>
</main>
</div>
);
}

if (erreur) {
return (
<div className="App">
<Header />
<main className="contenu">
<div className="message-erreur">
<p>Impossible de charger les lignes.</p>
<p className="erreur-detail">{erreur}</p>
<p>Vérifiez que le serveur Flask est lancé (python app.py).</p>
</div>
</main>
</div>
);
}

return (
<div className="App">
<Header />

  <p>
    Vous avez effectué {nbRecherches} recherche(s)
  </p>

  <main className="contenu">
    <Recherche
      valeur={recherche}
      onChange={(valeur) => {
        setRecherche(valeur);
        setNbRecherches(nbRecherches + 1);
      }}
    />

    <button onClick={chargerLignes}>
      Recharger
    </button>

    <button onClick={() => setRecherche("")}>
      Effacer
    </button>

    <p className="resultat-recherche">
      {lignesFiltrees.length} lignes trouvées
    </p>

    {lignesFiltrees.length === 0 && (
      <p>Aucune ligne trouvée</p>
    )}

    <ListeLignes
      lignes={lignesFiltrees}
      onLigneClick={handleClickLigne}
    />

    {ligneSelectionnee && (
      <DetailLigne ligne={ligneSelectionnee} />
    )}

    <Carte />
  </main>

  <Footer />
</div>

);
}

export default App;