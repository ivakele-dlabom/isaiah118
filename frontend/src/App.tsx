import "./App.css";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import Main from "./components/main/Main.tsx";
import { BookNavigationProvider } from "./contexts/BookContext.tsx";
import { AuthProvider, useAuth } from "./contexts/AuthContext.tsx";
import LoginPage from "./pages/LoginPage.tsx";
import SignupPage from "./pages/SignupPage.tsx";
import { VerseSelectionProvider } from "@/contexts/VerseSelectionContext.tsx";
import { ModalProvider } from "@/contexts/ModalContext.tsx";
import { SidebarProvider } from "@/components/ui/sidebar.tsx";
import { Toaster } from "@/components/ui/toast.tsx";
import { EmailVerifiedPage } from "./components/email/EmailVerifiedPage.tsx";
import LandingPage from "./pages/LandingPage.tsx";
import Footer from "./pages/Footer.tsx";

// Guard for pages that need a login (e.g. a future /account page). Reading the Bible is public,
// so nothing uses it yet. Exported so the unused-code check (which fails `npm run build`) allows it.
export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  // The router's location, not window.location: a window.Location can't be stored in history state.
  const location = useLocation();
  return (
    <>
      {isAuthenticated ? (
        children
      ) : (
        <Navigate to="/login" state={{ from: location }} replace />
      )}
    </>
  );
}

function AppRoutes() {
  const homePage = (
    <SidebarProvider>
      <ModalProvider>
        <BookNavigationProvider>
          <Main />
        </BookNavigationProvider>
      </ModalProvider>
    </SidebarProvider>
  );
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/verify/email" element={<EmailVerifiedPage />} />
      <Route path="/*" element={<LandingPage />} />
      <Route
        path={"/kjv/:bookNumber/:chapterNumber/:verseNumber"}
        element={homePage}
      />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <VerseSelectionProvider>
          <AppRoutes />
          <Footer />

          <Toaster />
        </VerseSelectionProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
