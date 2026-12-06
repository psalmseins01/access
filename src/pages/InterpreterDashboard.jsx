import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

function InterpreterDashboard() {
  const [activeTab, setActiveTab] = useState('bookings');
  const [availability, setAvailability] = useState('Online');
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  
  const availableLanguages = ['English', 'Igbo', 'Mandarin Chinese', 'Pidgin English'];
  
  const [profile, setProfile] = useState({
    name: '', email: '', phone: '', interpreterId: '', bio: '',
    photo: null, languages: [], certifications: []
  });

  const [selectedLanguage, setSelectedLanguage] = useState('');
  
  const [availableRequests, setAvailableRequests] = useState([]);
  const [myBookings, setMyBookings] = useState([]);
  
  const [callHistory, setCallHistory] = useState([]);
  const [earningsData, setEarningsData] = useState([]);

  const [incomingCall, setIncomingCall] = useState(null);
  const [callTimer, setCallTimer] = useState(15);
  const [showBriefingModal, setShowBriefingModal] = useState(false);
  const [selectedBriefing, setSelectedBriefing] = useState('');
  const [editingBookingId, setEditingBookingId] = useState(null);
  const [newMeetingLink, setNewMeetingLink] = useState('');
  const [newMeetingPlatform, setNewMeetingPlatform] = useState('secure-room');

  const loadBookings = async (currentUser, interpreterLanguages = []) => {
    if (!currentUser) {
      console.error("❌ No user provided to loadBookings");
      return;
    }

    console.log("🔍 Loading bookings. Interpreter languages:", interpreterLanguages);

    // 1. Fetch ALL bookings assigned to this interpreter (includes completed, scheduled, etc.)
    const { data: assignedBookings, error: assignedError } = await supabase
      .from('bookings')
      .select('*')
      .eq('interpreter_id', currentUser.id)
      .order('scheduled_time', { ascending: true });

    // 2. Fetch unassigned bookings (for the dispatch board)
    const { data: unassignedBookings, error: unassignedError } = await supabase
      .from('bookings')
      .select('*')
      .is('interpreter_id', null)
      .order('scheduled_time', { ascending: true });
    
    if (assignedError || unassignedError) {
      console.error("❌ Error fetching bookings:", assignedError || unassignedError);
      return;
    }
    
    const allBookings = [...(assignedBookings || []), ...(unassignedBookings || [])];
    console.log("📦 Total bookings fetched from DB:", allBookings.length);

    const clientIds = [...new Set(allBookings.map(b => b.client_id || b.user_id).filter(Boolean))];
    let clientProfiles = {};
    
    if (clientIds.length > 0) {
      const { data: clients, error: clientError } = await supabase
        .from('profiles')
        .select('id, full_name')
        .in('id', clientIds);
      
      if (!clientError && clients) {
        clients.forEach(client => {
          clientProfiles[client.id] = client;
        });
      }
    }
    
    const enrichedBookings = allBookings.map(b => {
      const clientId = b.client_id || b.user_id;
      const client = clientProfiles[clientId] || {};
      return {
        id: b.id,
        client_name: b.contact_name || client.full_name || 'Client',
        client_email: b.contact_email || 'N/A',
        client_phone: b.contact_phone || 'N/A',
        date: new Date(b.scheduled_time).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        time: new Date(b.scheduled_time).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
        type: b.booking_type || 'Video Call',
        duration: `${b.duration_minutes} mins`,
        language: b.language || 'Not specified',
        briefing: b.briefing_notes || b.briefing || 'No briefing provided',
        meeting_link: b.meeting_link,
        meeting_platform: b.meeting_platform,
        status: b.status,
        interpreter_assigned: b.interpreter_id !== null
      };
    });

    // Filter available requests with robust, case-insensitive matching
    const available = enrichedBookings.filter(b => {
      if (b.interpreter_assigned) return false;
      
      if (!interpreterLanguages || interpreterLanguages.length === 0) {
        return true;
      }
      
      const bookingLang = b.language ? b.language.trim().toLowerCase() : '';
      return interpreterLanguages.some(lang => 
        lang.trim().toLowerCase() === bookingLang
      );
    });
    
    const mine = enrichedBookings.filter(b => b.interpreter_assigned);

    console.log("✅ Available requests to show:", available.length);
    console.log("✅ My bookings to show (including history):", mine.length);

    setAvailableRequests(available);
    setMyBookings(mine);
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) { 
        console.error("Auth error:", authError);
        setLoading(false); 
        return; 
      }
      setUser(user);

      const { data: profiles, error: profileError } = await supabase.rpc('get_my_profile');
      if (profileError) console.error("Error fetching profile:", profileError);
      const profileData = profiles?.[0];

      const newProfile = {
        name: profileData?.full_name || profileData?.name || '',
        email: user.email || profileData?.email || '',
        phone: profileData?.phone || '',
        interpreterId: `INT-${user.id.slice(0, 6).toUpperCase()}`,
        bio: profileData?.professional_info || '',
        photo: profileData?.avatar_url || profileData?.photo || null,
        languages: profileData?.languages || [],
        certifications: profileData?.certifications || []
      };
      
      setProfile(newProfile);
      setAvailability(profileData?.availability_status || 'Online');

      await loadBookings(user, newProfile.languages);

      const { data: callsData, error: callsError } = await supabase
        .from('calls')
        .select('*')
        .eq('interpreter_id', user.id)
        .eq('status', 'Completed')
        .order('created_at', { ascending: false })
        .limit(10);

      if (callsError) console.error("❌ Calls fetch error:", callsError);

      setCallHistory(callsData ? callsData.map(c => ({
        id: c.id,
        date: new Date(c.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        client: 'Individual Client',
        duration: `${c.duration_minutes || 0} mins`,
        earnings: `$${(c.cost || 0).toFixed(2)}`,
        rating: c.rating || 5,
        language: c.language || 'Not specified'
      })) : []);

      const last7Days = Array.from({ length: 7 }).map((_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - (6 - i));
        return { day: date.toLocaleDateString('en-US', { weekday: 'short' }), amount: 0 };
      });

      if (callsData) {
        callsData.forEach(call => {
          const callDate = new Date(call.created_at);
          const daysAgo = Math.floor((new Date() - callDate) / (1000 * 60 * 60 * 24));
          if (daysAgo >= 0 && daysAgo < 7) {
            last7Days[6 - daysAgo].amount += call.cost || 0;
          }
        });
      }
      setEarningsData(last7Days);
      setLoading(false);
    };

    fetchData();
  }, []);

  useEffect(() => {
    const updateAvailability = async () => {
      if (user) {
        await supabase.from('profiles').update({ availability_status: availability }).eq('id', user.id);
      }
    };
    updateAvailability();
  }, [availability, user]);

  useEffect(() => {
    if (!incomingCall || callTimer <= 0) {
      if (callTimer <= 0 && incomingCall) setIncomingCall(null);
      return;
    }
    const timer = setInterval(() => setCallTimer((prev) => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [incomingCall, callTimer]);

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) setProfile({ ...profile, photo: URL.createObjectURL(file) });
  };

  const handleAddLanguage = () => {
    if (selectedLanguage && !profile.languages.includes(selectedLanguage)) {
      setProfile({...profile, languages: [...profile.languages, selectedLanguage]});
      setSelectedLanguage('');
    }
  };

  const handleRemoveLanguage = (langToRemove) => {
    setProfile({...profile, languages: profile.languages.filter(lang => lang !== langToRemove)});
  };

  const handleSaveProfile = async () => {
    if (!user) return;
    if (profile.languages.length === 0) {
      alert("⚠️ Please add at least one language to your profile before saving.");
      return;
    }
    
    const { error } = await supabase.from('profiles').update({
      full_name: profile.name,
      phone: profile.phone, 
      professional_info: profile.bio,
      languages: profile.languages, 
      availability_status: availability
    }).eq('id', user.id);

    if (error) {
      console.error("Profile save error:", error);
      alert("Error saving profile: " + error.message);
    } else {
      alert("✅ Profile updated successfully!");
      window.location.reload();
    }
  };

  const handleClaimBooking = async (bookingId) => {
    if (!user) { 
      alert("Error: You must be logged in to claim bookings."); 
      return; 
    }

    const { data, error } = await supabase
      .from('bookings')
      .update({ 
        interpreter_id: user.id,
        status: 'scheduled'
      })
      .eq('id', bookingId)
      .select();

    if (error) {
      console.error("❌ Error claiming booking:", error);
      alert("Failed to claim booking. Please check console.\n\nError: " + error.message);
    } else if (data && data.length === 0) {
      alert("Failed to claim booking. Another interpreter may have just accepted it.");
    } else {
      await loadBookings(user, profile.languages);
    }
  };

  const handleSaveMeetingLink = async (bookingId) => {
    if (newMeetingPlatform !== 'secure-room' && !newMeetingLink.trim()) {
      alert("Please provide a valid external meeting link.");
      return;
    }

    const { error } = await supabase.from('bookings').update({ 
      meeting_link: newMeetingLink,
      meeting_platform: newMeetingPlatform
    }).eq('id', bookingId);

    if (error) {
      console.error("Error updating meeting link:", error);
      alert("Failed to save meeting link.");
    } else {
      alert("✅ Meeting link updated successfully! The client can now see it.");
      setEditingBookingId(null);
      setNewMeetingLink('');
      setNewMeetingPlatform('secure-room');
      await loadBookings(user, profile.languages);
    }
  };

  const handleAcceptCall = () => { setIncomingCall(null); alert("Call accepted!"); };
  const handleDeclineCall = () => { setIncomingCall(null); };
  const handleViewBriefing = (briefingText) => {
    setSelectedBriefing(briefingText || "No specific briefing provided.");
    setShowBriefingModal(true);
  };

  const tabs = [
    { id: 'bookings', label: 'Dispatch & Bookings', icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z' },
    { id: 'availability', label: 'Availability Status', icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' },
    { id: 'profile', label: 'Profile & Certifications', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' },
    { id: 'account', label: 'Account Settings', icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z' },
  ];

  const maxEarnings = Math.max(...earningsData.map(d => d.amount), 1);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col pt-36">
        <Navbar />
        <main className="flex-grow flex items-center justify-center">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-brand-royal border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-500 font-medium">Loading your interpreter portal...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col pt-36">
      <Navbar />
      
      {incomingCall && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 text-center relative border-t-4 border-brand-royal">
            <div className="w-20 h-20 bg-brand-royal/10 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
              <svg className="w-10 h-10 text-brand-royal" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
            </div>
            <h2 className="text-2xl font-bold text-brand-navy mb-2">Incoming Interpretation Request!</h2>
            <p className="text-gray-500 mb-6">{incomingCall.client} • {incomingCall.language}</p>
            <div className="bg-gray-50 rounded-xl p-4 mb-6 text-left text-sm">
              <p className="text-gray-600"><strong>Duration:</strong> ~{incomingCall.duration} mins</p>
              <p className="text-gray-600"><strong>Type:</strong> {incomingCall.type}</p>
              {incomingCall.briefing && <p className="text-gray-600 mt-2"><strong>Briefing:</strong> {incomingCall.briefing}</p>}
            </div>
            <div className="text-3xl font-black text-brand-royal mb-6 font-mono">{callTimer}s</div>
            <div className="flex space-x-4">
              <button onClick={handleDeclineCall} className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-3 rounded-xl transition">Decline</button>
              <button onClick={handleAcceptCall} className="flex-1 bg-green-500 hover:bg-green-600 text-white font-bold py-3 rounded-xl transition shadow-lg flex items-center justify-center space-x-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                <span>Accept Call</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {showBriefingModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 relative">
            <button onClick={() => setShowBriefingModal(false)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
            <h3 className="text-xl font-bold text-brand-navy mb-4 flex items-center">
              <svg className="w-5 h-5 mr-2 text-brand-royal" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
              Client Briefing
            </h3>
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
              <p className="text-gray-800 whitespace-pre-wrap text-sm leading-relaxed">{selectedBriefing}</p>
            </div>
          </div>
        </div>
      )}
      
      <main className="flex-grow py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
            <div>
              <h1 className="text-3xl font-bold text-brand-navy">Interpreter Portal</h1>
              <p className="text-sm text-gray-500 mt-1">Interpreter ID: <span className="font-mono font-bold text-brand-royal">{profile.interpreterId}</span></p>
            </div>
            <div className={`px-5 py-3 rounded-xl font-bold text-sm flex items-center shadow-sm transition-all duration-300 border-2 ${
              availability === 'Online' ? 'bg-green-50 border-green-200 text-green-700' : 
              availability === 'Busy' ? 'bg-yellow-50 border-yellow-200 text-yellow-700' : 'bg-gray-50 border-gray-200 text-gray-600'
            }`}>
              <span className={`w-3 h-3 rounded-full mr-3 ${availability === 'Online' ? 'bg-green-500 animate-pulse' : availability === 'Busy' ? 'bg-yellow-500' : 'bg-gray-400'}`}></span>
              <div className="flex flex-col items-start">
                <span className="text-[10px] uppercase tracking-wider opacity-70">Current Status</span>
                <span className="text-base leading-none mt-0.5">{availability === 'Online' ? 'Available for Calls' : availability === 'Busy' ? 'Busy' : 'Offline'}</span>
              </div>
              <div className="ml-4 pl-4 border-l border-current/20">
                 <select value={availability} onChange={(e) => setAvailability(e.target.value)} className="bg-transparent font-bold text-sm focus:outline-none cursor-pointer appearance-none text-right pr-5" style={{ backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`, backgroundPosition: 'right', backgroundRepeat: 'no-repeat', backgroundSize: '1.5em 1.5em' }}>
                   <option value="Online">Go Online</option>
                   <option value="Busy">Set to Busy</option>
                   <option value="Offline">Go Offline</option>
                 </select>
              </div>
            </div>
          </div>
          
          <div className="flex flex-col md:flex-row gap-8">
            <div className="md:w-64 flex-shrink-0">
              <div className="bg-white rounded-2xl shadow-md overflow-hidden">
                {tabs.map((tab) => (
                  <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`w-full text-left px-6 py-4 flex items-center space-x-3 transition border-l-4 ${activeTab === tab.id ? 'bg-brand-royal/5 border-brand-royal text-brand-royal font-bold' : 'border-transparent text-gray-600 hover:bg-gray-50'}`}>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={tab.icon} /></svg>
                    <span>{tab.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-grow">
              <div className="bg-white rounded-2xl shadow-md p-8">
                
                {activeTab === 'bookings' && (
                  <div>
                    <h2 className="text-2xl font-bold text-brand-navy mb-6">Dispatch & Bookings</h2>
                    
                    <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-8">
                      <h3 className="text-lg font-bold text-brand-navy mb-4">Earnings (Last 7 Days)</h3>
                      <div className="flex items-end justify-between space-x-2 h-32 pt-4">
                        {earningsData.map((day, index) => {
                          const height = (day.amount / maxEarnings) * 100;
                          return (
                            <div key={index} className="flex-1 flex flex-col items-center group">
                              <div className="relative w-full flex items-end justify-center h-full">
                                <div className="w-full max-w-[30px] bg-gradient-to-t from-brand-royal to-brand-cyan rounded-t-lg transition-all duration-500 hover:opacity-80 cursor-pointer relative" style={{ height: `${Math.max(height, 5)}%` }}>
                                  <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-brand-navy text-white text-xs font-bold px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition whitespace-nowrap">${day.amount.toFixed(0)}</div>
                                </div>
                              </div>
                              <p className="text-xs text-gray-500 font-medium mt-2">{day.day}</p>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid md:grid-cols-3 gap-6 mb-8">
                      <div className="bg-gradient-to-br from-brand-navy to-brand-royal rounded-2xl p-6 text-white">
                        <p className="text-blue-200 text-xs uppercase font-bold">Total Earnings (This Month)</p>
                        <h3 className="text-3xl font-black mt-2">${earningsData.reduce((sum, d) => sum + d.amount, 0).toFixed(2)}</h3>
                      </div>
                      <div className="bg-white border border-gray-200 rounded-2xl p-6">
                        <p className="text-gray-500 text-xs uppercase font-bold">Completed Calls</p>
                        <h3 className="text-3xl font-black mt-2 text-brand-navy">{callHistory.length}</h3>
                      </div>
                      <div className="bg-white border border-gray-200 rounded-2xl p-6">
                        <p className="text-gray-500 text-xs uppercase font-bold">Average Rating</p>
                        <h3 className="text-3xl font-black mt-2 text-brand-navy">{callHistory.length > 0 ? (callHistory.reduce((sum, c) => sum + c.rating, 0) / callHistory.length).toFixed(1) : '0.0'} ⭐</h3>
                      </div>
                    </div>

                    {/* SECTION 1: AVAILABLE REQUESTS (DISPATCH BOARD) */}
                    <div className="mb-10">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-2">
                        <h3 className="text-xl font-bold text-brand-navy flex items-center">
                          <svg className="w-6 h-6 mr-2 text-brand-royal" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
                          Available Requests 
                          <span className="ml-2 bg-brand-royal text-white text-xs px-2 py-1 rounded-full">{availableRequests.length}</span>
                        </h3>
                        <p className="text-sm text-gray-500">Matching your languages: <span className="font-semibold text-brand-navy">{profile.languages.join(', ') || 'None set (Showing all for testing)'}</span></p>
                      </div>

                      {availableRequests.length > 0 ? (
                        <div className="space-y-4">
                          {availableRequests.map((b) => (
                            <div key={b.id} className="bg-yellow-50 border-l-4 border-yellow-400 p-5 rounded-r-xl shadow-sm hover:shadow-md transition">
                              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                <div className="flex-grow">
                                  <div className="flex items-center gap-2 mb-2">
                                    <span className="bg-yellow-200 text-yellow-800 text-xs font-bold px-2 py-1 rounded-full">New Request</span>
                                    <span className="text-xs font-bold text-brand-navy">{b.language}</span>
                                  </div>
                                  <p className="font-bold text-brand-navy text-lg">{b.client_name}</p>
                                  <p className="text-sm text-gray-600">{b.date} at {b.time} ({b.duration}) • {b.type}</p>
                                  {b.briefing && b.briefing !== 'No briefing provided' && (
                                    <p className="text-xs text-gray-500 mt-2 italic line-clamp-2">"{b.briefing}"</p>
                                  )}
                                </div>
                                <div className="flex flex-col sm:flex-row gap-2 min-w-[200px]">
                                  <button 
                                    onClick={() => handleViewBriefing(b.briefing)} 
                                    className="bg-white text-brand-royal border border-brand-royal/20 hover:bg-brand-royal hover:text-white px-4 py-2 rounded-lg text-sm font-bold transition flex items-center justify-center space-x-1"
                                  >
                                    <span>View Details</span>
                                  </button>
                                  <button 
                                    onClick={() => handleClaimBooking(b.id)} 
                                    className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-bold transition flex items-center justify-center space-x-1 shadow-sm"
                                  >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                                    <span>Accept Request</span>
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="bg-gray-50 rounded-xl p-8 text-center text-gray-500">
                          <svg className="w-12 h-12 mx-auto mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" /></svg>
                          <p>No new requests matching your languages at this time.</p>
                        </div>
                      )}
                    </div>

                    {/* SECTION 2: MY ACCEPTED BOOKINGS (NOW INCLUDES HISTORY) */}
                    <div>
                      <h3 className="text-xl font-bold text-brand-navy mb-4 flex items-center">
                        <svg className="w-6 h-6 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>
                        My Bookings & History
                      </h3>

                      {myBookings.length > 0 ? (
                        <div className="space-y-4">
                          {myBookings.map((b) => (
                            <div key={b.id} className={`p-5 rounded-xl shadow-sm border ${
                              b.status === 'completed' ? 'bg-gray-50 border-gray-200' : 'bg-blue-50 border-blue-100'
                            }`}>
                              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                                <div className="flex-grow">
                                  <div className="flex items-center gap-2 mb-2">
                                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                                      b.status === 'completed' ? 'bg-gray-200 text-gray-700' : 'bg-green-100 text-green-700'
                                    }`}>
                                      {b.status.charAt(0).toUpperCase() + b.status.slice(1)}
                                    </span>
                                    <span className="text-xs font-bold text-brand-navy">{b.language}</span>
                                  </div>
                                  <p className="font-bold text-brand-navy text-lg">{b.client_name}</p>
                                  <p className="text-sm text-gray-600">{b.date} at {b.time} ({b.duration}) • {b.type}</p>
                                  
                                  <div className="mt-3 space-y-2">
                                    {b.meeting_link ? (
                                      <div className="flex items-center text-xs text-green-600 font-medium">
                                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg>
                                        Link: {b.meeting_platform === 'secure-room' ? 'Secure Room' : b.meeting_platform.charAt(0).toUpperCase() + b.meeting_platform.slice(1)}
                                      </div>
                                    ) : b.status !== 'completed' && (
                                      <div className="flex items-center text-xs text-red-500 font-medium">
                                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                                        Action Required: Add meeting link
                                      </div>
                                    )}
                                  </div>
                                </div>
                                
                                <div className="flex flex-col sm:flex-row gap-2 min-w-[200px]">
                                  {b.briefing && b.briefing !== 'No briefing provided' && (
                                    <button onClick={() => handleViewBriefing(b.briefing)} className="bg-white text-brand-royal border border-brand-royal/20 hover:bg-brand-royal hover:text-white px-4 py-2 rounded-lg text-sm font-bold transition flex items-center justify-center space-x-1">
                                      <span>Briefing</span>
                                    </button>
                                  )}
                                  
                                  {b.status !== 'completed' && (
                                    editingBookingId === b.id ? (
                                      <div className="flex flex-col space-y-2 w-full sm:w-64 bg-white p-3 rounded-lg border border-brand-royal/20 shadow-sm">
                                        <select value={newMeetingPlatform} onChange={(e) => setNewMeetingPlatform(e.target.value)} className="text-xs px-2 py-1.5 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-brand-royal bg-white">
                                          <option value="secure-room">Secure Room</option>
                                          <option value="zoom">Zoom</option>
                                          <option value="teams">Microsoft Teams</option>
                                          <option value="meet">Google Meet</option>
                                          <option value="other">Other External Link</option>
                                        </select>
                                        <input 
                                          type="url" 
                                          placeholder={newMeetingPlatform === 'secure-room' ? "Leave blank for Secure Room" : "Paste external meeting link here..."} 
                                          value={newMeetingLink} 
                                          onChange={(e) => setNewMeetingLink(e.target.value)} 
                                          className="text-xs px-2 py-1.5 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-brand-royal w-full" 
                                        />
                                        <div className="flex space-x-2 mt-1">
                                          <button onClick={() => handleSaveMeetingLink(b.id)} className="flex-1 bg-green-500 text-white px-3 py-1.5 rounded text-xs font-bold hover:bg-green-600 transition">Save</button>
                                          <button onClick={() => { setEditingBookingId(null); setNewMeetingLink(''); setNewMeetingPlatform('secure-room'); }} className="flex-1 bg-gray-200 text-gray-700 px-3 py-1.5 rounded text-xs font-bold hover:bg-gray-300 transition">Cancel</button>
                                        </div>
                                      </div>
                                    ) : (
                                      <button onClick={() => { setEditingBookingId(b.id); setNewMeetingLink(b.meeting_link || ''); setNewMeetingPlatform(b.meeting_platform || 'secure-room'); }} className="bg-brand-cyan text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-brand-royal transition flex items-center justify-center space-x-1">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                                        <span>{b.meeting_link ? 'Edit Link' : 'Add Link'}</span>
                                      </button>
                                    )
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="bg-gray-50 rounded-xl p-8 text-center text-gray-500">
                          <p>You haven't accepted any bookings yet.</p>
                        </div>
                      )}
                    </div>

                  </div>
                )}

                {activeTab === 'availability' && (
                  <div>
                    <h2 className="text-2xl font-bold text-brand-navy mb-6">Availability Status</h2>
                    <p className="text-gray-500 mb-8">Set your current status. You will only receive instant call requests when you are <strong className="text-green-600">Online</strong>.</p>
                    <div className="grid md:grid-cols-3 gap-6 mb-10">
                      {['Online', 'Busy', 'Offline'].map((status) => (
                        <button key={status} onClick={() => setAvailability(status)} className={`p-6 rounded-2xl border-2 transition flex flex-col items-center justify-center ${availability === status ? status === 'Online' ? 'border-green-500 bg-green-50' : status === 'Busy' ? 'border-yellow-500 bg-yellow-50' : 'border-gray-400 bg-gray-50' : 'border-gray-200 hover:border-gray-300'}`}>
                          <span className={`w-4 h-4 rounded-full mb-3 ${status === 'Online' ? 'bg-green-500' : status === 'Busy' ? 'bg-yellow-500' : 'bg-gray-400'}`}></span>
                          <span className={`text-xl font-bold ${status === 'Online' ? 'text-green-700' : status === 'Busy' ? 'text-yellow-700' : 'text-gray-600'}`}>{status}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === 'profile' && (
                  <div>
                    <h2 className="text-2xl font-bold text-brand-navy mb-6">Professional Profile</h2>
                    <div className="flex items-center space-x-6 mb-8 pb-8 border-b border-gray-100">
                      <div className="w-24 h-24 rounded-full bg-gray-200 overflow-hidden flex items-center justify-center">
                        {profile.photo ? <img src={profile.photo} alt="Profile" className="w-full h-full object-cover" /> : <span className="text-3xl font-bold text-gray-400">{profile.name ? profile.name.charAt(0) : 'I'}</span>}
                      </div>
                      <div>
                        <label className="bg-brand-royal hover:bg-brand-navy text-white px-4 py-2 rounded-lg font-medium cursor-pointer transition inline-block">
                          Upload Photo <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                        </label>
                      </div>
                    </div>
                    <div className="grid md:grid-cols-2 gap-6 mb-6">
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">Full Name</label>
                        <input type="text" value={profile.name} onChange={(e) => setProfile({...profile, name: e.target.value})} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-royal" />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">Email Address</label>
                        <input type="email" value={profile.email || user?.email || ''} disabled className="w-full px-4 py-3 border border-gray-200 bg-gray-50 rounded-lg text-gray-500" />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">Phone Number</label>
                        <input type="tel" value={profile.phone} onChange={(e) => setProfile({...profile, phone: e.target.value})} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-royal" />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">Interpreter ID (Read Only)</label>
                        <input type="text" value={profile.interpreterId || `INT-${user?.id.slice(0, 6).toUpperCase() || 'XXXXXX'}`} disabled className="w-full px-4 py-3 border border-gray-200 bg-gray-50 rounded-lg text-gray-500 font-mono" />
                      </div>
                    </div>
                    <div className="mb-6">
                      <label className="block text-sm font-bold text-gray-700 mb-2">Languages Spoken <span className="text-red-500">*</span></label>
                      <div className="flex flex-wrap gap-2 mb-3">
                        {profile.languages.map((lang, idx) => (
                          <span key={idx} className="bg-brand-cyan/10 text-brand-navy px-3 py-1.5 rounded-full text-sm font-bold flex items-center border border-brand-cyan/20">
                            {lang}
                            <button onClick={() => handleRemoveLanguage(lang)} className="ml-2 text-brand-cyan hover:text-red-500 font-bold transition">×</button>
                          </span>
                        ))}
                      </div>
                      <div className="flex gap-3">
                        <select value={selectedLanguage} onChange={(e) => setSelectedLanguage(e.target.value)} className="flex-grow px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-royal bg-white">
                          <option value="">Select a language...</option>
                          {availableLanguages.map((lang) => (<option key={lang} value={lang} disabled={profile.languages.includes(lang)}>{lang} {profile.languages.includes(lang) ? '(Already added)' : ''}</option>))}
                        </select>
                        <button type="button" onClick={handleAddLanguage} disabled={!selectedLanguage} className="bg-brand-royal hover:bg-brand-navy disabled:bg-gray-300 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg font-bold transition shadow-md whitespace-nowrap">Add Language</button>
                      </div>
                    </div>
                    <div className="mb-6">
                      <label className="block text-sm font-bold text-gray-700 mb-2">Professional Information / Bio</label>
                      <textarea rows="4" value={profile.bio} onChange={(e) => setProfile({...profile, bio: e.target.value})} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-royal" placeholder="Tell clients about your experience..."></textarea>
                    </div>
                    <button onClick={handleSaveProfile} className="bg-brand-royal hover:bg-brand-navy text-white px-8 py-3 rounded-lg font-bold transition shadow-md">Save Profile Changes</button>
                  </div>
                )}

                {activeTab === 'account' && (
                  <div>
                    <h2 className="text-2xl font-bold text-brand-navy mb-6">Account & Profile Management</h2>
                    <div className="max-w-md space-y-4">
                      <div><label className="block text-sm font-bold text-gray-700 mb-2">Current Password</label><input type="password" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-royal" /></div>
                      <div><label className="block text-sm font-bold text-gray-700 mb-2">New Password</label><input type="password" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-royal" /></div>
                      <button className="bg-brand-royal hover:bg-brand-navy text-white px-8 py-3 rounded-lg font-bold transition shadow-md">Update Password</button>
                    </div>
                  </div>
                )}

              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default InterpreterDashboard;