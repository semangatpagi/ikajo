import React from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Index from "./pages/Index";
import AboutUs from "./pages/AboutUs";
import KabarIKA from "./pages/KabarIKA";
import NewsDetail from "./pages/NewsDetail";
import IndustrialRelation from "./pages/IndustrialRelation";
import ContactUs from "./pages/ContactUs";
import WelcomeAlumni from "./pages/WelcomeAlumni";
import Login from "./pages/Login";
import Register from "./pages/Register";
import NotFound from "./pages/NotFound";
import { AdminLayout } from "./components/admin/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import UserManagement from "./pages/admin/UserManagement";
import FinanceManagement from "./pages/admin/FinanceManagement";
import NewsManagement from "./pages/admin/NewsManagement";
import EventManagement from "./pages/admin/EventManagement";
import AlumniProfile from "./pages/AlumniProfile";
import AlumniDetail from "./pages/admin/AlumniDetail";
import LowonganKerja from "./pages/LowonganKerja";
import JobManagement from "./pages/admin/JobManagement";
import RoleManagement from "./pages/admin/RoleManagement";
import AdminAngkatanManagement from "./pages/admin/AdminAngkatanManagement";
import SponsorManagement from "./pages/admin/SponsorManagement";
import ChatArchiveManagement from "./pages/admin/ChatArchiveManagement";
import Events from "./pages/Events";
import PublicProfile from "./pages/PublicProfile";
import ProductsAlumni from "./pages/ProductsAlumni";
import Statistics from "./pages/Statistics";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/aboutus" element={<AboutUs />} />
          <Route path="/kabarIKA" element={<KabarIKA />} />
          <Route path="/kabarIKA/:permalink" element={<NewsDetail />} />
          <Route path="/industrial-relation" element={<IndustrialRelation />} />
          <Route path="/contactus" element={<ContactUs />} />
          <Route path="/alumni" element={<WelcomeAlumni />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/alumni/list" element={<Index />} />
          <Route path="/alumni/:id" element={<PublicProfile />} />
          <Route path="/profile" element={<AlumniProfile />} />
          <Route path="/lowongan-kerja" element={<LowonganKerja />} />
          <Route path="/events" element={<Events />} />
          <Route path="/products" element={<ProductsAlumni />} />
          <Route path="/statistik" element={<Statistics />} />
          
          {/* Admin Routes */}
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboard />} />
              <Route path="users" element={<UserManagement />} />
              <Route path="finance" element={<FinanceManagement />} />
              <Route path="alumni/:id" element={<AlumniDetail />} />
              <Route path="news" element={<NewsManagement />} />
              <Route path="events" element={<EventManagement />} />
              <Route path="jobs" element={<JobManagement />} />
              <Route path="roles" element={<RoleManagement />} />
              <Route path="admin-angkatan" element={<AdminAngkatanManagement />} />
              <Route path="sponsors" element={<SponsorManagement />} />
              <Route path="chat-archives" element={<ChatArchiveManagement />} />
            </Route>
          
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
