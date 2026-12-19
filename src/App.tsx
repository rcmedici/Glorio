/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { auth } from './lib/firebase';
import { getDocument } from './lib/repository';
import { UserProfile } from './types/glorio';
import { AuthScreen } from './components/auth/AuthScreen';
import { TermsModal } from './components/auth/TermsModal';
import { ProfileSetupScreen } from './components/auth/ProfileSetupScreen';
import { TodayScreen } from './components/client/today/TodayScreen';
import { JourneyHubScreen } from './components/client/journey/JourneyHubScreen';
import { Stage3Assessment } from './components/client/journey/Stage3Assessment';
import { TimelineBlocksScreen } from './components/client/journey/TimelineBlocksScreen';
import { WorksheetsHub } from './components/client/journey/WorksheetsHub';
import { Stage5FinalScreen } from './components/client/journey/Stage5FinalScreen';
import { BiblicalTrailScreen } from './components/client/journey/BiblicalTrailScreen';
import { HubScreen } from './components/client/hub/HubScreen';
import { IndividualSessionsScreen } from './components/client/hub/IndividualSessionsScreen';
import { AIMentorScreen } from './components/common/AIMentorScreen';
import { StatsScreen } from './components/common/StatsScreen';
import { UsageHistoryScreen } from './components/common/UsageHistoryScreen';
import { MentorDashboard } from './components/mentor/MentorDashboard';
import { SystemSettingsScreen } from './components/mentor/SystemSettingsScreen';
import { Sun, Compass, Bot, LayoutGrid, User as UserIcon, Shield } from 'lucide-react';

export default function App() {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [activeTab, setActiveTab] = useState<'hoje' | 'jornada' | 'ia' | 'hub' | 'perfil' | 'mentor' | 'settings'>('mentor');
  const [journeyView, setJourneyView] = useState<'hub' | 'stage3' | 'timeline' | 'worksheets' | 'stage5' | 'biblical'>('hub');
  const [hubView, setHubView] = useState<'hub' | 'sessions'>('hub');

  const urlParams = new URLSearchParams(window.location.search);
  const inviteToken = urlParams.get('invite');
  const modeParam = urlParams.get('mode'); // 'signup' or 'signin'
  const initialAuthMode = modeParam === 'signup' ? 'signup' : 'signin';

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fUser) => {
      setFirebaseUser(fUser);
      if (fUser) {
        setLoadingProfile(true);
        const res = await getDocument<UserProfile>('users', fUser.uid);
        if (res.data) {
          if (!res.data.roles || res.data.roles.length === 0) {
            res.data.roles = ['client', 'mentor', 'admin'];
          }
          setUserProfile(res.data);
        }
        setLoadingProfile(false);
      } else {
        setUserProfile(null);
      }
      setLoadingAuth(false);
    });

    return () => unsubscribe();
  }, []);

  if (loadingAuth || loadingProfile) {
    return (
      <div className="min-h-screen bg-[#0D0E12] text-[#F8FAFC] flex flex-col items-center justify-center">
        <div className="w-12 h-12 border-4 border-[#C59B27] border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-sm font-['Montserrat'] tracking-wider text-[#CDAE83]">CARREGANDO GLORIO v4.0...</p>
      </div>
    );
  }

  if (!firebaseUser) {
    return <AuthScreen initialMode={initialAuthMode} inviteToken={inviteToken} />;
  }

  if (!userProfile || !userProfile.termsAccepted) {
    const fallbackProfile: UserProfile = userProfile || {
      id: firebaseUser.uid,
      email: firebaseUser.email || '',
      full_name: firebaseUser.displayName || 'Rodrigo Médici',
      nickname: 'Rodrigo',
      whatsapp: '',
      birth_date: '14/05/1984',
      marital_status: 'Casado',
      has_children: true,
      children_details: '2 filhos (12 e 14 anos)',
      profession: '',
      avatar_url: firebaseUser.photoURL || '',
      roles: ['client', 'mentor', 'admin'],
      mentor_id: '',
      group_ids: [],
      process_type: 'annual_app',
      active: true,
      profile_completed: false,
      stage5_unlocked_manual: false,
      termsAccepted: false,
      termsVersion: '',
      termsAcceptedAt: '',
      weightProfile: { startWeight: 84.5, currentWeight: 84.5, targetWeight: 80.0, heightCm: 182 },
      training_schedule: { seg: true, ter: true, qua: true, qui: true, sex: true, sab: false, dom: false },
      notification_settings: { theme_preference: 'dark' },
      profile_audit: '',
      created_at: new Date().toISOString(),
    };

    return (
      <div className="min-h-screen bg-[#0D0E12] text-[#F8FAFC] relative">
        <AuthScreen initialMode={initialAuthMode} />
        <TermsModal 
          user={fallbackProfile} 
          onAccepted={async () => {
            const updated = await getDocument<UserProfile>('users', firebaseUser.uid);
            if (updated.data) {
              setUserProfile(updated.data);
            }
          }} 
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0D0E12] text-[#F8FAFC] flex flex-col pb-20">
      
      {/* Admin Mode Switcher Bar */}
      <div className="bg-[#14161C] border-b border-[#232731] px-4 py-2 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-[#C59B27]" />
          <span className="font-bold font-['Montserrat'] text-[#CDAE83]">Modo Restaurador / Admin</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('mentor')}
            className={`px-3 py-1 rounded-xl font-semibold transition-all cursor-pointer ${
              activeTab === 'mentor' ? 'bg-[#C59B27] text-[#0D0E12]' : 'bg-[#1C1F26] text-[#94A3B8]'
            }`}
          >
            Painel
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            className={`px-3 py-1 rounded-xl font-semibold transition-all cursor-pointer ${
              activeTab === 'settings' ? 'bg-[#C59B27] text-[#0D0E12]' : 'bg-[#1C1F26] text-[#94A3B8]'
            }`}
          >
            Config. Globais
          </button>
        </div>
      </div>

      {/* Tab Content */}
      <main className="flex-1">
        {activeTab === 'mentor' && (
          <MentorDashboard user={userProfile} />
        )}
        {activeTab === 'settings' && (
          <SystemSettingsScreen user={userProfile} />
        )}
        {activeTab === 'perfil' && (
          <ProfileSetupScreen 
            user={userProfile} 
            onUpdate={(updated) => setUserProfile(updated)} 
          />
        )}
        {activeTab === 'hoje' && (
          <TodayScreen user={userProfile} />
        )}
        {activeTab === 'jornada' && journeyView === 'hub' && (
          <JourneyHubScreen 
            user={userProfile} 
            onNavigate={(view) => setJourneyView(view)} 
          />
        )}
        {activeTab === 'jornada' && journeyView === 'stage3' && (
          <Stage3Assessment 
            user={userProfile} 
            onBack={() => setJourneyView('hub')} 
            onCompleted={() => setJourneyView('hub')} 
          />
        )}
        {activeTab === 'jornada' && journeyView === 'timeline' && (
          <TimelineBlocksScreen 
            user={userProfile} 
            onBack={() => setJourneyView('hub')} 
          />
        )}
        {activeTab === 'jornada' && journeyView === 'worksheets' && (
          <WorksheetsHub 
            user={userProfile} 
            onBack={() => setJourneyView('hub')} 
          />
        )}
        {activeTab === 'jornada' && journeyView === 'stage5' && (
          <Stage5FinalScreen 
            user={userProfile} 
            onBack={() => setJourneyView('hub')} 
          />
        )}
        {activeTab === 'jornada' && journeyView === 'biblical' && (
          <BiblicalTrailScreen 
            user={userProfile} 
            onBack={() => setJourneyView('hub')} 
          />
        )}
        {activeTab === 'hub' && hubView === 'hub' && (
          <HubScreen 
            user={userProfile} 
            onOpenSessions={() => setHubView('sessions')} 
          />
        )}
        {activeTab === 'hub' && hubView === 'sessions' && (
          <IndividualSessionsScreen 
            user={userProfile} 
            onBack={() => setHubView('hub')} 
          />
        )}
        {activeTab === 'ia' && (
          <AIMentorScreen user={userProfile} />
        )}
      </main>

      {/* Bottom Navigation Bar */}
      <nav className="fixed bottom-0 inset-x-0 z-40 bg-[#14161C] border-t border-[#232731] py-2 px-6 flex items-center justify-around">
        {[
          { id: 'hoje', label: 'Hoje', icon: Sun },
          { id: 'jornada', label: 'Jornada', icon: Compass },
          { id: 'ia', label: 'IA', icon: Bot },
          { id: 'hub', label: 'Hub', icon: LayoutGrid },
          { id: 'perfil', label: 'Perfil', icon: UserIcon },
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id as any);
                if (tab.id === 'jornada') setJourneyView('hub');
                if (tab.id === 'hub') setHubView('hub');
              }}
              className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-all cursor-pointer ${
                isActive ? 'text-[#C59B27]' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-['Montserrat'] font-semibold uppercase">{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
