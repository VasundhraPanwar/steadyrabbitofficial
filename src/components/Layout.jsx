import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import ProfileModal from './ProfileModal';
import CandidateOnboardingModal from './CandidateOnboardingModal';
import { useAuth } from '../context/AuthContext';

function Layout() {
  const { user } = useAuth();
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [bgvModalOpen, setBgvModalOpen] = useState(false);

  const isOnboardingPending = Boolean(user && user.onboarding_pending === true);
  const isBgvPending = Boolean(user && user.send_bgv && user.bgv_status !== 'Submitted');
  const isFirstTime = Boolean(user && user.profile_completed === false && !isOnboardingPending && !isBgvPending);

  useEffect(() => {
    if (isFirstTime) {
      setProfileModalOpen(true);
    }
  }, [isFirstTime]);

  useEffect(() => {
    const openBgvHandler = () => setBgvModalOpen(true);
    window.addEventListener('open-bgv-modal', openBgvHandler);
    return () => window.removeEventListener('open-bgv-modal', openBgvHandler);
  }, []);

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

      <CandidateOnboardingModal
        isOpen={isOnboardingPending || isBgvPending || bgvModalOpen}
        initialStep={!isOnboardingPending && (isBgvPending || bgvModalOpen) ? 3 : 1}
        onClose={() => setBgvModalOpen(false)}
      />
    </div>
  );
}

export default Layout;
