import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '@/features/auth/AuthContext';
import { PortalShell } from '@/app/PortalShell';
import { PublicHomePage } from '@/features/properties/PublicHomePage';
import { SignInPage } from '@/features/auth/SignInPage';
import { OperatorAppPage } from '@/features/organizations/OperatorAppPage';
import { InventoryPage } from '@/features/inventory/InventoryPage';
import { LeadsPage } from '@/features/leads/LeadsPage';
import { OperationsPage } from '@/features/operations/OperationsPage';
import { FinancePage } from '@/features/billing/FinancePage';
import { ReportsPage } from '@/features/reports/ReportsPage';
import { ResidentPortalPage } from '@/features/residents/ResidentPortalPage';
import { SuperAdminPage } from '@/features/admin/SuperAdminPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
});

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<PortalShell />}>
              <Route path="/" element={<PublicHomePage />} />
              <Route path="/auth/sign-in" element={<SignInPage />} />
              <Route path="/app" element={<OperatorAppPage />} />
              <Route path="/app/inventory" element={<InventoryPage />} />
              <Route path="/app/leads" element={<LeadsPage />} />
              <Route path="/app/operations" element={<OperationsPage />} />
              <Route path="/app/finance" element={<FinancePage />} />
              <Route path="/app/reports" element={<ReportsPage />} />
              <Route path="/resident/*" element={<ResidentPortalPage />} />
              <Route path="/admin/*" element={<SuperAdminPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
