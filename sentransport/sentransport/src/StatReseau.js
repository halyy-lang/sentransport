function StatReseau({ lignes }) {

const totalLignes = lignes.length;

const totalArrets =
lignes.reduce((somme, ligne) => somme + ligne.arrets, 0);

const maxArrets =
lignes.reduce((max, ligne) =>
ligne.arrets > max.arrets ? ligne : max
);

return (
<div>
<h2>Statistiques</h2>

<p>Total lignes : {totalLignes}</p>

<p>Total arrêts : {totalArrets}</p>

<p>
Plus longue ligne :
{maxArrets.numero}
({maxArrets.arrets} arrêts)
</p>

</div>
);
}

export default StatReseau;