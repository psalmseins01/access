import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Calendar from '../components/Calendar';
import PaymentModal from '../components/PaymentModal';

function BookInterpreter() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  
  // Duration States
  const [duration, setDuration] = useState(30);
  const [isCustomDuration, setIsCustomDuration] = useState(false);
  const [customDuration, setCustomDuration] = useState('');
  
  const [isEmergency, setIsEmergency] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('Mandarin Chinese');
  
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [timeLeft, setTimeLeft] = useState(0);
  
  // State for Pre-Call Smart Briefing
  const [briefingContext, setBriefingContext] = useState('');

  // State for dynamic booked slots from Supabase
  const [dynamicBookedSlots, setDynamicBookedSlots] = useState([]);

  // Mock data for matched interpreters based on language
  const interpreterProfiles = {
    'English': { name: 'Sarah Jenkins', rating: 4.9, sessions: 342, specialty: 'Business & Legal' },
    'Igbo': { name: 'Chidi Okafor', rating: 5.0, sessions: 128, specialty: 'Medical & Community' },
    'Mandarin Chinese': { name: 'Li Wei', rating: 4.9, sessions: 512, specialty: 'Corporate & Technical' },
    'Pidgin English': { name: 'Emeka Nwosu', rating: 4.8, sessions: 215, specialty: 'General & Community' }
  };

  // --- DYNAMIC PER-MINUTE PRICING LOGIC ---
  const rateMap = {
    'Mandarin Chinese': 0.50,
    'Igbo': 0.40,
    'English': 0.50,
    'Pidgin English': 0.40
  };
  const currentRate = rateMap[selectedLanguage] || 0.50;
  
  // Use custom duration if selected, otherwise use preset duration
  const activeDuration = isCustomDuration ? (parseInt(customDuration) || 0) : duration;
  
  const emergencyFee = isEmergency ? 20.00 : 0;
  const subtotal = activeDuration * currentRate;
  const totalCost = subtotal + emergencyFee;

  const allSlots = [];
  for (let i = 9; i <= 17; i++) {
    allSlots.push(`${i.toString().padStart(2, '0')}:00`);
    if (i !== 17) allSlots.push(`${i.toString().padStart(2, '0')}:30`);
  }

  // SAFE DATE FORMATTER: Prevents "1970" or "Invalid Date" bugs
  const formatDisplayDate = (dateInput) => {
    if (!dateInput) return 'Select a date';
    let d;
    if (dateInput instanceof Date) {
      d = dateInput;
    } else if (typeof dateInput === 'number') {
      const now = new Date();
      d = new Date(now.getFullYear(), now.getMonth(), dateInput);
    } else {
      d = new Date(dateInput);
    }
    if (isNaN(d.getTime()) || d.getFullYear() < 2020) return 'Invalid Date';
    return d.toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
  };

  // Fetch logged-in user on mount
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

  // Fetch booked slots from Supabase when a date is selected
  useEffect(() => {
    const fetchBookedSlots = async () => {
      if (!selectedDate) {
        setDynamicBookedSlots([]);
        return;
      }
      
      // SMART DATE PARSING: Handles Date objects, strings, AND buggy numbers (like '14')
      let dateObj;
      if (selectedDate instanceof Date) {
        dateObj = selectedDate;
      } else if (typeof selectedDate === 'string') {
        dateObj = new Date(selectedDate);
      } else if (typeof selectedDate === 'number') {
        // Fallback: If calendar only returns the day number, assume current month/year
        const now = new Date();
        dateObj = new Date(now.getFullYear(), now.getMonth(), selectedDate);
        console.log("⚠️ Calendar returned a number. Reconstructed date to:", dateObj);
      } else {
        console.error("Invalid date type:", selectedDate);
        setDynamicBookedSlots([]);
        return;
      }

      if (isNaN(dateObj.getTime())) {
        console.error("Invalid date selected:", selectedDate);
        setDynamicBookedSlots([]);
        return;
      }

      const startOfDay = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate()).toISOString();
      const endOfDay = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate(), 23, 59, 59, 999).toISOString();

      const { data, error } = await supabase
        .from('bookings')
        .select('scheduled_time')
        .gte('scheduled_time', startOfDay)
        .lte('scheduled_time', endOfDay)
        .in('status', ['scheduled', 'pending', 'completed']); 

      if (data && !error) {
        const booked = data.map(booking => {
          const bDate = new Date(booking.scheduled_time);
          if (isNaN(bDate.getTime())) return null;
          return `${bDate.getHours().toString().padStart(2, '0')}:${bDate.getMinutes().toString().padStart(2, '0')}`;
        }).filter(Boolean);
        
        setDynamicBookedSlots(booked);
      } else {
        setDynamicBookedSlots([]);
      }
    };

    fetchBookedSlots();
  }, [selectedDate]);

  useEffect(() => {
    if (!isSessionActive || timeLeft <= 0) return;
    const timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [isSessionActive, timeLeft]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleCopyLink = () => {
    const mockLink = `https://accesslingua.com/session/${Date.now().toString(36).toUpperCase()}`;
    navigator.clipboard.writeText(mockLink).then(() => {
      alert("Secure guest link copied to clipboard! You can now share this with your client.");
    });
  };

  const handleDownloadCalendar = () => {
    const eventDate = new Date(); 
    const endDate = new Date(eventDate.getTime() + activeDuration * 60000);
    const formatICSDate = (date) => date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

    const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Access Lingua//EN
BEGIN:VEVENT
SUMMARY:Interpretation Session (${selectedLanguage})
DTSTART:${formatICSDate(eventDate)}
DTEND:${formatICSDate(endDate)}
DESCRIPTION:Professional Interpretation Session booked via Access Lingua. Briefing: ${briefingContext || 'None provided.'}
LOCATION:Virtual / Access Lingua Platform
END:VEVENT
END:VCALENDAR`;

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'access-lingua-appointment.ics');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleConfirmBooking = () => {
    if (!user) {
      alert("Please log in to book an appointment.");
      navigate('/login', { state: { from: '/book' } });
      return;
    }

    if (isCustomDuration && (!customDuration || parseInt(customDuration) <= 0)) {
      alert("Please enter a valid duration in minutes.");
      return;
    }

    if (selectedDate && selectedTime) {
      setIsPaymentOpen(true);
    } else {
      alert("Please select a date and an available time slot!");
    }
  };

  // 100% BULLETPROOF DATE PARSING & FALLBACK REDIRECT
  const handlePaymentSuccess = async (reference) => {
    setIsPaymentOpen(false); // Close payment modal immediately
    
    if (user && selectedDate && selectedTime) {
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
          type: 'debit',
          amount: totalCost,
          description: `Interpretation Booking (${selectedLanguage}, ${activeDuration} mins)`,
          reference: reference?.reference || `BOOK-${Date.now()}`,
          created_at: new Date().toISOString()
        }]);

        if (txError) console.error("Transaction error:", txError);

        // 4. Save booking record to Supabase (SMART DATE CONSTRUCTION)
        console.log("DEBUG: selectedDate raw value =", selectedDate, "Type:", typeof selectedDate);
        
        let tempDate;
        if (selectedDate instanceof Date) {
          tempDate = selectedDate;
        } else if (typeof selectedDate === 'string') {
          tempDate = new Date(selectedDate);
        } else if (typeof selectedDate === 'number') {
          // Fallback: If calendar only returns the day number (e.g., 14), assume current month/year
          const now = new Date();
          tempDate = new Date(now.getFullYear(), now.getMonth(), selectedDate);
          console.log("⚠️ WARNING: selectedDate was a number. Reconstructed date to:", tempDate);
        } else {
          throw new Error(`Invalid date type: ${typeof selectedDate}. Expected Date object, string, or number.`);
        }
        
        if (isNaN(tempDate.getTime())) {
          throw new Error(`Invalid date: ${selectedDate}. Could not parse date.`);
        }
        
        if (tempDate.getFullYear() < 2020) {
          throw new Error(`Invalid date selected. Year ${tempDate.getFullYear()} is in the past. Please choose a valid future date.`);
        }

        const year = tempDate.getFullYear();
        const month = tempDate.getMonth(); // 0-indexed
        const day = tempDate.getDate();
        
        const timeStr = typeof selectedTime === 'string' ? selectedTime : '00:00';
        const [hours, minutes] = timeStr.split(':').map(Number);

        const finalBookingDate = new Date(year, month, day, hours, minutes, 0, 0);
        const scheduledTime = finalBookingDate.toISOString();
        
        console.log("DEBUG: Final scheduledTime to save =", scheduledTime);

        const roomId = Math.random().toString(36).substring(2, 10).toUpperCase();
        const finalMeetingLink = `https://accesslingua.com/room/${roomId}`;

        console.log("Attempting to save booking to database...", { scheduledTime, activeDuration });
        
        const { data: newBooking, error: bookingError } = await supabase.from('bookings').insert([{
          user_id: user.id,
          interpreter_id: null,
          language: selectedLanguage,
          booking_type: 'Video Call',
          duration_minutes: activeDuration,
          scheduled_time: scheduledTime,
          status: 'scheduled',
          total_cost: totalCost,
          meeting_platform: 'secure-room',
          meeting_link: finalMeetingLink,
          briefing_notes: briefingContext,
          created_at: new Date().toISOString()
        }]).select();

        if (bookingError) throw bookingError;
        
        console.log("✅ CLEAN BOOKING SAVED:", newBooking);
        setShowSuccessModal(true); // Show the app's success modal

      } catch (err) {
        console.error("❌ FATAL ERROR in handlePaymentSuccess:", err);
        
        const errorMsg = err.message || "Unknown database error";
        alert(`Payment was successful, but there was an issue saving the booking details.\n\nDatabase Error: ${errorMsg}\n\nReference: ${reference?.reference || 'N/A'}\n\nRedirecting to dashboard...`);
        
        navigate('/client-dashboard');
      }
    } else {
      console.error("User or booking details missing");
      alert("Error: You must be logged in to complete this booking.");
      navigate('/client-dashboard');
    }
  };

  const proceedToSession = () => {
    setShowSuccessModal(false);
    setTimeLeft(activeDuration * 60);
    setIsSessionActive(true);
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

  // --- LIVE SESSION SCREEN ---
  if (isSessionActive) {
    return (
      <div className="min-h-screen bg-gray-900 flex flex-col pt-36">
        <Navbar />
        <main className="flex-grow flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl p-10 max-w-2xl w-full text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-6 relative">
              <span className="w-4 h-4 bg-green-500 rounded-full animate-ping absolute"></span>
              <span className="w-4 h-4 bg-green-500 rounded-full relative"></span>
            </div>
            <h1 className="text-3xl font-bold text-brand-navy mb-2">Session in Progress</h1>
            <p className="text-gray-500 mb-8">Your interpreter has joined the call.</p>
            
            <div className="bg-brand-navy text-white rounded-2xl p-8 mb-8">
              <p className="text-blue-200 text-sm uppercase tracking-wider mb-2">Time Remaining</p>
              <div className="text-6xl font-black text-brand-cyan tracking-widest">
                {formatTime(timeLeft)}
              </div>
              <p className="mt-4 text-blue-100">
                Scheduled for {selectedTime} on {formatDisplayDate(selectedDate)} ({activeDuration} mins)
              </p>
            </div>

            <div className="flex justify-center space-x-4">
              <button className="bg-brand-royal hover:bg-brand-navy text-white px-8 py-3 rounded-full font-bold transition shadow-lg">
                Join Video Call
              </button>
              <button 
                onClick={() => setIsSessionActive(false)}
                className="bg-red-500 hover:bg-red-600 text-white px-8 py-3 rounded-full font-bold transition shadow-lg"
              >
                End Session
              </button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // --- BOOKING FORM SCREEN ---
  return (
    <div className="min-h-screen bg-white flex flex-col pt-36">
      <Navbar />
      
      <PaymentModal 
        isOpen={isPaymentOpen} 
        onClose={() => setIsPaymentOpen(false)} 
        amount={totalCost.toFixed(2)} 
        purpose={`Interpretation Quote (${selectedLanguage})`} 
        onSuccess={handlePaymentSuccess}
        userEmail={user?.email}
      />

      {/* SUCCESS MODAL - REDUCED SIZE */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 relative max-h-[90vh] overflow-y-auto">
            <button 
              onClick={() => {
                setShowSuccessModal(false);
                navigate('/client-dashboard');
              }}
              className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100 transition"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            
            <h2 className="text-2xl font-bold text-brand-navy text-center mb-2">Booking Confirmed!</h2>
            <p className="text-gray-500 text-center mb-6 text-sm">Your interpreter is scheduled and ready.</p>

            <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 mb-4">
              <h4 className="font-bold text-brand-navy text-xs uppercase tracking-wider mb-3 border-b border-gray-200 pb-2">Quote Breakdown</h4>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-gray-600">
                  <span>Language:</span>
                  <span className="font-medium text-gray-800">{selectedLanguage}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Duration:</span>
                  <span className="font-medium text-gray-800">{activeDuration} min</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Rate:</span>
                  <span className="font-medium text-gray-800">${currentRate}/min</span>
                </div>
                <div className="flex justify-between text-brand-navy font-bold text-sm pt-2 border-t border-gray-200">
                  <span>Total:</span>
                  <span>${totalCost.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="space-y-3 mb-4 text-xs">
              <div className="flex items-start space-x-2">
                <svg className="w-4 h-4 text-brand-royal flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                <div>
                  <p className="font-semibold text-gray-800">Confirmation Sent</p>
                  <p className="text-gray-600">Receipt sent to {userEmail}</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-2">
                <svg className="w-4 h-4 text-brand-cyan flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                <div>
                  <p className="font-semibold text-gray-800">Reminders Set</p>
                  <p className="text-gray-600">24h and 1h before session</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 mb-4">
              <button 
                onClick={handleDownloadCalendar}
                className="flex items-center justify-center space-x-1 bg-white border-2 border-brand-royal text-brand-royal hover:bg-brand-royal hover:text-white font-semibold py-2 px-3 rounded-lg transition text-xs"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span>Calendar</span>
              </button>
              <button 
                onClick={handleCopyLink}
                className="flex items-center justify-center space-x-1 bg-white border-2 border-brand-cyan text-brand-cyan hover:bg-brand-cyan hover:text-white font-semibold py-2 px-3 rounded-lg transition text-xs"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                <span>Copy Link</span>
              </button>
            </div>

            <button 
              onClick={() => {
                setShowSuccessModal(false);
                navigate('/client-dashboard');
              }}
              className="w-full bg-brand-navy hover:bg-brand-royal text-white font-bold py-2.5 rounded-lg transition shadow-lg text-sm flex items-center justify-center space-x-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
              <span>Go to Dashboard</span>
            </button>
          </div>
        </div>
      )}

      <main className="flex-grow">
        <section className="bg-gradient-to-br from-brand-navy via-brand-royal to-brand-cyan text-white py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Book an Interpreter</h1>
            <p className="text-xl text-blue-100 max-w-2xl mx-auto">
              Schedule a professional interpreter for your next meeting, event, or call.
            </p>
          </div>
        </section>

        <section className="py-20 bg-gray-50">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
              <div className="grid md:grid-cols-3">
                
                <div className="bg-brand-navy text-white p-10 md:col-span-1">
                  <h3 className="text-2xl font-bold mb-6">Booking Details</h3>
                  <ul className="space-y-6">
                    <li className="flex items-start space-x-3">
                      <svg className="w-6 h-6 text-brand-cyan flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                      <span className="text-blue-100">Certified native speakers</span>
                    </li>
                    <li className="flex items-start space-x-3">
                      <svg className="w-6 h-6 text-brand-cyan flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                      <span className="text-blue-100">Available 24/7 worldwide</span>
                    </li>
                    <li className="flex items-start space-x-3">
                      <svg className="w-6 h-6 text-brand-cyan flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                      <span className="text-blue-100">Secure and confidential</span>
                    </li>
                  </ul>
                </div>

                <div className="p-10 md:col-span-2">
                  <h2 className="text-2xl font-bold text-brand-navy mb-6">Fill in your details</h2>
                  <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-gray-700 font-medium mb-2">Full Name</label>
                        <input type="text" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-royal" placeholder="John Doe" />
                      </div>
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
                    </div>

                    <div>
                      <label className="block text-gray-700 font-medium mb-4">Select Your Date</label>
                      <Calendar selectedDate={selectedDate} onDateSelect={setSelectedDate} />
                    </div>

                    {selectedDate && (
                      <div>
                        <label className="block text-gray-700 font-medium mb-4">
                          Available Times 
                          <span className="text-sm text-gray-500 ml-2">(Booked slots are automatically blocked)</span>
                        </label>
                        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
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
                                  isBooked 
                                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed line-through' 
                                    : isSelected 
                                      ? 'bg-brand-royal text-white shadow-md' 
                                      : 'bg-white border border-gray-300 text-gray-700 hover:border-brand-royal hover:text-brand-royal'
                                }`}
                              >
                                {time}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div>
                      <label className="block text-gray-700 font-medium mb-4">Session Duration</label>
                      <div className="grid grid-cols-3 gap-4 mb-4">
                        {[
                          { val: 5, label: '5 Mins' },
                          { val: 30, label: '30 Mins' }
                        ].map((option) => (
                          <button
                            key={option.val}
                            type="button"
                            onClick={() => {
                              setIsCustomDuration(false);
                              setDuration(option.val);
                            }}
                            className={`py-3 rounded-lg font-bold transition border-2 ${
                              !isCustomDuration && duration === option.val 
                                ? 'bg-brand-navy text-white border-brand-navy' 
                                : 'bg-white text-gray-700 border-gray-300 hover:border-brand-royal'
                            }`}
                          >
                            {option.label}
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => {
                            setIsCustomDuration(true);
                            setCustomDuration('');
                          }}
                          className={`py-3 rounded-lg font-bold transition border-2 ${
                            isCustomDuration 
                              ? 'bg-brand-navy text-white border-brand-navy' 
                              : 'bg-white text-gray-700 border-gray-300 hover:border-brand-royal'
                          }`}
                        >
                          Other
                        </button>
                      </div>
                      
                      {isCustomDuration && (
                        <div className="mt-2 animate-fadeIn">
                          <label className="block text-sm text-gray-600 mb-1">Enter duration in minutes</label>
                          <input 
                            type="number" 
                            min="1"
                            value={customDuration}
                            onChange={(e) => setCustomDuration(e.target.value)}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-royal"
                            placeholder="e.g., 45"
                          />
                        </div>
                      )}
                    </div>

                    <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center justify-between">
                      <div>
                        <h4 className="font-bold text-red-700">Urgent / Emergency Booking</h4>
                        <p className="text-sm text-red-600">Need an interpreter in less than 1 hour? (+ $20.00 fee)</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" checked={isEmergency} onChange={() => setIsEmergency(!isEmergency)} className="sr-only peer" />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-red-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-500"></div>
                      </label>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-gray-700 font-medium mb-2">Language Needed</label>
                        <select 
                          value={selectedLanguage}
                          onChange={(e) => setSelectedLanguage(e.target.value)}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-royal bg-white"
                        >
                          <option>Mandarin Chinese</option>
                          <option>Igbo</option>
                          <option>English</option>
                          <option>Pidgin English</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-gray-700 font-medium mb-2">Interpretation Type</label>
                        <select className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-royal bg-white">
                          <option>Video Call</option>
                          <option>Phone Call</option>
                          <option>In-Person</option>
                        </select>
                      </div>
                    </div>

                    <div className="bg-gradient-to-br from-brand-navy to-brand-royal rounded-xl p-6 text-white shadow-lg transition-all duration-500">
                      <div className="flex items-center space-x-4">
                        <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center text-2xl font-bold border-2 border-white/30 backdrop-blur-sm">
                          {interpreterProfiles[selectedLanguage].name.charAt(0)}
                        </div>
                        <div className="flex-grow">
                          <h4 className="font-bold text-lg flex items-center">
                            Meet Your Matched Interpreter
                            <span className="ml-2 w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                          </h4>
                          <p className="text-blue-200 text-sm font-medium">{interpreterProfiles[selectedLanguage].name}</p>
                          <div className="flex items-center space-x-3 mt-1 text-sm">
                            <span className="flex items-center text-yellow-400 font-bold">
                              <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
                              {interpreterProfiles[selectedLanguage].rating}
                            </span>
                            <span className="text-blue-300">•</span>
                            <span className="text-blue-100">{interpreterProfiles[selectedLanguage].sessions}+ Sessions</span>
                          </div>
                        </div>
                        <div className="text-right hidden sm:block">
                          <span className="inline-block bg-white/20 px-3 py-1.5 rounded-lg text-xs font-semibold backdrop-blur-sm border border-white/10">
                            {interpreterProfiles[selectedLanguage].specialty}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-brand-navy/5 border border-brand-royal/20 rounded-xl p-5">
                      <div className="flex items-start space-x-3 mb-3">
                        <svg className="w-6 h-6 text-brand-royal flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                        </svg>
                        <div>
                          <h4 className="font-bold text-brand-navy">Pre-Call Smart Briefing (Optional but Recommended)</h4>
                          <p className="text-sm text-gray-600">Help your interpreter prepare by providing key terms, participant names, or meeting context.</p>
                        </div>
                      </div>
                      <textarea
                        value={briefingContext}
                        onChange={(e) => setBriefingContext(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-royal bg-white resize-none transition"
                        rows="3"
                        placeholder="e.g., 'Discussing MRI results for John Doe' or 'Legal terms: Affidavit, Deposition'..."
                      ></textarea>
                    </div>

                    <div className="bg-gray-50 border border-gray-200 rounded-2xl p-6">
                      <h4 className="font-bold text-brand-navy text-sm uppercase tracking-wider mb-4 border-b border-gray-200 pb-2">Your Quote</h4>
                      <div className="space-y-3 text-sm">
                        <div className="flex justify-between text-gray-600">
                          <span>Language Pair:</span>
                          <span className="font-medium text-gray-800">{selectedLanguage} ↔ English</span>
                        </div>
                        <div className="flex justify-between text-gray-600">
                          <span>Duration:</span>
                          <span className="font-medium text-gray-800">{activeDuration} minutes</span>
                        </div>
                        <div className="flex justify-between text-gray-600">
                          <span>Rate:</span>
                          <span className="font-medium text-gray-800">${currentRate.toFixed(2)} / min</span>
                        </div>
                        <div className="flex justify-between text-gray-600">
                          <span>Subtotal:</span>
                          <span className="font-medium text-gray-800">${subtotal.toFixed(2)}</span>
                        </div>
                        {isEmergency && (
                          <div className="flex justify-between text-red-600">
                            <span>Emergency Fee:</span>
                            <span className="font-medium">${emergencyFee.toFixed(2)}</span>
                          </div>
                        )}
                        <div className="flex justify-between text-brand-navy font-bold text-xl pt-3 border-t border-gray-200 mt-3">
                          <span>Total:</span>
                          <span>${totalCost.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>

                    <button 
                      type="button" 
                      onClick={handleConfirmBooking}
                      className="w-full bg-brand-royal hover:bg-brand-navy text-white font-bold py-4 rounded-lg transition shadow-lg text-lg"
                    >
                      Proceed to Secure Checkout
                    </button>
                  </form>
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

export default BookInterpreter;