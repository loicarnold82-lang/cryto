import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  HashRouter,
} from "react-router-dom";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import { useAuth } from "./hooks/useAuth";
import History from "./pages/History";
import Settings from "./pages/Settings";
import Profile from "./pages/Profile";
import Withdrawal from "./pages/Withdrawal";
import Deposit from "./pages/Deposit";
import Chat from "./pages/Chat";
import Admin from "./pages/Admin";
import UserMessages from "./pages/UserMessages";
import UserNotifications from "./pages/UserNotifications";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import NotFound from "./pages/NotFound";
import { Toaster } from "sonner";
import { QueryProvider } from "./lib/query/react-provider";
import { AuthProvider, useUserContext } from "./context/AuthProvider";
import TradingInterface from "./pages/BuySell";
import RealtimeChart from "./pages/chart";
import RealtimeLineAreaChart from "./pages/chart2";
import Index from "./pages/LandingPage";
import TradingChart from "./pages/MainChart";
import CustomerServicePage from "./pages/CustomerServices";
import OPTEmail from "./pages/OTPEmail";
import OTPVerificationPage from "./pages/OTPCodeVerification";
import DeskTopChart from "./pages/DeskTopChart";
import AnimatedLogo from "./components/Logo";
import AdminChat from "./pages/AdminChat";

const queryClient = new QueryClient();

const AppContent = () => {
  const { isAuthenticated, isLoading } = useUserContext();

  if (isLoading) {
    return <AnimatedLogo />;
  }

  return (
    <main className="bg-gradient-to-br min-h-screen from-slate-900 via-slate-900 to-slate-800">
      <Routes>
        {/* Public routes */}
        <Route
          path="/signin"
          element={isAuthenticated ? <Navigate to="/" replace /> : <SignIn />}
        />
        <Route
          path="/signup"
          element={isAuthenticated ? <Navigate to="/" replace /> : <SignUp />}
        />

        <Route
          path="/landing"
          element={isAuthenticated ? <Navigate to="/" replace /> : <Index />}
        />

        <Route
          path="/otp-email"
          element={isAuthenticated ? <Navigate to="/" replace /> : <OPTEmail />}
        />

        <Route
          path="/otp-code/:sessionId"
          element={
            isAuthenticated ? (
              <Navigate to="/" replace />
            ) : (
              <OTPVerificationPage />
            )
          }
        />

        <Route path="/notifications/:notId" element={<UserNotifications />} />

        <Route path="/admin" element={<Admin />} />
        <Route path="/admin-chat/:adminId" element={<AdminChat />} />

        {/* Protected routes */}
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <Layout>
                <Routes>
                  <Route path="/history" element={<History />} />
                  <Route path="/settings" element={<Settings />} />
                  <Route path="/profile" element={<Profile />} />
                  <Route path="/withdrawal" element={<Withdrawal />} />
                  <Route path="/deposit" element={<Deposit />} />
                  <Route path="/chat/:userId" element={<Chat />} />
                  <Route path="/buy" element={<TradingInterface />} />
                  <Route path="/chart" element={<TradingChart />} />
                  <Route path="/chat" element={<CustomerServicePage />} />
                  <Route path="/desk-chat" element={<DeskTopChart />} />
                  <Route path="/admin-chat/:adminId" element={<AdminChat />} />

                  {/* Admin routes */}

                  <Route
                    path="/admin/user/:userId/messages"
                    element={
                      <ProtectedRoute requireAdmin>
                        <UserMessages />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/user/:userId/notifications"
                    element={
                      <ProtectedRoute requireAdmin>
                        <UserNotifications />
                      </ProtectedRoute>
                    }
                  />

                  {/* Catch-all route */}
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Layout>
            </ProtectedRoute>
          }
        />
      </Routes>

      <Toaster />
    </main>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster richColors />
      <BrowserRouter>
        <QueryProvider>
          <AuthProvider>
            <AppContent />
          </AuthProvider>
        </QueryProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
