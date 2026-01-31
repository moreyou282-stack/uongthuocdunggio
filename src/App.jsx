import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Dashboard from './features/Dashboard';
import ManageMedications from './features/ManageMedications';
import HistoryLog from './features/HistoryLog';
import Navbar from './components/Navbar';
import './index.css';

function App() {
    return (
        <AppProvider>
            <Router>
                <div className="app-container">
                    <main>
                        <Routes>
                            <Route path="/" element={<Dashboard />} />
                            <Route path="/manage" element={<ManageMedications />} />
                            <Route path="/history" element={<HistoryLog />} />
                        </Routes>
                    </main>
                    <Navbar />
                </div>
            </Router>
        </AppProvider>
    );
}

export default App;
