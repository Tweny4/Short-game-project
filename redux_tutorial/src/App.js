import './App.css';
import ArrowKeys from './components/arrow-keys/arrow-keys';
import MapBase from './components/mapBase/map-base';
import GameLoop from './components/gameloop';

function App() {
  return (
    <div className="App">
      <div className="Header">
        <h3>
          My aplication
        </h3>
        <h4>
          Turcu Antonio
        </h4>
        
      </div>
      <div className="Body">
        <GameLoop/>
        <MapBase/>
        <ArrowKeys/>
      </div>
    </div>
  );
}

export default App;
