import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import DashboardLayout from "../layouts/DashboardLayout";
import ProtectedRoute from "../components/common/ProtectedRoute";
import ErrorBoundary from "../components/common/ErrorBoundary";
import { Loader2 } from "lucide-react";

// Lazy Load Pages
const NotFound = lazy(() => import("../pages/NotFound"));
const Home = lazy(() => import("../pages/Home"));
const Login = lazy(() => import("../pages/Login"));
const ForgotPassword = lazy(() => import("../pages/ForgotPassword"));
const VerifyOTP = lazy(() => import("../pages/VerifyOTP"));
const CreateNewPassword = lazy(() => import("../pages/CreateNewPassword"));
const ResetSuccess = lazy(() => import("../pages/ResetSuccess"));
const Signup = lazy(() => import("../pages/Signup"));
const UserDetails = lazy(() => import("../pages/UserDetails"));
const SignupSuccess = lazy(() => import("../pages/SignupSuccess"));
const FinishLogin = lazy(() => import("../pages/FinishLogin"));

// Bus
const BusResults = lazy(() => import("../pages/BusResults"));
const SeatSelection = lazy(() => import("../pages/SeatSelection"));
const PassengerDetails = lazy(() => import("../pages/PassengerDetails"));
const Payment = lazy(() => import("../pages/Payment"));
const BookingSuccess = lazy(() => import("../pages/BookingSuccess"));

// Profile & Bookings
const MyBookings = lazy(() => import("../pages/MyBookings"));
const BookingDetails = lazy(() => import("../pages/BookingDetails"));
const CancelBooking = lazy(() => import("../pages/CancelBooking"));
const Profile = lazy(() => import("../pages/Profile"));
const Notifications = lazy(() => import("../pages/Notifications"));

// Utilities
const Offers = lazy(() => import("../pages/Offers"));
const Support = lazy(() => import("../pages/Support"));
const FAQs = lazy(() => import("../pages/FAQs"));
const Settings = lazy(() => import("../pages/Settings"));
const SavedPassengers = lazy(() => import("../pages/SavedPassengers"));
const PrivacyPolicy = lazy(() => import("../pages/PrivacyPolicy"));
const TermsConditions = lazy(() => import("../pages/TermsConditions"));
const AboutUs = lazy(() => import("../pages/AboutUs"));
const Careers = lazy(() => import("../pages/Careers"));
const Blog = lazy(() => import("../pages/Blog"));
const Press = lazy(() => import("../pages/Press"));


// Flight
const FlightResults = lazy(() => import("../pages/FlightResults"));
const FlightPassengerDetails = lazy(() => import("../pages/FlightPassengerDetails"));
const FlightPayment = lazy(() => import("../pages/FlightPayment"));
const FlightConfirmation = lazy(() => import("../pages/FlightConfirmation"));

// Train
const TrainResults = lazy(() => import("../pages/TrainResults"));
const TrainPassengerDetails = lazy(() => import("../pages/TrainPassengerDetails"));
const TrainPayment = lazy(() => import("../pages/TrainPayment"));
const TrainConfirmation = lazy(() => import("../pages/TrainConfirmation"));

// Role Panels
const AdminPanel = lazy(() => import("../admin/pages/AdminPanel"));
const AdminUsers = lazy(() => import("../admin/pages/Users"));
const AdminOperators = lazy(() => import("../admin/pages/Operators"));
const AdminBookings = lazy(() => import("../admin/pages/Bookings"));
const AdminOffers = lazy(() => import("../admin/pages/Offers"));
const AdminNotifications = lazy(() => import("../admin/pages/Notifications"));
const AdminReports = lazy(() => import("../admin/pages/Reports"));
const AdminRevenue = lazy(() => import("../admin/pages/Revenue"));
const AdminSettings = lazy(() => import("../admin/pages/Settings"));


const OperatorPanel = lazy(() => import("../operator/OperatorPanel"));
const OperatorBuses = lazy(() => import("../operator/Buses"));
const OperatorRoutes = lazy(() => import("../operator/Routes"));
const OperatorCreateTrip = lazy(() => import("../operator/CreateTrip"));
const OperatorBulkImportTrips = lazy(() => import("../operator/BulkImportTrips"));
const OperatorTrips = lazy(() => import("../operator/Trips"));

const OperatorSeats = lazy(() => import("../operator/Seats"));
const OperatorBookings = lazy(() => import("../operator/Bookings"));
const OperatorProfile = lazy(() => import("../operator/Profile"));
const OperatorReports = lazy(() => import("../operator/Reports"));
const OperatorSettings = lazy(() => import("../operator/Settings"));
const OperatorNotifications = lazy(() => import("../operator/Notifications"));


// Global Suspense Fallback
const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">
    <div className="flex flex-col items-center gap-3">
      <Loader2 size={32} className="text-[#FF6B00] animate-spin" />
      <p className="text-sm font-medium text-gray-500">Loading GoYatri...</p>
    </div>
  </div>
);

export default function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <ErrorBoundary>
        <Routes>
        {/* Auth pages */}
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/create-new-password" element={<CreateNewPassword />} />
        <Route path="/finish-login" element={<FinishLogin />} />
        <Route path="/reset-success" element={<ResetSuccess />} />

        {/* Signup flow */}
        <Route path="/signup" element={<Signup />} />
        <Route path="/signup/details" element={<UserDetails />} />
        <Route path="/signup/success" element={<SignupSuccess />} />

        {/* Bus booking flow */}
        <Route path="/bus" element={<ProtectedRoute><MainLayout><BusResults /></MainLayout></ProtectedRoute>} />
        <Route path="/bus/seats" element={<ProtectedRoute><MainLayout><SeatSelection /></MainLayout></ProtectedRoute>} />
        <Route path="/bus/passengers" element={<ProtectedRoute><MainLayout><PassengerDetails /></MainLayout></ProtectedRoute>} />
        <Route path="/bus/payment" element={<ProtectedRoute><MainLayout><Payment /></MainLayout></ProtectedRoute>} />
        <Route path="/bus/confirmation" element={<ProtectedRoute><MainLayout><BookingSuccess /></MainLayout></ProtectedRoute>} />

        {/* Bookings & Profile (Dashboard) */}
        <Route path="/bookings" element={<ProtectedRoute><DashboardLayout activeTab="bookings"><MyBookings /></DashboardLayout></ProtectedRoute>} />
        <Route path="/bookings/:id" element={<ProtectedRoute><DashboardLayout activeTab="bookings"><BookingDetails /></DashboardLayout></ProtectedRoute>} />
        <Route path="/bookings/:id/cancel" element={<ProtectedRoute><DashboardLayout activeTab="bookings"><CancelBooking /></DashboardLayout></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><DashboardLayout activeTab="profile"><Profile /></DashboardLayout></ProtectedRoute>} />
        <Route path="/notifications" element={<ProtectedRoute><DashboardLayout activeTab="notifications"><Notifications /></DashboardLayout></ProtectedRoute>} />

        {/* Utility pages */}
        <Route path="/offers" element={<ProtectedRoute><DashboardLayout activeTab="offers"><Offers /></DashboardLayout></ProtectedRoute>} />
        <Route path="/support" element={<ProtectedRoute><DashboardLayout activeTab="support"><Support /></DashboardLayout></ProtectedRoute>} />
        <Route path="/faqs" element={<ProtectedRoute><DashboardLayout activeTab="support"><FAQs /></DashboardLayout></ProtectedRoute>} />
        <Route path="/settings" element={<ProtectedRoute><DashboardLayout activeTab="settings"><Settings /></DashboardLayout></ProtectedRoute>} />
        <Route path="/passengers" element={<ProtectedRoute><DashboardLayout activeTab="profile"><SavedPassengers /></DashboardLayout></ProtectedRoute>} />
        <Route path="/privacy" element={<DashboardLayout activeTab="settings"><PrivacyPolicy /></DashboardLayout>} />
        <Route path="/terms" element={<DashboardLayout activeTab="settings"><TermsConditions /></DashboardLayout>} />
        <Route path="/about" element={<MainLayout><AboutUs /></MainLayout>} />
        <Route path="/careers" element={<MainLayout><Careers /></MainLayout>} />
        <Route path="/blog" element={<MainLayout><Blog /></MainLayout>} />
        <Route path="/press" element={<MainLayout><Press /></MainLayout>} />

        {/* Flight booking flow */}
        <Route path="/flight/search" element={<ProtectedRoute><MainLayout><FlightResults /></MainLayout></ProtectedRoute>} />
        <Route path="/flight/passenger-details" element={<ProtectedRoute><MainLayout><FlightPassengerDetails /></MainLayout></ProtectedRoute>} />
        <Route path="/flight/payment" element={<ProtectedRoute><MainLayout><FlightPayment /></MainLayout></ProtectedRoute>} />
        <Route path="/flight/confirmation" element={<ProtectedRoute><MainLayout><FlightConfirmation /></MainLayout></ProtectedRoute>} />

        {/* Train booking flow */}
        <Route path="/train/search" element={<ProtectedRoute><MainLayout><TrainResults /></MainLayout></ProtectedRoute>} />
        <Route path="/train/passenger-details" element={<ProtectedRoute><MainLayout><TrainPassengerDetails /></MainLayout></ProtectedRoute>} />
        <Route path="/train/payment" element={<ProtectedRoute><MainLayout><TrainPayment /></MainLayout></ProtectedRoute>} />
        <Route path="/train/confirmation" element={<ProtectedRoute><MainLayout><TrainConfirmation /></MainLayout></ProtectedRoute>} />

        {/* Role-Based Portals */}
        <Route path="/admin" element={<ProtectedRoute allowedRoles={["admin"]}><AdminPanel /></ProtectedRoute>} />
        <Route path="/admin/users" element={<ProtectedRoute allowedRoles={["admin"]}><AdminUsers /></ProtectedRoute>} />
        <Route path="/admin/operators" element={<ProtectedRoute allowedRoles={["admin"]}><AdminOperators /></ProtectedRoute>} />
        <Route path="/admin/bookings" element={<ProtectedRoute allowedRoles={["admin"]}><AdminBookings /></ProtectedRoute>} />
        <Route path="/admin/offers" element={<ProtectedRoute allowedRoles={["admin"]}><AdminOffers /></ProtectedRoute>} />
        <Route path="/admin/notifications" element={<ProtectedRoute allowedRoles={["admin"]}><AdminNotifications /></ProtectedRoute>} />

        <Route path="/admin/reports" element={<ProtectedRoute allowedRoles={["admin"]}><AdminReports /></ProtectedRoute>} />
        <Route path="/admin/revenue" element={<ProtectedRoute allowedRoles={["admin"]}><AdminRevenue /></ProtectedRoute>} />
        <Route path="/admin/settings" element={<ProtectedRoute allowedRoles={["admin"]}><AdminSettings /></ProtectedRoute>} />

        <Route path="/operator" element={<ProtectedRoute allowedRoles={["operator"]}><OperatorPanel /></ProtectedRoute>} />
        <Route path="/operator/buses" element={<ProtectedRoute allowedRoles={["operator"]}><OperatorBuses /></ProtectedRoute>} />
        <Route path="/operator/routes" element={<ProtectedRoute allowedRoles={["operator"]}><OperatorRoutes /></ProtectedRoute>} />
        <Route path="/operator/create-trip" element={<ProtectedRoute allowedRoles={["operator"]}><OperatorCreateTrip /></ProtectedRoute>} />
        <Route path="/operator/bulk-import" element={<ProtectedRoute allowedRoles={["operator"]}><OperatorBulkImportTrips /></ProtectedRoute>} />
        <Route path="/operator/trips" element={<ProtectedRoute allowedRoles={["operator"]}><OperatorTrips /></ProtectedRoute>} />
        <Route path="/operator/seats" element={<ProtectedRoute allowedRoles={["operator"]}><OperatorSeats /></ProtectedRoute>} />
        <Route path="/operator/bookings" element={<ProtectedRoute allowedRoles={["operator"]}><OperatorBookings /></ProtectedRoute>} />
        <Route path="/operator/reports" element={<ProtectedRoute allowedRoles={["operator"]}><OperatorReports /></ProtectedRoute>} />
        <Route path="/operator/notifications" element={<ProtectedRoute allowedRoles={["operator"]}><OperatorNotifications /></ProtectedRoute>} />
        <Route path="/operator/settings" element={<ProtectedRoute allowedRoles={["operator"]}><OperatorSettings /></ProtectedRoute>} />
        <Route path="/operator/profile" element={<ProtectedRoute allowedRoles={["operator"]}><OperatorProfile /></ProtectedRoute>} />

        {/* Main app pages */}

        <Route
          path="/"
          element={
            <MainLayout>
              <Home />
            </MainLayout>
          }
        />

        {/* 404 catch-all */}
        <Route path="*" element={<NotFound />} />
        </Routes>
      </ErrorBoundary>
    </Suspense>
  );
}
