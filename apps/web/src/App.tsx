import { Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { SwipePage } from './pages/SwipePage';
import { HomePage } from './pages/HomePage';
import { FavoritesPage } from './pages/FavoritesPage';
import { DocumentPage } from './pages/DocumentPage';

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<SwipePage />} />
        <Route path="/liste" element={<HomePage />} />
        <Route path="/favoris" element={<FavoritesPage />} />
        <Route path="/document/:id" element={<DocumentPage />} />
      </Routes>
    </Layout>
  );
}

export default App;
