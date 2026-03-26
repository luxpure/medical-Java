// src/routes/AppRoutes.jsx
import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

// Pages publiques
import HomePage from "../pages/Vitrine/pages/HomePage";
import VitrineLayout from "../pages/Vitrine/VitrineLayout";
import DocumentationPage from "../pages/Vitrine/pages/DocumentationPage"
import AboutPage from "../pages/Vitrine/pages/AboutPage";
import SolutionsPage from "../pages/Vitrine/pages/SolutionsPage";
import TarifsPage from "../pages/Vitrine/pages/TarifsPage";
import Cas_ClientPage from "../pages/Vitrine/pages/Cas_ClientPage";
import ContactPage from "../pages/Vitrine/pages/ContactPage";
import BlogPostPage from "../pages/Vitrine/pages/BlogPostPage";
import VerifyEmailPage from "../pages/auth/VerifyEmailPage";
import { AuthModalProvider } from "../context/AuthModalContext";
import ForgotPasswordPage from "../pages/auth/ForgotPasswordPage";
import ResetPasswordPage from "../pages/auth/ResetPasswordPage";
import GlobalAuthModal from "../components/common/Auth/GlobalAuthModal";

// Pages protégées
import DashboardLayout from "../shared/layout/DashboardLayout";
import CompleteHotelInfo from "../pages/hotel/CompletHotelInfos/CompleteHotelInfo";
import CompleteAgenceInfo from "../pages/Agence/CompletAgenceInfos/CompleteAgenceInfo";
import OverviewContent from "../pages/hotel/Dashboard/OverviewContent";
import HotelInfo from "../pages/hotel/HotelInfo/HotelInfo";
import RoomManagement from "../pages/hotel/RoomManagement/RoomManagment/RoomManagement";
import RoomTypeManagement from "../pages/hotel/RoomManagement/RoomTypeManagement/RoomTypeManagement";
import ServicesAndExtrasManagement from "../pages/hotel/ServicesAndExtrasManagement/ServicesAndExtrasManagement";
import ReservationManagement from "../pages/hotel/ReservationManagement/ReservationManagement";
import CalendrierPMS from '../pages/hotel/Calendrier_PMS/Calendrier_PMS';
import FactureManagement from "../pages/hotel/FactureManagement/FactureManagement";
import PaymentManagement from "../pages/hotel/PayementManagement/PayementManagement";
import NotificationManagement from "../pages/hotel/NotificationManagement/NotificationManagement";
import MessageManagement from "../pages/hotel/MessageManagement/MessageManagement";
import CustomerManagement from "../pages/hotel/CustomerManagement/CustomerManagement";
import ChannelManager from "../pages/hotel/ChannelManager/ChannelManager";

import ReservationPage from "../pages/public/Reservation_Page/ReservationPage";
import HotelBookingEngine from "../pages/public/HotelBookingEngine/HotelBookingEngine";

import DashboardAgence from '../pages/Agence/DashboardAgence/DashboardAgence';
import AgencyInfoPage from "../pages/Agence/AgencyInfoPage/AgencyInfoPage";
import RechercheHotels from "../pages/Agence/RechercheHotels/RechercheHotels";
import DetailsHotel from "../pages/Agence/DetailsHotel/DetailsHotel";
import CreationReservation from "../pages/Agence/CreationReservation/CreationReservation";
import AgenceFactureManagement from "../pages/Agence/AgenceFactureManagemnt/AgenceFactureManagement";

import AdminLoginPage from '../components/common/Auth/AdminLoginForm';

// Routes protégées
import PrivateRoute from "./PrivateRoute";
import AdminRoute from "./AdminRoute";
import AgenceRoute from "./AgenceRoute";

const AppRoutes = () => {
  return (
    // ✅ CORRECTION : Provider ENVELOPPE tout
    <AuthModalProvider>
      <Routes>
         <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
        {/* ==========================================
            ROUTES VITRINE (Landing Pages)
        ========================================== */}
        <Route path="/" element={<VitrineLayout><HomePage /></VitrineLayout>} />
        <Route path="/documentation" element={<VitrineLayout><DocumentationPage /></VitrineLayout>} />
        <Route path="/about" element={<VitrineLayout><AboutPage /></VitrineLayout>} />
        <Route path="/solutions" element={<VitrineLayout><SolutionsPage /></VitrineLayout>} />
        <Route path="/pricing" element={<VitrineLayout><TarifsPage /></VitrineLayout>} />
        <Route path="/cas-client" element={<VitrineLayout><Cas_ClientPage /></VitrineLayout>} />
        <Route path="/contact" element={<VitrineLayout><ContactPage /></VitrineLayout>} />
         <Route path="/BlogPost" element={<VitrineLayout><BlogPostPage /></VitrineLayout>} />

        {/* ==========================================
            ROUTES B2C (Site Public)
        ========================================== */}
        <Route path="/reservation"  element={<ReservationPage />} />

        <Route path="/booking/:slug" element={<HotelBookingEngine />} />

        {/* ==========================================
            ROUTES PUBLIQUES (Auth & Vérification)
        ========================================== */}
        <Route path="/email/verify" element={<VerifyEmailPage />} />
        <Route path="/admin/login" element={<AdminLoginPage />} />

        {/* ==========================================
            ROUTES HÔTEL (Protégées)
        ========================================== */}
        <Route
          path="/hotel"
          element={
            <PrivateRoute>
              <DashboardLayout />
            </PrivateRoute>
          }
        >
          <Route index element={<OverviewContent />} />
          <Route path="info" element={<HotelInfo />} />
          <Route path="rooms" element={<RoomManagement />} />
          <Route path="roomstype" element={<RoomTypeManagement />} />
          <Route path="services" element={<ServicesAndExtrasManagement />} />
          <Route path="reservations" element={<ReservationManagement />} />
          <Route path="calendrier" element={<CalendrierPMS />} />
          <Route path="factures" element={<FactureManagement />} />
          <Route path="paiements" element={<PaymentManagement />} />
          <Route path="notifications" element={<NotificationManagement />} />
          <Route path="messages" element={<MessageManagement />} />
          <Route path="clients" element={<CustomerManagement />} />
          <Route path="channel-manager" element={<ChannelManager />} />
        </Route>

        {/* Complétion info hôtel */}
        <Route
          path="/hotel/complete-info"
          element={
            <PrivateRoute>
              <CompleteHotelInfo />
            </PrivateRoute>
          }
        />

        {/* ==========================================
            ROUTES AGENCE (Protégées)
        ========================================== */}
        <Route
          path="/agence/*"
          element={
            <AgenceRoute>
              <DashboardLayout />
            </AgenceRoute>
          }
        >
          <Route index element={<DashboardAgence />} />
          <Route path="infos" element={<AgencyInfoPage />} />
          <Route path="hotel-search" element={<RechercheHotels />} />
          <Route path="hotel-search/detail/:hotelSlug" element={<DetailsHotel />} />
          <Route path="hotel-search/detail/:hotelSlug/reservation" element={<CreationReservation />} />
          <Route path="factures" element={<AgenceFactureManagement/>} />
          <Route path="clients" element={<div>Clients Agence - À créer</div>} />
        </Route>

        {/* Complétion info agence */}
        <Route
          path="/agence/complete-info"
          element={
            <PrivateRoute>
              <CompleteAgenceInfo />
            </PrivateRoute>
          }
        />

        {/* ==========================================
            ROUTES ADMIN (Protégées)
        ========================================== */}
        <Route
          path="/admin/*"
          element={
            <AdminRoute>
              <DashboardLayout />
            </AdminRoute>
          }
        >
          <Route index element={<div>Dashboard Admin - À créer</div>} />
          <Route path="users" element={<div>Gestion Utilisateurs - À créer</div>} />
          <Route path="hotels" element={<div>Gestion Hôtels - À créer</div>} />
          <Route path="agencies" element={<div>Gestion Agences - À créer</div>} />
        </Route>

        {/* ==========================================
            REDIRECTION PAR DÉFAUT
        ========================================== */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>

      {/* ✅ Modal Auth Global (accessible partout) */}
      <GlobalAuthModal />
    </AuthModalProvider>
  );
};

export default AppRoutes;