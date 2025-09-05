import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Layout } from './components/common/Layout';
import { SearchPage } from './pages/SearchPage';
import { CollectionPage } from './pages/CollectionPage';
import { ExhibitionPage } from './pages/ExhibitionPage';
import { SharedExhibitionPage } from './pages/SharedExhibitionPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { PWAInstallPrompt } from './components/common/PWAInstallPrompt';
import { OfflineIndicator } from './components/common/OfflineIndicator';

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<SearchPage />} />
          <Route path="/collection" element={<CollectionPage />} />
          <Route path="/exhibitions" element={<ExhibitionPage />} />
          <Route path="/exhibitions/:id" element={<ExhibitionPage />} />
          <Route path="/exhibitions/shared/:encodedData" element={<SharedExhibitionPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
        </Routes>
        <PWAInstallPrompt />
        <OfflineIndicator />
      </Layout>
    </Router>
  );
}

export default App;
