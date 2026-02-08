import './App.css';
import { HexGrid } from './components/HexGrid';
import { Sidebar } from './components/Sidebar';
import { Toolbar } from './components/Toolbar';

function App() {
  return (
    <div className="app">
      <Toolbar />
      <div className="main-content">
        <HexGrid />
        <Sidebar />
      </div>
    </div>
  );
}

export default App;
