import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import Navigation from './components/Navigation/Navigation';
import Home from './components/Home/Home';
import FestivalsList from './components/FestivalsList/FestivalsList';
import FestivalDetail from './components/FestivalDetail/FestivalDetail';
import CalendarView from './components/Calendar/CalendarView';
import RemindersView from './components/Reminders/RemindersView';
import FestivalJournal from './components/Community/CommunityView';
import WishesView from './components/Wishes/WishesView';
import Login from './components/Auth/Login';
import Signup from './components/Auth/Signup';
import { festivalData } from './data/festivalData';
import './App.css';

const App = () => {
  const [authMode, setAuthMode] = useState('login'); // 'login' or 'signup'
  const [user, setUser] = useState(null);
  const [selectedCountry, setSelectedCountry] = useState('');
  const [selectedFestival, setSelectedFestival] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [reminders, setReminders] = useState([]);
  const [communityPosts, setCommunityPosts] = useState([]);
  const [favorites, setFavorites] = useState([]);

  const navigate = useNavigate();

  // Load user from localStorage on mount
  useEffect(() => {
    const storedUserEmail = localStorage.getItem('currentUserEmail');
    if (storedUserEmail) {
      const users = JSON.parse(localStorage.getItem('festivalUsers')) || [];
      const foundUser = users.find(u => u.email === storedUserEmail);
      if (foundUser) {
        setUser(foundUser);
        setReminders(foundUser.reminders || []);
      }
    }
  }, []);

  const handleLogin = (loggedInUser) => {
    setUser(loggedInUser);
    setReminders(loggedInUser.reminders || []);
    localStorage.setItem('currentUserEmail', loggedInUser.email);
    navigate('/home');
  };

  const handleSignup = (newUser) => {
    setUser(newUser);
    setReminders([]);
    localStorage.setItem('currentUserEmail', newUser.email);
    navigate('/home');
  };

  const handleLogout = () => {
    // Update reminders before logout
    updateUserReminders(reminders);
    localStorage.removeItem('currentUserEmail');
    setUser(null);
    setReminders([]);
    setAuthMode('login');
    navigate('/auth');
  };

  const updateUserReminders = (newReminders) => {
    if (!user) return;
    const users = JSON.parse(localStorage.getItem('festivalUsers')) || [];
    const updatedUsers = users.map(u => 
      u.email === user.email ? { ...u, reminders: newReminders } : u
    );
    localStorage.setItem('festivalUsers', JSON.stringify(updatedUsers));
    setUser(prev => ({ ...prev, reminders: newReminders }));
  };

  // Override setReminders to update localStorage
  const setRemindersWithStorage = (newReminders) => {
    setReminders(newReminders);
    updateUserReminders(newReminders);
  };

  const appState = {
    selectedCountry,
    setSelectedCountry,
    selectedFestival,
    setSelectedFestival,
    searchTerm,
    setSearchTerm,
    reminders,
    setReminders: setRemindersWithStorage,
    communityPosts,
    setCommunityPosts,
    favorites,
    setFavorites,
    festivalData,
    user
  };

  return (
    <div className="app">
      {user && <Navigation onLogout={handleLogout} />}
      <main className="main-content">
        <Routes>
          <Route 
            path="/auth" 
            element={
              !user ? (
                authMode === 'login' ? (
                  <Login 
                    onLogin={handleLogin} 
                    onSwitchToSignup={() => setAuthMode('signup')} 
                  />
                ) : (
                  <Signup 
                    onSignup={handleSignup} 
                    onSwitchToLogin={() => setAuthMode('login')} 
                  />
                )
              ) : (
                <Navigate to="/home" replace />
              )
            } 
          />
          <Route 
            path="/home" 
            element={user ? <Home {...appState} /> : <Navigate to="/auth" replace />} 
          />
          <Route 
            path="/festivals" 
            element={user ? <FestivalsList {...appState} /> : <Navigate to="/auth" replace />} 
          />
          <Route 
            path="/festival-detail" 
            element={user ? <FestivalDetail {...appState} /> : <Navigate to="/auth" replace />} 
          />
          <Route 
            path="/calendar" 
            element={user ? <CalendarView {...appState} /> : <Navigate to="/auth" replace />} 
          />
          <Route 
            path="/reminders" 
            element={user ? <RemindersView {...appState} /> : <Navigate to="/auth" replace />} 
          />
          <Route 
            path="/community" 
            element={user ? <FestivalJournal {...appState} /> : <Navigate to="/auth" replace />} 
          />
          <Route 
            path="/wishes" 
            element={user ? <WishesView {...appState} /> : <Navigate to="/auth" replace />} 
          />
          <Route 
            path="*" 
            element={<Navigate to={user ? "/home" : "/auth"} replace />} 
          />
        </Routes>
      </main>
    </div>
  );
};

export default App;