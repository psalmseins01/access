import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Calendar from '../components/Calendar';
import PaymentModal from '../components/PaymentModal';

function VideoBooking() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [duration, setDuration] = useState(60);
  const [isPremium, setIsPremium] = useState(false);
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  
  // Core 4 Languages & Briefing States
  const [selectedLanguage, setSelectedLanguage] = useState('Mandarin Chinese');
  const [briefingContext, setBriefingContext] = useState('');
  const [secureRoomId, setSecureRoomId] = useState('');

  // Meeting Platform & Link States
  const [meetingPlatform, setMeetingPlatform] = useState('secure-room');
  const [meetingLink, setMeetingLink] = useState('');

  // State for dynamic booked slots from Supabase
  const [dynamicBookedSlots, setDynamicBookedSlots] = useState([]);

  // State for the matched interpreter
  const [matchedInterpreter, setMatchedInterpreter] = useState(null);

  // Pricing Logic: Base rate $2/min. Premium adds 20%.
  const baseRate = 2; 
  const premiumMultiplier = isPremium ? 1.20 : 1.00;
  const totalCost = (duration * baseRate) * premiumMultiplier;

  const allSlots = [];
  for (let i = 9; i <= 17; i++) {
    allSlots.push(`${i.toString().padStart(2, '0')}:00`);
    if (i !== 17) allSlots.push(`${i.toString().padStart(2, '0')}:30`);
  }

  // Fallback Interpreter Profiles (used if DB is empty)
  const interpreterProfiles = {
    'English': { name: 'Sarah Jenkins', rating: 4.9, sessions: 342, specialty: 'Business & Legal' },
    'Igbo': { name: 'Chidi Okafor', rating: 5.0, sessions: 128, specialty: 'Medical & Community' },
    'Mandarin Chinese': { name: 'Li Wei', rating: 4.9, sessions: 512, specialty: 'Corporate & Technical' },
    'Pidgin English': { name: 'Emeka Nwosu', rating: 4.8, sessions: 215, specialty: 'General & Community' }
  };

  // 1. Fetch an available interpreter for the selected language
  useEffect(() => {
    const fetchInterpreter = async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name')
        .eq('role', 'interpreter')
        .eq('availability_status', 'Online')
        .limit(1)
        .single();

      if (data && !error) {
        setMatchedInterpreter({
          id: data.id,
          name: data.full_name || 'Professional Interpreter',
          rating: 4.9,
          sessions: 100
        });
      } else {
        const mock = interpreterProfiles[selectedLanguage];
        setMatchedInterpreter({
          id: 'mock-interpreter',
          name: mock.name,
          rating: mock.rating,
          sessions: mock.sessions
        });
      }
    };
    fetchInterpreter();
  }, [selectedLanguage]);

  // 2. Fetch booked slots from Supabase when a date is selected
  useEffect(() => {
    const fetchBookedSlots = async () => {
      if (!selectedDate) {
        setDynamicBookedSlots([]);
        return;
      }
      
      const startOfDay = new Date(`${selectedDate}T00:00:00`).toISOString();
      const endOfDay = new Date(`${selectedDate}T23:59:59`).toISOString();

      const { data, error } = await supabase
        .from('bookings')
        .select('scheduled_time')
        .gte('scheduled_time', startOfDay)
        .lte('scheduled_time', endOfDay)
        .in('status', ['scheduled', 'pending', 'completed']); 

      if (data && !error) {
        const booked = data.map(booking => {
          const date = new Date(booking.scheduled_time);
          return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
        });
        setDynamicBookedSlots(booked);
      } else {
        setDynamicBookedSlots([]);
      }
    };

    fetchBookedSlots();
  }, [selectedDate]);

  // 3. Fetch User
  useEffect(() => {
    const fetchUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      if (user) {
        setUserEmail(user.email || '');
      }
      setLoading(false);
    };
    fetchUser();
  }, []);

  const handleConfirm = () => {
    // CRITICAL FIX: Ensure user is logged in before opening payment
    if (!user) {
      alert("Please log in to book an appointment.");
      navigate('/login', { state: { from: '/book' } });
      return;
    }

    if (selectedDate && selectedTime) {
      if (meetingPlatform !== 'secure-room' && !meetingLink.trim()) {
        alert(`Please provide a valid ${meetingPlatform === 'zoom' ? 'Zoom' : meetingPlatform === 'teams' ? 'Microsoft Teams' : 'Meeting'} link.`);
        return;
      }
      setIsPaymentOpen(true);
    } else {
      alert("Please select a date and time!");
    }
  };

  const handlePaymentSuccess = async (reference) => {
    setIsPaymentOpen(false);
    console.log("Payment success triggered. User:", user);
    
    // CRITICAL FIX: Only save to DB if user is authenticated
    if (user && selectedDate && selectedTime && matchedInterpreter) {
      try {
        // 1. Fetch current wallet balance
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('wallet_balance')
          .eq('id', user.id)
          .single();

        if (profileError) throw profileError;

        const currentBalance = profileData.wallet_balance || 0;
        const newBalance = Math.max(0, currentBalance - totalCost);

        // 2. Deduct from wallet
        const { error: updateError } = await supabase
          .from('profiles')
          .update({ wallet_balance: newBalance })
          .eq('id', user.id);

        if (updateError) throw updateError;

        // 3. Log the debit transaction
        const { error: txError } = await supabase.from('transactions').insert([{
          user_id: user.id,
          client_id: user.id, // Fallback for schema compatibility
          type: 'debit',
          amount: totalCost,
          description: `Video Interpretation Booking (${selectedLanguage}, ${duration} mins)`,
          reference: reference?.reference || `VIDEO-${Date.now()}`,
          created_at: new Date().toISOString()
        }]);

        if (txError) console.error("Transaction error:", txError);

        // 4. Save booking record to Supabase
        const scheduledTime = new Date(`${selectedDate}T${selectedTime}:00`).toISOString();
        const roomId = Math.random().toString(36).substring(2, 10).toUpperCase();
        setSecureRoomId(roomId);

        // Determine the final meeting link to save
        const finalMeetingLink = meetingPlatform === 'secure-room' 
          ? `https://accesslingua.com/room/${roomId}` 
          : meetingLink;

        console.log("Attempting to save booking to database...");
        const { data: newBooking, error: bookingError } = await supabase.from('bookings').insert([{
          client_id: user.id,
          user_id: user.id, // Added to match your DB schema and RLS policies
          interpreter_id: matchedInterpreter.id !== 'mock-interpreter' ? matchedInterpreter.id : null,
          language: selectedLanguage,
          booking_type: 'Video Call',
          duration_minutes: duration,
          scheduled_time: scheduledTime,
          briefing_notes: briefingContext,
          is_premium: isPremium,
          status: 'scheduled',
          estimated_rate: totalCost,
          meeting_platform: meetingPlatform,
          meeting_link: finalMeetingLink
        }]).select(); // Added .select() to verify what was saved

        if (bookingError) {
          console.error("Booking DB Error:", bookingError);
          throw bookingError;
        } else {
          console.log("✅ Booking saved successfully:", newBooking);
        }

      } catch (err) {
        console.error("Error processing payment and updating wallet:", err);
        alert("Payment was successful, but there was an error saving the booking. Please contact support with your transaction reference: " + (reference?.reference || 'N/A'));
      }
    } else {
      console.error("User or booking details missing during payment success");
      alert("Error: You must be logged in to complete this booking. Please try again.");
      return; // Prevent showing success screen if data is missing
    }

    setShowSuccess(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col pt-36">
        <Navbar />
        <main className="flex-grow flex items-center justify-center">
          <div className="w-12 h-12 border-4 border-brand-royal border-t-transparent rounded-full animate-spin"></div>
        </main>
        <Footer />
      </div>
    );
  }

  // --- SUCCESS STATE ---
  if (showSuccess) {
    const displayLink = meetingPlatform === 'secure-room' 
      ? `https://accesslingua.com/room/${secureRoomId}` 
      : meetingLink;
      
    const platformTitle = meetingPlatform === 'secure-room' 
      ? 'Your Secure Access Lingua Room' 
      : `Join via ${meetingPlatform.charAt(0).toUpperCase() + meetingPlatform.slice(1)}`;

    return (
      <div className="min-h-screen bg-gray-50 flex flex-col pt-36">
        <Navbar />
        <main className="flex-grow flex items-center justify-center py-12 px-4">
          <div className="bg-white rounded-3xl shadow-xl p-10 max-w-2xl w-full text-center animate-fadeIn">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
            </div>
            <h1 className="text-3xl font-black text-brand-navy mb-2">Video Appointment Confirmed!</h1>
            <p className="text-gray-500 mb-8">Your meeting details have been securely saved.</p>

            {/* Dynamic Meeting Link Section */}
            <div className="bg-brand-navy/5 border border-brand-royal/20 rounded-2xl p-6 text-left mb-8">
              <p className="text-xs text-brand-royal font-bold uppercase tracking-wider mb-2 flex items-center">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                {platformTitle}
              </p>
              <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-brand-royal/20">
                <span className="text-brand-navy font-mono font-bold truncate">{displayLink}</span>
                <button 
                  onClick={() => navigator.clipboard.writeText(displayLink)}
                  className="ml-4 text-brand-royal hover:text-brand-navy font-bold text-sm whitespace-nowrap flex items-center"
                >
                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                  Copy
                </button>
              </div>
              <p className="text-sm text-gray-600 mt-4">
                <strong>Interpreter:</strong> {matchedInterpreter?.name} &nbsp;|&nbsp; <strong>Language:</strong> {selectedLanguage}
              </p>
            </div>

            <div className="bg-gray-50 rounded-2xl p-6 text-left space-y-4 mb-8">
              <div className="flex items-start space-x-3">
                <svg className="w-6 h-6 text-brand-royal flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                <div>
                  <h4 className="font-bold text-gray-800">Confirmation & Reminders Sent</h4>
                  <p className="text-sm text-gray-600">A calendar invite and receipt were sent to <span className="font-medium text-brand-navy">{userEmail || 'your email'}</span>. You will receive reminders 24 hours and 1 hour before the call.</p>
                </div>
              </div>
              {briefingContext && (
                <div className="flex items-start space-x-3 pt-4 border-t border-gray-200">
                  <svg className="w-6 h-6 text-brand-cyan flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
                  <div>
                    <h4 className="font-bold text-gray-800">Briefing Notes Attached</h4>
                    <p className="text-sm text-gray-600">Your context notes have been securely forwarded to your interpreter.</p>
                  </div>
                </div>
              )}
            </div>

            {/* Clear Navigation Buttons */}
            <div className="flex flex-col space-y-3">
              <button 
                onClick={() => window.location.href = '/client-dashboard'} 
                className="w-full bg-brand-royal hover:bg-brand-navy text-white font-bold py-4 rounded-xl transition shadow-lg text-lg flex items-center justify-center space-x-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
                <span>Go to My Dashboard</span>
              </button>
              
              <button 
                onClick={() => window.location.href = '/'} 
                className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-3 rounded-xl transition"
              >
                Return to Home
              </button>
            </div>

          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // --- BOOKING FORM STATE ---
  return (
    <div className="min-h-screen bg-white flex flex-col pt-36">
      <Navbar />
      
      <PaymentModal 
        isOpen={isPaymentOpen} 
        onClose={() => setIsPaymentOpen(false)} 
        amount={totalCost.toFixed(2)} 
        purpose="Video Interpretation Appointment" 
        onSuccess={handlePaymentSuccess}
        userEmail={user?.email}
      />

      <main className="flex-grow">
        <section className="bg-gradient-to-br from-brand-navy via-brand-royal to-brand-cyan text-white py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Schedule Video Interpretation</h1>
            <p className="text-xl text-blue-100 max-w-2xl mx-auto">
              Connect face-to-face with certified interpreters via our secure platform or your preferred meeting tool.
            </p>
          </div>
        </section>

        <section className="py-20 bg-gray-50">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-white rounded-3xl shadow-xl p-8 md:p-12">
              <h2 className="text-2xl font-bold text-brand-navy mb-8">Book Your Video Session</h2>
              
              <div className="grid lg:grid-cols-2 gap-12">
                {/* Left Column: Form */}
                <div className="space-y-6">
                  <div>
                    <label className="block text-gray-700 font-medium mb-2">Email Address</label>
                    <input 
                      type="email" 
                      value={userEmail}
                      onChange={(e) => setUserEmail(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-royal" 
                      placeholder="john@example.com" 
                    />
                  </div>

                  <div>
                    <label className="block text-gray-700 font-medium mb-4">Select Date</label>
                    <Calendar selectedDate={selectedDate} onDateSelect={setSelectedDate} />
                  </div>

                  {selectedDate && (
                    <div>
                      <label className="block text-gray-700 font-medium mb-4">Select Time</label>
                      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                        {allSlots.map((time) => {
                          const isBooked = dynamicBookedSlots.includes(time);
                          const isSelected = selectedTime === time;
                          return (
                            <button
                              key={time}
                              type="button"
                              disabled={isBooked}
                              onClick={() => setSelectedTime(time)}
                              className={`py-2 px-3 rounded-lg font-medium text-sm transition ${
                                isBooked ? 'bg-gray-100 text-gray-400 cursor-not-allowed line-through' : isSelected ? 'bg-brand-royal text-white shadow-md' : 'bg-white border border-gray-300 text-gray-700 hover:border-brand-royal hover:text-brand-royal'
                              }`}
                            >
                              {time}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Right Column: Options & Summary */}
                <div className="space-y-6">
                  <div>
                    <label className="block text-gray-700 font-medium mb-2">Language Needed</label>
                    <select 
                      value={selectedLanguage}
                      onChange={(e) => setSelectedLanguage(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-royal bg-white"
                    >
                      <option>English</option>
                      <option>Igbo</option>
                      <option>Mandarin Chinese</option>
                      <option>Pidgin English</option>
                    </select>
                  </div>

                  {/* Matched Interpreter Preview Card */}
                  <div className="bg-gradient-to-br from-brand-navy to-brand-royal rounded-xl p-5 text-white shadow-lg transition-all duration-500">
                    <div className="flex items-center space-x-4">
                      <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center text-xl font-bold border-2 border-white/30 backdrop-blur-sm">
                        {matchedInterpreter?.name ? matchedInterpreter.name.charAt(0) : 'I'}
                      </div>
                      <div className="flex-grow">
                        <h4 className="font-bold text-base flex items-center">
                          Meet Your Matched Interpreter
                          <span className="ml-2 w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                        </h4>
                        <p className="text-blue-200 text-sm font-medium">{matchedInterpreter?.name || 'Loading...'}</p>
                        <div className="flex items-center space-x-3 mt-1 text-xs">
                          <span className="flex items-center text-yellow-400 font-bold">
                            <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
                            {matchedInterpreter?.rating || '4.9'}
                          </span>
                          <span className="text-blue-300">•</span>
                          <span className="text-blue-100">{matchedInterpreter?.sessions || '100'}+ Sessions</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-gray-700 font-medium mb-4">Session Duration</label>
                    <div className="grid grid-cols-3 gap-4">
                      {[
                        { val: 30, label: '30 Mins' },
                        { val: 60, label: '1 Hour' },
                        { val: 90, label: '1.5 Hours' }
                      ].map((option) => (
                        <button
                          key={option.val}
                          type="button"
                          onClick={() => setDuration(option.val)}
                          className={`py-3 rounded-lg font-bold transition border-2 ${
                            duration === option.val ? 'bg-brand-navy text-white border-brand-navy' : 'bg-white text-gray-700 border-gray-300 hover:border-brand-royal'
                          }`}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Meeting Platform Selection */}
                  <div>
                    <label className="block text-gray-700 font-medium mb-2">Meeting Platform</label>
                    <select 
                      value={meetingPlatform}
                      onChange={(e) => setMeetingPlatform(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-royal bg-white"
                    >
                      <option value="secure-room">Access Lingua Secure Room (Default)</option>
                      <option value="zoom">Zoom</option>
                      <option value="teams">Microsoft Teams</option>
                      <option value="other">Other (Provide Link)</option>
                    </select>
                  </div>

                  {/* Conditional Meeting Link Input */}
                  {meetingPlatform !== 'secure-room' && (
                    <div>
                      <label className="block text-gray-700 font-medium mb-2">
                        {meetingPlatform === 'zoom' ? 'Zoom Meeting Link' : 
                         meetingPlatform === 'teams' ? 'Microsoft Teams Meeting Link' : 'Meeting Link'}
                      </label>
                      <input 
                        type="url"
                        value={meetingLink}
                        onChange={(e) => setMeetingLink(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-royal" 
                        placeholder="https://..."
                        required
                      />
                      <p className="text-xs text-gray-500 mt-1">The interpreter and client will use this link to join.</p>
                    </div>
                  )}

                  {/* Premium Toggle */}
                  <div className={`border-2 rounded-xl p-5 transition ${isPremium ? 'border-brand-royal bg-brand-royal/5' : 'border-gray-200 bg-white'}`}>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-bold text-gray-800 flex items-center">
                        <svg className="w-5 h-5 text-brand-royal mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                        Premium HD Recording & Transcripts
                      </h4>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" checked={isPremium} onChange={() => setIsPremium(!isPremium)} className="sr-only peer" />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-royal"></div>
                      </label>
                    </div>
                    <p className="text-sm text-gray-600">Includes secure proprietary video room, HD recording, and automated transcripts. <span className="font-bold text-brand-royal">(+20% Premium)</span></p>
                  </div>

                  {/* Pre-Call Smart Briefing */}
                  <div>
                    <label className="block text-gray-700 font-medium mb-2">Pre-Call Smart Briefing (Optional)</label>
                    <textarea
                      value={briefingContext}
                      onChange={(e) => setBriefingContext(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-royal bg-white resize-none transition"
                      rows="3"
                      placeholder="e.g., 'Discussing MRI results for John Doe' or 'Legal terms: Affidavit, Deposition'..."
                    ></textarea>
                  </div>

                  {/* Cost Summary */}
                  <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-600">Base Rate ({duration} mins)</span>
                      <span className="font-bold">${(duration * baseRate).toFixed(2)}</span>
                    </div>
                    {isPremium && (
                      <div className="flex justify-between mb-2 text-brand-royal">
                        <span className="font-medium">Premium Fee (20%)</span>
                        <span className="font-bold">+${((duration * baseRate) * 0.20).toFixed(2)}</span>
                      </div>
                    )}
                    <div className="border-t border-gray-300 my-3"></div>
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-bold text-gray-800">Total Due</span>
                      <span className="text-3xl font-black text-brand-navy">${totalCost.toFixed(2)}</span>
                    </div>
                  </div>

                  <button 
                    onClick={handleConfirm}
                    className="w-full bg-brand-royal hover:bg-brand-navy text-white font-bold py-4 rounded-lg transition shadow-lg text-lg"
                  >
                    Pay & Schedule Video Call
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

export default VideoBooking;