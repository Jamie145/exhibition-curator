import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Layout } from './components/common/Layout';
import { SearchPage } from './pages/SearchPage';
import { CollectionPage } from './pages/CollectionPage';
import { ExhibitionPage } from './pages/ExhibitionPage';

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<SearchPage />} />
          <Route path="/collection" element={<CollectionPage />} />
          <Route path="/exhibitions" element={<ExhibitionPage />} />
          <Route path="/exhibitions/:id" element={<ExhibitionPage />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
