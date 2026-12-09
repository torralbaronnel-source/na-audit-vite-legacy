import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import { LoadingSkeleton } from './components/ui';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const Agencies = lazy(() => import('./pages/Agencies'));
const AgencyProfile = lazy(() => import('./pages/AgencyProfile'));
const Reports = lazy(() => import('./pages/Reports'));
const ReportDetail = lazy(() => import('./pages/ReportDetail'));
const Findings = lazy(() => import('./pages/Findings'));
const FindingDetail = lazy(() => import('./pages/FindingDetail'));
const Recommendations = lazy(() => import('./pages/Recommendations'));
const Timeline = lazy(() => import('./pages/Timeline'));
const Financials = lazy(() => import('./pages/Financials'));
const Sources = lazy(() => import('./pages/Sources'));
const About = lazy(() => import('./pages/About'));

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route
          index
          element={
            <Suspense fallback={<LoadingSkeleton rows={6} />}>
              <Dashboard />
            </Suspense>
          }
        />
        <Route path="agencies" element={<Suspense fallback={<LoadingSkeleton rows={6} />}><Agencies /></Suspense>} />
        <Route path="agencies/:slug" element={<Suspense fallback={<LoadingSkeleton rows={6} />}><AgencyProfile /></Suspense>} />
        <Route path="reports" element={<Suspense fallback={<LoadingSkeleton rows={6} />}><Reports /></Suspense>} />
        <Route path="reports/:year" element={<Suspense fallback={<LoadingSkeleton rows={6} />}><ReportDetail /></Suspense>} />
        <Route path="findings" element={<Suspense fallback={<LoadingSkeleton rows={6} />}><Findings /></Suspense>} />
        <Route path="findings/:id" element={<Suspense fallback={<LoadingSkeleton rows={6} />}><FindingDetail /></Suspense>} />
        <Route path="recommendations" element={<Suspense fallback={<LoadingSkeleton rows={6} />}><Recommendations /></Suspense>} />
        <Route path="timeline" element={<Suspense fallback={<LoadingSkeleton rows={6} />}><Timeline /></Suspense>} />
        <Route path="financial-statements" element={<Suspense fallback={<LoadingSkeleton rows={6} />}><Financials /></Suspense>} />
        <Route path="sources" element={<Suspense fallback={<LoadingSkeleton rows={6} />}><Sources /></Suspense>} />
        <Route path="about" element={<Suspense fallback={<LoadingSkeleton rows={6} />}><About /></Suspense>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
