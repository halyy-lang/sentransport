import LigneBus from './LigneBus';

function App() {
  return (
    <div>
      <h1>SenTransport</h1>

      <LigneBus numero="15" depart="Parcelles" arrivee="Plateau" arrets={14} />
      <LigneBus numero="7" depart="Guediawaye" arrivee="Place Obel" arrets={18} />
    </div>
  );
}

export default App;