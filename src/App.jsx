import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { supabase } from './lib/supabaseClient';
import ScrollToTop from './components/ScrollToTop';
import WhatsAppButton from './components/WhatsAppButton';
import AIChatWidget from './components/AIChatWidget';

import HomePage from './pages/HomePage';
import AboutUs from './pages/AboutUs';
import Services from './pages/Services';
import ContactUs from './pages/ContactUs';
import BookInterpreter from './pages/BookInterpreter';
import VideoInterpretation from './pages/VideoInterpretation';
import VideoBooking from './pages/VideoBooking';
import SubscriptionPlans from './pages/SubscriptionPlans';
import Wallet from './pages/Wallet';
import Reviews from './pages/Reviews';
import FAQ from './pages/FAQ';
import Languages from './pages/Languages';
import CorporatePortal from './pages/CorporatePortal';
import CorporateDashboard from './pages/CorporateDashboard';
import ClientPortal from './pages/ClientPortal';
import ClientDashboard from './pages/ClientDashboard';
import InterpreterPortal from './pages/InterpreterPortal';
import InterpreterDashboard from './pages/InterpreterDashboard';
import AdminDashboard from './pages/AdminDashboard';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsConditions from './pages/TermsConditions';
import Careers from './pages/Careers';
import Blog from './pages/Blog';
import BlogPost from './pages/BlogPost';
import CallInterpreter from './pages/CallInterpreter';
import Login from './pages/Login';
import Register from './pages/Register';

// --- SECURITY: Admin Route Guard ---
const AdminRoute = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAdmin = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: profiles, error } = await supabase.rpc('get_my_profile');
        if (error) console.error('Error checking admin profile:', error);
        const profile = profiles?.[0];
        
        if (profile && profile.role === 'admin') {
          setUser(user);
        }
      }
      setLoading(false);
    };
    checkAdmin();
  }, []);

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-gray-50"><div className="w-12 h-12 border-4 border-brand-royal border-t-transparent rounded-full animate-spin"></div></div>;
  if (!user) return <Navigate to="/login" replace />;
  
  return children;
};

// --- SECURITY: Interpreter Route Guard (with Admin Approval Check) ---
const InterpreterRoute = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isPending, setIsPending] = useState(false);

  useEffect(() => {
    const checkInterpreter = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: profiles, error } = await supabase.rpc('get_my_profile');
        if (error) console.error('Error checking interpreter profile:', error);
        const profile = profiles?.[0];
        
        if (profile && (profile.role === 'interpreter' || profile.role === 'admin')) {
          // If they are an interpreter and NOT approved yet, block access
          if (profile.role === 'interpreter' && profile.approval_status !== 'approved') {
            setIsPending(true);
          } else {
            setUser(user);
          }
        }
      }
      setLoading(false);
    };
    checkInterpreter();
  }, []);

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-gray-50"><div className="w-12 h-12 border-4 border-brand-royal border-t-transparent rounded-full animate-spin"></div></div>;
  
  // Show Pending Approval Screen
  if (isPending) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4 text-center">
        <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full">
          <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-brand-navy mb-2">Account Pending Approval</h2>
          <p className="text-gray-600 mb-6">Your interpreter account is currently under review by our admin team. You will be granted access once your credentials have been verified.</p>
          <button 
            onClick={async () => {
              await supabase.auth.signOut();
              window.location.href = '/login';
            }}
            className="bg-brand-royal hover:bg-brand-navy text-white font-bold py-3 px-6 rounded-xl transition inline-block"
          >
            Log Out
          </button>
        </div>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  
  return children;
};

function App() {
  return (
    <Router>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutUs />} />
        <Route path="/services" element={<Services />} />
        <Route path="/contact" element={<ContactUs />} />
        <Route path="/book" element={<BookInterpreter />} />
        <Route path="/video" element={<VideoInterpretation />} />
        <Route path="/video-booking" element={<VideoBooking />} />
        <Route path="/plans" element={<SubscriptionPlans />} />
        <Route path="/wallet" element={<Wallet />} />
        <Route path="/reviews" element={<Reviews />} />
        <Route path="/faq" element={<FAQ />} />
        <Route path="/languages" element={<Languages />} />
        <Route path="/corporate-portal" element={<CorporatePortal />} />
        <Route path="/corporate-dashboard" element={<CorporateDashboard />} />
        <Route path="/client-portal" element={<ClientPortal />} />
        <Route path="/client-dashboard" element={<ClientDashboard />} />
        
        {/* SECURED INTERPRETER ROUTES */}
        <Route path="/interpreter-portal" element={
          <InterpreterRoute>
            <InterpreterPortal />
          </InterpreterRoute>
        } />
        <Route path="/interpreter-dashboard" element={
          <InterpreterRoute>
            <InterpreterDashboard />
          </InterpreterRoute>
        } />
        
        {/* SECURED ADMIN ROUTE */}
        <Route path="/admin-dashboard" element={
          <AdminRoute>
            <AdminDashboard />
          </AdminRoute>
        } />
        
        <Route path="/privacy" element={<PrivacyPolicy />} />
        <Route path="/terms" element={<TermsConditions />} />
        <Route path="/careers" element={<Careers />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:id" element={<BlogPost />} />
        <Route path="/call-interpreter" element={<CallInterpreter />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        {/* Catch-all route for undefined paths */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      
      {/* GLOBAL FLOATING WIDGETS */}
      <WhatsAppButton /> 
      <AIChatWidget />
    </Router>
  );
}

export default App;