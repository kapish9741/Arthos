import { lazy, Suspense, type ReactNode } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import NotFound from './pages/NotFound';
import TokenomiLayout from './components/TokenomiLayout';
import ProtectedRoute from './components/ProtectedRoute';
import { Skeleton } from './components/Loader';

// Every page is split out of the main bundle: the landing and auth pages carry three.js,
// the app pages carry the charting library.
const HomePage = lazy(() => import('./pages/HomePage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const SignupPage = lazy(() => import('./pages/SignupPage'));
const Markets = lazy(() => import('./pages/Markets'));
const CoinDetail = lazy(() => import('./pages/CoinDetail'));
const Watchlist = lazy(() => import('./pages/Watchlist'));
const Portfolio = lazy(() => import('./pages/Portfolio'));
const Nfts = lazy(() => import('./pages/Nfts'));
const NftCollection = lazy(() => import('./pages/NftCollection'));
const NftDetail = lazy(() => import('./pages/NftDetail'));
const Profile = lazy(() => import('./pages/Profile'));

const pageFallback = (
  <div className="container">
    <Skeleton className="card-shape" style={{ height: 400 }} />
  </div>
);

const lazyPage = (page: ReactNode) => <Suspense fallback={pageFallback}>{page}</Suspense>;

function App() {
  return (
    <Routes>
      <Route path="/" element={<Suspense fallback={null}><HomePage /></Suspense>} />
      <Route path="/login" element={<Suspense fallback={null}><LoginPage /></Suspense>} />
      <Route path="/signup" element={<Suspense fallback={null}><SignupPage /></Suspense>} />
      {/* Old budget-tracker URL */}
      <Route path="/dashboard" element={<Navigate to="/markets" replace />} />

      <Route element={
        <ProtectedRoute>
          <TokenomiLayout />
        </ProtectedRoute>
      }>
        <Route path="/markets" element={lazyPage(<Markets />)} />
        <Route path="/coin/:id" element={lazyPage(<CoinDetail />)} />
        <Route path="/watchlist" element={lazyPage(<Watchlist />)} />
        <Route path="/portfolio" element={lazyPage(<Portfolio />)} />
        <Route path="/nfts" element={lazyPage(<Nfts />)} />
        <Route path="/nfts/collection/:slug" element={lazyPage(<NftCollection />)} />
        <Route path="/nfts/:chain/:contract/:tokenId" element={lazyPage(<NftDetail />)} />
        <Route path="/profile" element={lazyPage(<Profile />)} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default App;
