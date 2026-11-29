import { Route, Routes } from "react-router-dom";
import AppLayout from "./components/AppLayout";
import DashboardPage from "./pages/DashboardPage";
import AssistantPage from "./pages/AssistantPage";
import OrdersPage from "./pages/OrdersPage";
import ExceptionsPage from "./pages/ExceptionsPage";
import PoliciesPage from "./pages/PoliciesPage";
import SupportPage from "./pages/SupportPage";
import NotFoundPage from "./pages/NotFoundPage";

export default function App() {
  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/assistant" element={<AssistantPage />} />
        <Route path="/orders" element={<OrdersPage />} />
        <Route path="/exceptions" element={<ExceptionsPage />} />
        <Route path="/policies" element={<PoliciesPage />} />
        <Route path="/support" element={<SupportPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </AppLayout>
  );
}
