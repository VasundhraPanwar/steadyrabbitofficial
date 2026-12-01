import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import ProfileModal from './ProfileModal';
import { useAuth } from '../context/AuthContext';

function Layout() {
  const { user } = useAuth();
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  const isFirstTime = Boolean(user && user.profile_completed === false);

  useEffect(() => {
    if (isFirstTime) {
      setProfileModalOpen(true);
    }
  }, [isFirstTime]);

  return (
    <div className="app-layout">
      <Sidebar onOpenProfile={() => setProfileModalOpen(true)} />
      <div className="main-content">
        <Header />
        <div className="page-content">
          <Outlet />
        </div>
      </div>

      <ProfileModal
        isOpen={profileModalOpen}
        isFirstTime={isFirstTime}
        onClose={() => setProfileModalOpen(false)}
      />
    </div>
  );
}

export default Layout;
