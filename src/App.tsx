import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Layout } from './components/common/Layout';
import { SearchPage } from './pages/SearchPage';

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<SearchPage />} />
          <Route path="/collection" element={<div className="p-8 text-center">Collection page coming soon...</div>} />
          <Route path="/exhibitions" element={<div className="p-8 text-center">Exhibitions page coming soon...</div>} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
