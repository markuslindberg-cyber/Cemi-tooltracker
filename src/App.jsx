import './App.css'
import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import VisualEditAgent from '@/lib/VisualEditAgent'
import NavigationTracker from '@/lib/NavigationTracker'
import { pagesConfig } from './pages.config'
import { BrowserRouter as Router, Route, Routes, useLocation, Outlet } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import PageNotFound from './lib/PageNotFound';
const HandTools = lazy(() => import('./pages/HandTools'));
const ArbetskläderUtrustning = lazy(() => import('./pages/ArbetskläderUtrustning'));
const Inventarier = lazy(() => import('./pages/Inventarier'));
const RequestWorkwear = lazy(() => import('./pages/RequestWorkwear'));
const ArbetskläderRequestWorkwear = lazy(() => import('./pages/ArbetskläderRequestWorkwear'));
const LokalvardUttag = lazy(() => import('./pages/LokalvardUttag'));
const LokalvardNyttUttag = lazy(() => import('./pages/LokalvardNyttUttag'));
const LokalvardBegaranAttGodkanna = lazy(() => import('./pages/LokalvardBegaranAttGodkanna'));
const LokalvardKostnadPerKund = lazy(() => import('./pages/LokalvardKostnadPerKund'));
const LokalvardKunder = lazy(() => import('./pages/LokalvardKunder'));
const LokalvardLager = lazy(() => import('./pages/LokalvardLager'));
const LokalvardArtikelDetaljer = lazy(() => import('./pages/LokalvardArtikelDetaljer'));
const LokalvardInköpImport = lazy(() => import('./pages/LokalvardInköpImport'));
const LokalvardUttagImport = lazy(() => import('./pages/LokalvardUttagImport'));
const LocationDetails = lazy(() => import('./pages/LocationDetails'));
const InventoryReports = lazy(() => import('./pages/InventoryReports'));
const CheckoutReports = lazy(() => import('./pages/CheckoutReports'));
const SåldaRedskap = lazy(() => import('./pages/SåldaRedskap'));
const ServicePage = lazy(() => import('./pages/ServicePage'));
const ServiceMallar = lazy(() => import('./pages/ServiceMallar'));
const Huvudmaskiner = lazy(() => import('./pages/Huvudmaskiner'));
const LoanRequests = lazy(() => import('./pages/LoanRequests'));
const ArbetskladerBegaranAttGodkanna = lazy(() => import('./pages/ArbetskladerBegaranAttGodkanna'));
const CategoryManagement = lazy(() => import('./pages/CategoryManagement'));
const ImportHistorik = lazy(() => import('./pages/ImportHistorik'));
const ToolImport = lazy(() => import('./pages/ToolImport'));
const Papperskorg = lazy(() => import('./pages/Papperskorg'));
const NavInstellningar = lazy(() => import('./pages/NavInstellningar'));
const AdminLayoutEditor = lazy(() => import('./pages/AdminLayoutEditor'));
const LokalvardRequestArtikel = lazy(() => import('./pages/LokalvardRequestArtikel'));
const RollBehorigheter = lazy(() => import('./pages/RollBehorigheter'));
const OwnerOverview = lazy(() => import('./pages/OwnerOverview'));
const DepreciationSettings = lazy(() => import('./pages/DepreciationSettings'));
const ArbetskläderStreckkodhantering = lazy(() => import('./pages/ArbetskläderStreckkodhantering'));
const KnowledgeGraph = lazy(() => import('./pages/KnowledgeGraph'));
const LokalvardProduktstatistik = lazy(() => import('./pages/LokalvardProduktstatistik'));
const LokalvardInkopshistorik = lazy(() => import('./pages/LokalvardInkopshistorik'));
const LokalvardOmatchadeInkop = lazy(() => import('./pages/LokalvardOmatchadeInkop'));
const LokalvardFakturering = lazy(() => import('./pages/LokalvardFakturering'));
const InventeringsManual = lazy(() => import('./pages/InventeringsManual'));
const Materialbanken = lazy(() => import('./pages/Materialbanken'));
const MaterialUttagHistorik = lazy(() => import('./pages/MaterialUttagHistorik'));
const UnitsAdmin = lazy(() => import('./pages/UnitsAdmin'));
const Etiketter = lazy(() => import('./pages/Etiketter'));
const ITUtrustning = lazy(() => import('./pages/ITUtrustning'));
const MaskinHistorik = lazy(() => import('./pages/MaskinHistorik'));
const MassFlytt = lazy(() => import('./pages/MassFlytt'));
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import { UnitProvider } from '@/hooks/useUnitContext';

const { Pages, Layout, mainPage } = pagesConfig;
const mainPageKey = mainPage ?? Object.keys(Pages)[0];
const MainPage = mainPageKey ? Pages[mainPageKey] : <></>;

const LayoutWrapper = ({ children }) => Layout ?
  <Layout>{children}</Layout>
  : <>{children}</>;

// Visas medan en sida laddas in första gången
const PageLoader = () => (
  <div className="flex items-center justify-center py-24">
    <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
  </div>
);

const PageTransition = ({ children }) => {
  const location = useLocation();
  return (
    <motion.div
      key={location.pathname}
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.2 }}
    >
      {children}
    </motion.div>
  );
};

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  // Show loading spinner while checking app public settings or auth
  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  // Handle authentication errors
  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      // Redirect to login automatically
      navigateToLogin();
      return null;
    }
  }

  // Render the main app
  return (
    <AnimatePresence mode="wait">
      <Routes>
      {/* En gemensam layout för alla sidor – menyn ligger kvar vid sidbyte i stället för att byggas om */}
      <Route element={<LayoutWrapper><Suspense fallback={<PageLoader />}><Outlet /></Suspense></LayoutWrapper>}>
      <Route path="/" element={
          <PageTransition>
            <MainPage />
          </PageTransition>
      } />
      {Object.entries(Pages).map(([path, Page]) => (
        <Route
          key={path}
          path={`/${path}`}
          element={
              <PageTransition>
                <Page />
              </PageTransition>
          }
        />
      ))}
      <Route path="/HandTools" element={<HandTools />} />
      <Route path="/locations/:locationId" element={<LocationDetails />} />
      <Route path="/InventoryReports" element={<InventoryReports />} />
      <Route path="/ArbetskladerUtrustning" element={<ArbetskläderUtrustning />} />
      <Route path="/Arbetsklader/CheckoutReports" element={<CheckoutReports />} />
      <Route path="/Inventory/SaldaRedskap" element={<SåldaRedskap />} />
      <Route path="/RequestWorkwear" element={<RequestWorkwear />} />
      <Route path="/ArbetskläderRequestWorkwear" element={<ArbetskläderRequestWorkwear />} />
      <Route path="/Inventarier" element={<Inventarier />} />
      <Route path="/Lokalvard/Uttag" element={<LokalvardUttag />} />
      <Route path="/Lokalvard/BegaranAttGodkanna" element={<LokalvardBegaranAttGodkanna />} />
      <Route path="/Lokalvard/KostnadPerKund" element={<LokalvardKostnadPerKund />} />
      <Route path="/Lokalvard/Kunder" element={<LokalvardKunder />} />
      <Route path="/Lokalvard/NyttUttag" element={<LokalvardNyttUttag />} />
      <Route path="/Lokalvard/Lager" element={<LokalvardLager />} />
      <Route path="/Lokalvard/InköpImport" element={<LokalvardInköpImport />} />
      <Route path="/Lokalvard/UttagImport" element={<LokalvardUttagImport />} />
      <Route path="/Lokalvard/Artikel/:artikelnummer" element={<LokalvardArtikelDetaljer />} />
      <Route path="/Service" element={<ServicePage />} />
      <Route path="/ServiceMallar" element={<ServiceMallar />} />
      <Route path="/Huvudmaskiner" element={<Huvudmaskiner />} />
      <Route path="/Transfers" element={<LoanRequests />} />
      <Route path="/Arbetsklader/Forfragan" element={<ArbetskladerBegaranAttGodkanna />} />
      <Route path="/Administration/Kategorier" element={<CategoryManagement />} />
      <Route path="/Administration/Papperskorg" element={<Papperskorg />} />
      <Route path="/Lokalvard/ImportHistorik" element={<ImportHistorik />} />
      <Route path="/Inventory/ToolImport" element={<ToolImport />} />
      <Route path="/LokalvardRequestArtikel" element={<LokalvardRequestArtikel />} />
      <Route path="/NavInstellningar" element={<NavInstellningar />} />
      <Route path="/AdminLayoutEditor" element={<AdminLayoutEditor />} />
      <Route path="/Administration/RollBehorigheter" element={<RollBehorigheter />} />
      <Route path="/OwnerOverview" element={<OwnerOverview />} />
      <Route path="/Administration/Avskrivningar" element={<DepreciationSettings />} />
      <Route path="/Arbetsklader/Streckkodhantering" element={<ArbetskläderStreckkodhantering />} />
      <Route path="/KnowledgeGraph" element={<KnowledgeGraph />} />
      <Route path="/Lokalvard/Produktstatistik" element={<LokalvardProduktstatistik />} />
      <Route path="/Lokalvard/Inkopshistorik" element={<LokalvardInkopshistorik />} />
      <Route path="/Lokalvard/OmatchadeInkop" element={<LokalvardOmatchadeInkop />} />
      <Route path="/Lokalvard/Fakturering" element={<LokalvardFakturering />} />
      <Route path="/Materialbanken" element={<Materialbanken />} />
      <Route path="/Materialbanken/Uttag" element={<MaterialUttagHistorik />} />
      <Route path="/InventeringsManual" element={<InventeringsManual />} />
      <Route path="/Administration/Enheter" element={<UnitsAdmin />} />
      <Route path="/Administration/Etiketter" element={<Etiketter />} />
      <Route path="/ITUtrustning" element={<ITUtrustning />} />
      <Route path="/Inventering/Massflytt" element={<MassFlytt />} />
      <Route path="/Inventory/Historik" element={<MaskinHistorik />} />
      </Route>
      <Route path="*" element={<PageNotFound />} />
    </Routes>
    </AnimatePresence>
  );
};


function App() {

  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <UnitProvider>
            <NavigationTracker />
            <AuthenticatedApp />
          </UnitProvider>
        </Router>
        <Toaster />
        <VisualEditAgent />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App