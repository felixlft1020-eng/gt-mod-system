import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HashRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/hooks/useAuth";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Bans from "./pages/Bans";
import Mutes from "./pages/Mutes";
import Warns from "./pages/Warns";
import Players from "./pages/Players";
import Admins from "./pages/Admins";
import Audit from "./pages/Audit";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-muted-foreground animate-pulse">Laden…</div>
    </div>
  );
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-muted-foreground animate-pulse">Laden…</div>
    </div>
  );
  if (user) return <Navigate to="/" replace />;
  return <>{children}</>;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      {/* HashRouter works on GitHub Pages without server config */}
      <HashRouter>
        <AuthProvider>
          <Routes>
            <Route path="/login"   element={<PublicRoute><Login /></PublicRoute>} />
            <Route path="/"        element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/bans"    element={<ProtectedRoute><Bans /></ProtectedRoute>} />
            <Route path="/mutes"   element={<ProtectedRoute><Mutes /></ProtectedRoute>} />
            <Route path="/warns"   element={<ProtectedRoute><Warns /></ProtectedRoute>} />
            <Route path="/players" element={<ProtectedRoute><Players /></ProtectedRoute>} />
            <Route path="/admins"  element={<ProtectedRoute><Admins /></ProtectedRoute>} />
            <Route path="/audit"   element={<ProtectedRoute><Audit /></ProtectedRoute>} />
            <Route path="*"        element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </HashRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
