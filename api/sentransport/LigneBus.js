function LigneBus({ numero, depart, arrivee, arrets }) {
  return (
    <div>
      <h3>Ligne {numero}</h3>
      <p>{depart} → {arrivee}</p>
      <p>{arrets} arrêts</p>
    </div>
  );
}

export default LigneBus;