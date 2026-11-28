import { useEffect } from "react";
import AppRoutes from "./routes/AppRoutes";
import ScrollToTop from "./components/common/ScrollToTop";
import { useAuthStore } from "./store/authStore";
import { subscribeToAuthChanges, getUserData, logout } from "./services/authService";
import { Toaster } from "react-hot-toast";

export default function App() {
  const { setUser, setLoading, setAuthReady } = useAuthStore();

  useEffect(() => {
    const unsubscribe = subscribeToAuthChanges(async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const userData = await getUserData(firebaseUser.uid);

          if (userData && userData.isActive === false) {
            logout();
            setUser(null);
          } else {
            setUser(
              userData
                ? { uid: firebaseUser.uid, ...userData }
                : { uid: firebaseUser.uid, email: firebaseUser.email, role: "user" }
            );
          }
        } catch (error) {
          console.error("Error fetching user data:", error);
          setUser({ uid: firebaseUser.uid, email: firebaseUser.email, role: "user" });
        }
      } else {
        setUser(null);
      }
      setAuthReady(true);
    });

    return () => unsubscribe();
  }, [setUser, setLoading, setAuthReady]);

  return (
    <>
      <ScrollToTop />
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3000,
          style: { background: "#1A2E5A", color: "#fff", borderRadius: "12px" },
        }}
      />
      <AppRoutes />
    </>
  );
}
