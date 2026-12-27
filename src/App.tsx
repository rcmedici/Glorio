/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { auth } from './lib/firebase';

declare const __APP_VERSION__: string;
import { getDocument } from './lib/repository';
import { UserProfile } from './types/glorio';
import { getGlobalSettings, GlobalSettings, getGuideVideos } from './lib/globalSettings';
import { getStoredLocale } from './lib/i18n';
import { AuthScreen } from './components/auth/AuthScreen';
import { TermsModal } from './components/auth/TermsModal';
import { ProfileSetupScreen } from './components/auth/ProfileSetupScreen';
import { TodayScreen } from './components/client/today/TodayScreen';
import { JourneyHubScreen } from './components/client/journey/JourneyHubScreen';
import { Stage2FundamentosScreen } from './components/client/journey/Stage2FundamentosScreen';
import { Stage3Assessment } from './components/client/journey/Stage3Assessment';
import { TimelineBlocksScreen } from './components/client/journey/TimelineBlocksScreen';
import { WorksheetsHub } from './components/client/journey/WorksheetsHub';
import { Stage5FinalScreen } from './components/client/journey/Stage5FinalScreen';
import { BiblicalTrailScreen } from './components/client/journey/BiblicalTrailScreen';
import { GlorioPanelScreen } from './components/client/journey/GlorioPanelScreen';
import { WeeklyDecisionMatrixScreen } from './components/client/journey/WeeklyDecisionMatrixScreen';
import { HubScreen } from './components/client/hub/HubScreen';
import { SessoesScreen } from './components/client/hub/SessoesScreen';
import { MensagensScreen } from './components/client/hub/MensagensScreen';
import { SuporteScreen } from './components/client/hub/SuporteScreen';
import { LojaScreen } from './components/client/hub/LojaScreen';
import { LearnScreen } from './components/client/learn/LearnScreen';
import { AIMentorScreen } from './components/common/AIMentorScreen';
import { StatsScreen } from './components/common/StatsScreen';
import { UsageHistoryScreen } from './components/common/UsageHistoryScreen';
import { MentorDashboard } from './components/mentor/MentorDashboard';
import { SystemSettingsScreen } from './components/mentor/SystemSettingsScreen';
import { EmergencyBreathModal } from './components/client/today/EmergencyBreathModal';
import { InstallPromptBanner } from './components/common/InstallPromptBanner';
import { UpgradeBenefitsModal } from './components/common/UpgradeBenefitsModal';
import { HelpModal } from './components/common/HelpModal';
import { screenReader } from './lib/screenReaderTts';
import { Compass, Bot, LayoutGrid, User as UserIcon, Shield, Lock, Menu, Calendar, LogOut, Wind, X, MessageCircle, LifeBuoy, UserCheck, HelpCircle, BookOpen } from 'lucide-react';

export default function App() {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [activeTab, setActiveTab] = useState<'hoje' | 'jornada' | 'ia' | 'hub' | 'perfil' | 'mentor' | 'settings' | 'aprenda' | 'suporte'>('hoje');
  const [journeyView, setJourneyView] = useState<'hub' | 'stage2' | 'stage3' | 'timeline' | 'worksheets' | 'stage5' | 'biblical' | 'gloriopanel' | 'weekly'>('hub');
  const [hubView, setHubView] = useState<'hub' | 'sessions' | 'mensagens' | 'loja'>('hub');
  const [menuOpen, setMenuOpen] = useState(false);
  const [showCriseModal, setShowCriseModal] = useState(false);
  const [aiInitialContext, setAiInitialContext] = useState<string>('');
  const [globalSettings, setGlobalSettings] = useState<GlobalSettings | null>(null);
  const [upgradeModal, setUpgradeModal] = useState<{ type: 'app_migration' | 'mentorship_1_1'; url: string } | null>(null);
  const [guideVideos, setGuideVideos] = useState<any[]>([]);
  const [activeHelpVideo, setActiveHelpVideo] = useState<any | null>(null);

  const urlParams = new URLSearchParams(window.location.search);
  const inviteToken = urlParams.get('invite');
  const modeParam = urlParams.get('mode'); // 'signup' or 'signin'
  const initialAuthMode = modeParam === 'signup' ? 'signup' : 'signin';

  const currentLocale = userProfile?.preferred_locale || getStoredLocale();

  useEffect(() => {
    document.documentElement.lang = currentLocale;
  }, [currentLocale]);

  useEffect(() => {
    if (!firebaseUser) return;
    getGlobalSettings(currentLocale).then(settings => {
      setGlobalSettings(settings);
      if (settings?.platform_name || settings?.platformName) {
        document.title = settings.platform_name || settings.platformName || 'GLORIO';
      }
    });
    getGuideVideos(currentLocale).then(videos => setGuideVideos(videos || []));
  }, [firebaseUser?.uid, currentLocale]);

  const getCurrentScreenName = () => {
    if (activeTab === 'hoje') return 'Hoje';
    if (activeTab === 'ia') return 'Mentor IA';
    if (activeTab === 'hub') {
      if (hubView === 'mensagens') return 'Mensagens';
      return 'Grupo';
    }
    if (activeTab === 'perfil') return 'Perfil';
    if (activeTab === 'aprenda') return 'Aprenda';
    if (activeTab === 'suporte') return 'Suporte';
    if (activeTab === 'mentor') return 'Painel';
    if (activeTab === 'settings') return 'Configurações';
    if (activeTab === 'jornada') {
      if (journeyView === 'biblical') return 'Trilha Bíblica';
      if (journeyView === 'stage2') return 'Fundamentos';
      if (journeyView === 'stage3') return 'Anamnese';
      if (journeyView === 'timeline') return 'Linha do Tempo';
      if (journeyView === 'worksheets') return 'Pranchetas';
      if (journeyView === 'stage5') return 'Finalização';
      return 'Jornada';
    }
    return 'Hoje';
  };

  const currentScreenName = getCurrentScreenName();
  const matchedVideo = guideVideos.find(v => 
    v.screen && v.screen.toLowerCase().includes(currentScreenName.toLowerCase())
  ) || guideVideos.find(v => v.url && v.url.trim().length > 0) || null;

  const hasVideoUrl = matchedVideo && matchedVideo.url && matchedVideo.url.trim().length > 0;

  const handleOpenHelp = () => {
    if (!hasVideoUrl) return;
    if (matchedVideo.mode === 'new_window') {
      window.open(matchedVideo.url, '_blank');
    } else {
      setActiveHelpVideo(matchedVideo);
    }
  };

  useEffect(() => {
    screenReader.stopScreenReader();
  }, [activeTab, journeyView, hubView, showCriseModal, menuOpen]);

  useEffect(() => {
    const isLight = userProfile?.notification_settings?.theme_preference === 'light';
    const logoImg = document.getElementById('top-bar-logo') as HTMLImageElement;
    const favicon = document.querySelector("link[rel*='icon']") as HTMLLinkElement;
    if (isLight) {
      document.documentElement.classList.add('light-theme');
      if (favicon) favicon.href = '/claro-favicon-32x32.png';
      if (logoImg) {
        logoImg.src = '/claro-icon-192x192.png';
        logoImg.classList.add('grayscale');
      }
    } else {
      document.documentElement.classList.remove('light-theme');
      if (favicon) favicon.href = '/escuro-favicon-32x32.png';
      if (logoImg) {
        logoImg.src = '/escuro-icon-192x192.png';
        logoImg.classList.remove('grayscale');
      }
    }
  }, [userProfile?.notification_settings?.theme_preference]);

  useEffect(() => {
    if (!userProfile?.notification_settings) return;

    const isLightMode = userProfile?.notification_settings?.theme_preference === 'light';
    const notifIcon = isLightMode ? '/claro-icon-192x192.png' : '/escuro-icon-192x192.png';
    const notifBadge = isLightMode ? '/claro-favicon-32x32.png' : '/escuro-favicon-32x32.png';

    const sendGlorioNotification = async (title: string, body: string) => {
      if (!('Notification' in window) || Notification.permission !== 'granted') return;
      try {
        if ('serviceWorker' in navigator) {
          const reg = await navigator.serviceWorker.ready;
          if (reg && reg.showNotification) {
            await reg.showNotification(title, { body, icon: notifIcon, badge: notifBadge });
            return;
          }
        }
        new Notification(title, { body, icon: notifIcon });
      } catch (e) {
        new Notification(title, { body, icon: notifIcon });
      }
    };

    const interval = setInterval(() => {
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const currentHm = `${hours}:${minutes}`;

      const { morning_alert, nsdr_alert, night_alert } = userProfile.notification_settings;
      const lastTriggeredKey = `glorio_notif_${currentHm}`;
      if (sessionStorage.getItem(lastTriggeredKey)) return;

      if (currentHm === morning_alert) {
        sendGlorioNotification('GLORIO · Alerta da Manhã (H+)', 'Hora da rotina de autogoverno, luz solar e hidratação.');
        sessionStorage.setItem(lastTriggeredKey, 'true');
      } else if (currentHm === nsdr_alert) {
        sendGlorioNotification('GLORIO · Pausa NSDR / Autogoverno', 'Momento de pausa de 10 min e reconfiguração neural.');
        sessionStorage.setItem(lastTriggeredKey, 'true');
      } else if (currentHm === night_alert) {
        sendGlorioNotification('GLORIO · Rotina da Noite (H-)', 'Corte de telas, preparação para o descanso e oração.');
        sessionStorage.setItem(lastTriggeredKey, 'true');
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [userProfile]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fUser) => {
      setFirebaseUser(fUser);
      if (fUser) {
        setLoadingProfile(true);
        const res = await getDocument<UserProfile>('users', fUser.uid);
        if (res.data) {
          if (!res.data.roles || res.data.roles.length === 0) {
            res.data.roles = ['client'];
          }
          setUserProfile(res.data);
          if (!res.data.profile_completed) {
            setActiveTab('perfil');
          } else if (res.data.process_type === 'grupo') {
            setActiveTab('hub');
            setHubView('hub');
          } else {
            setActiveTab('hoje');
          }
        }
        setLoadingProfile(false);
      } else {
        setUserProfile(null);
      }
      setLoadingAuth(false);
    });

    return () => unsubscribe();
  }, []);

  const roles = userProfile?.roles || [];
  const isAdmin = roles.includes('admin');
  const isMentor = roles.includes('mentor' as any) || isAdmin;
  const hasLifetimeAccess = isAdmin || roles.includes('mentor' as any);

  useEffect(() => {
    if (activeTab === 'mentor' && !isMentor) setActiveTab('hoje');
    if (activeTab === 'settings' && !isAdmin) setActiveTab('hoje');
  }, [activeTab, isMentor, isAdmin]);

  if (loadingAuth || loadingProfile) {
    const isLight = document.documentElement.classList.contains('light-theme');
    return (
      <div className="min-h-screen bg-[#0D0E12] light:bg-[#FAF9F6] text-[#F8FAFC] light:text-[#0B132B] flex flex-col items-center justify-center">
        <img
          src={isLight ? '/claro-icon-192x192.png' : '/escuro-icon-192x192.png'}
          alt="GLORIO"
          className={`w-16 h-16 object-contain mb-4 ${isLight ? 'grayscale' : ''}`}
        />
        <div className="w-12 h-12 border-4 border-[#CDAE83] border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-sm font-['Montserrat'] tracking-wider text-[#CDAE83]">Carregando...</p>
      </div>
    );
  }

  if (!firebaseUser || !userProfile) {
    return <AuthScreen initialMode={initialAuthMode} inviteToken={inviteToken} />;
  }

  const isLightMode = userProfile.notification_settings?.theme_preference === 'light';

  return (
    <div className="min-h-screen bg-[#0D0E12] light:bg-[#FAF9F6] text-[#F8FAFC] light:text-[#0B132B] pb-24 selection:bg-[#CDAE83] selection:text-[#0D0E12]">
      
      {/* Top Header Bar */}
      <header className={`sticky top-0 z-40 ${isLightMode ? 'bg-white border-b border-slate-300 text-slate-900' : 'bg-[#14161C] border-b border-[#232731] text-slate-100'} px-4 py-3 flex items-center justify-between`}>
        <div className="flex items-center gap-3">
          <img
            id="top-bar-logo"
            src={isLightMode ? '/claro-icon-192x192.png' : '/escuro-icon-192x192.png'}
            alt="GLORIO"
            className={`w-8 h-8 object-contain ${isLightMode ? 'grayscale' : ''}`}
          />
          <div className="flex flex-col">
            <span className="font-['Montserrat'] font-bold text-xs tracking-widest text-[#CDAE83]">
              {globalSettings?.platform_name || globalSettings?.platformName || 'GLORIO'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">


          {hasVideoUrl && (
            <button
              type="button"
              onClick={handleOpenHelp}
              className="p-2 bg-[#1C1F26] light:bg-slate-200 border border-[#232731] light:border-slate-300 rounded-xl text-[#CDAE83] hover:opacity-80 transition-all cursor-pointer flex items-center gap-1.5 text-xs font-bold"
              title={matchedVideo?.title || 'Ajuda da Tela'}
            >
              <HelpCircle className="w-4 h-4" />
              <span className="hidden sm:inline">Ajuda</span>
            </button>
          )}

          {/* Mensagens Shortcut Button */}
          <button
            type="button"
            onClick={() => {
              setActiveTab('hub');
              setHubView('mensagens');
            }}
            className="px-3 py-1.5 bg-[#1C1F26] light:bg-slate-200 border border-[#232731] light:border-slate-300 rounded-xl text-[#CDAE83] text-xs font-bold hover:opacity-85 transition-all cursor-pointer flex items-center gap-1.5"
            title="Mensagens"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Mensagens</span>
          </button>

          {/* Hamburger Menu Toggle */}
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className="p-2 bg-[#1C1F26] light:bg-slate-200 border border-[#232731] light:border-slate-300 rounded-xl text-[#F8FAFC] light:text-[#0B132B] hover:opacity-80 transition-all cursor-pointer"
          >
            <Menu className="w-5 h-5 text-[#CDAE83]" />
          </button>
        </div>
      </header>

      {/* Slide-over / Dropdown Menu */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-end">
          <div className="w-72 bg-[#14161C] light:bg-white border-l border-[#232731] light:border-slate-300 h-full p-6 flex flex-col justify-between shadow-2xl animate-in slide-in-from-right duration-200">
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-[#232731] light:border-slate-200 pb-4">
                <span className="font-['Montserrat'] font-bold text-sm text-[#CDAE83]">Menu Principal</span>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  className="p-1.5 bg-[#1C1F26] light:bg-slate-100 rounded-xl text-[#94A3B8]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4 text-xs font-semibold">
                {/* Grupo 1: Perfil */}
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => { setActiveTab('perfil'); setMenuOpen(false); }}
                    className="w-full text-left px-4 py-3 rounded-xl bg-[#1C1F26] light:bg-slate-50 border border-[#232731] light:border-slate-200 hover:border-[#CDAE83] transition-all cursor-pointer flex items-center gap-3 text-[#F8FAFC] light:text-[#0B132B]"
                  >
                    <UserIcon className="w-4 h-4 text-[#CDAE83]" />
                    <span>Perfil</span>
                  </button>
                </div>

                {/* Grupo 2: Painel e Config. (se papéis permitirem) */}
                {(isMentor || isAdmin) && (
                  <div className="border-t border-[#232731] light:border-slate-200 pt-3 space-y-2">
                    {isMentor && (
                      <button
                        type="button"
                        onClick={() => { setActiveTab('mentor'); setMenuOpen(false); }}
                        className="w-full text-left px-4 py-3 rounded-xl bg-[#1C1F26] light:bg-slate-50 border border-[#232731] light:border-slate-200 hover:border-[#CDAE83] transition-all cursor-pointer flex items-center gap-3 text-[#F8FAFC] light:text-[#0B132B]"
                      >
                        <Shield className="w-4 h-4 text-[#CDAE83]" />
                        <span>Painel</span>
                      </button>
                    )}
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => { setActiveTab('settings'); setMenuOpen(false); }}
                        className="w-full text-left px-4 py-3 rounded-xl bg-[#1C1F26] light:bg-slate-50 border border-[#232731] light:border-slate-200 hover:border-[#CDAE83] transition-all cursor-pointer flex items-center gap-3 text-[#F8FAFC] light:text-[#0B132B]"
                      >
                        <Lock className="w-4 h-4 text-[#CDAE83]" />
                        <span>Config.</span>
                      </button>
                    )}
                  </div>
                )}

                {/* Grupo 3: Aprenda e Suporte */}
                <div className="border-t border-[#232731] light:border-slate-200 pt-3 space-y-2">
                  <button
                    type="button"
                    onClick={() => { setActiveTab('aprenda'); setMenuOpen(false); }}
                    className="w-full text-left px-4 py-3 rounded-xl bg-[#1C1F26] light:bg-slate-50 border border-[#232731] light:border-slate-200 hover:border-[#CDAE83] transition-all cursor-pointer flex items-center gap-3 text-[#F8FAFC] light:text-[#0B132B]"
                  >
                    <BookOpen className="w-4 h-4 text-[#CDAE83]" />
                    <span>Aprenda</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setActiveTab('suporte'); setHubView('hub'); setMenuOpen(false); }}
                    className="w-full text-left px-4 py-3 rounded-xl bg-[#1C1F26] light:bg-slate-50 border border-[#232731] light:border-slate-200 hover:border-[#CDAE83] transition-all cursor-pointer flex items-center gap-3 text-[#F8FAFC] light:text-[#0B132B]"
                  >
                    <LifeBuoy className="w-4 h-4 text-[#CDAE83]" />
                    <span>Suporte</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-6 border-t border-[#232731] light:border-slate-200">
              <span className="text-[10px] text-[#94A3B8]/60 px-4 py-1 block">Versão {__APP_VERSION__}</span>
              <button
                type="button"
                onClick={() => auth.signOut()}
                className="w-full py-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 font-bold text-xs uppercase hover:bg-red-500/20 transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="max-w-xl mx-auto">
        {activeTab === 'hoje' && (
          <TodayScreen 
            user={userProfile} 
            onOpenJourneyStep={(stepNum) => {
              setActiveTab('jornada');
              if (typeof stepNum === 'string') {
                setJourneyView(stepNum as any);
              } else {
                if (stepNum === 1) setJourneyView('stage2');
                else if (stepNum === 2) setJourneyView('stage3');
                else if (stepNum === 3) setJourneyView('worksheets');
                else if (stepNum === 4) setJourneyView('timeline');
                else if (stepNum === 5) setJourneyView('stage5');
                else setJourneyView('hub');
              }
            }} 
          />
        )}

        {activeTab === 'ia' && (
          <AIMentorScreen 
            user={userProfile} 
            initialContext={aiInitialContext} 
            locale={currentLocale}
          />
        )}

        {activeTab === 'jornada' && (
          <>
            {journeyView === 'hub' && (
              <JourneyHubScreen 
                user={userProfile} 
                onNavigate={(view) => setJourneyView(view)} 
              />
            )}
            {journeyView === 'stage2' && (
              <Stage2FundamentosScreen 
                user={userProfile} 
                onBack={() => setJourneyView('hub')} 
                onCompleted={() => setJourneyView('hub')} 
              />
            )}
            {journeyView === 'stage3' && (
              <Stage3Assessment 
                user={userProfile} 
                onBack={() => setJourneyView('hub')} 
                onCompleted={(updated) => {
                  setUserProfile(updated);
                  setJourneyView('hub');
                }} 
              />
            )}
            {journeyView === 'timeline' && (
              <TimelineBlocksScreen 
                user={userProfile} 
                onBack={() => setJourneyView('hub')} 
              />
            )}
            {journeyView === 'worksheets' && (
              <WorksheetsHub 
                user={userProfile} 
                onBack={() => setJourneyView('hub')} 
              />
            )}
            {journeyView === 'stage5' && (
              <Stage5FinalScreen 
                user={userProfile} 
                onBack={() => setJourneyView('hub')} 
              />
            )}
            {journeyView === 'biblical' && (
              <BiblicalTrailScreen 
                user={userProfile} 
                onBack={() => setJourneyView('hub')} 
              />
            )}
            {journeyView === 'gloriopanel' && (
              <div className="space-y-4">
                <div className="max-w-xl mx-auto px-4 pt-2">
                  <button
                    type="button"
                    onClick={() => setJourneyView('weekly')}
                    className="w-full py-3 bg-[#1C1F26] light:bg-white border border-[#CDAE83] text-[#CDAE83] font-bold text-xs uppercase rounded-2xl hover:bg-[#CDAE83]/10 transition-all cursor-pointer shadow flex items-center justify-center gap-2"
                  >
                    <span>Abrir Matriz de Decisão Semanal & Tarefas →</span>
                  </button>
                </div>
                <GlorioPanelScreen 
                  user={userProfile} 
                  onBack={() => setJourneyView('hub')} 
                  onUserUpdated={(updated) => setUserProfile(updated)}
                />
              </div>
            )}
            {journeyView === 'weekly' && (
              <WeeklyDecisionMatrixScreen 
                user={userProfile} 
                onBack={() => setJourneyView('gloriopanel')} 
              />
            )}
          </>
        )}

        {activeTab === 'hub' && (
          <>
            {hubView === 'hub' && (
              <HubScreen 
                user={userProfile} 
                onOpenSessions={() => setHubView('sessions')}
                onOpenMensagens={() => setHubView('mensagens')}
                onOpenLoja={() => setHubView('loja')}
              />
            )}
            {hubView === 'sessions' && (
              <SessoesScreen user={userProfile} onBack={() => setHubView('hub')} />
            )}
            {hubView === 'mensagens' && (
              <MensagensScreen user={userProfile} onBack={() => { setActiveTab('hoje'); setHubView('hub'); }} />
            )}
            {hubView === 'loja' && (
              <LojaScreen user={userProfile} onBack={() => setHubView('hub')} />
            )}
          </>
        )}
      </main>

      {/* Modals for Jornada, IA, HUB, Perfil, Mentor, Settings */}
      {activeTab !== 'hoje' && (
        <div className="fixed inset-0 z-50 bg-[#0D0E12] light:bg-[#FAF9F6] text-[#F8FAFC] light:text-[#0B132B] flex flex-col overflow-y-auto pb-24">
          <div className="sticky top-0 bg-[#14161C] light:bg-[#F8F9FA] border-b border-[#232731] light:border-slate-300 px-4 py-3 flex items-center justify-between z-50">
            <span className="text-xs font-bold font-['Montserrat'] uppercase tracking-wider text-[#CDAE83]">
              {activeTab === 'jornada' && 'Jornada de Alinhamento'}
              {activeTab === 'ia' && 'Mentor IA'}
              {activeTab === 'hub' && 'Grupo'}
              {activeTab === 'perfil' && 'Perfil do Aluno'}
              {activeTab === 'aprenda' && 'Aprenda & Central de Conteúdo'}
              {activeTab === 'suporte' && 'Suporte'}
              {activeTab === 'mentor' && 'Painel do Restaurador'}
              {activeTab === 'settings' && 'Configurações Globais'}
            </span>
            <button
              type="button"
              onClick={() => { setActiveTab('hoje'); setHubView('hub'); }}
              className="p-2 bg-[#1C1F26] light:bg-slate-200 border border-[#232731] light:border-slate-300 rounded-xl text-[#F8FAFC] light:text-[#0B132B] hover:opacity-80 transition-all cursor-pointer flex items-center gap-1.5 text-xs font-bold"
            >
              <span>Fechar</span>
              <X className="w-4 h-4 text-[#CDAE83]" />
            </button>
          </div>
          <div className="flex-1">
            {activeTab === 'mentor' && <MentorDashboard user={userProfile} />}
            {activeTab === 'settings' && <SystemSettingsScreen user={userProfile} />}
            {activeTab === 'aprenda' && <LearnScreen user={userProfile} onBack={() => setActiveTab('hoje')} />}
            {activeTab === 'suporte' && <SuporteScreen user={userProfile} onBack={() => { setActiveTab('hoje'); setHubView('hub'); }} />}
            {activeTab === 'perfil' && (
              <ProfileSetupScreen 
                user={userProfile} 
                onUpdate={(updated) => {
                  setUserProfile(updated);
                  setActiveTab('hoje');
                }} 
              />
            )}
            {activeTab === 'jornada' && journeyView === 'hub' && (
              <JourneyHubScreen 
                user={userProfile} 
                onNavigate={(view) => setJourneyView(view)} 
              />
            )}
            {activeTab === 'jornada' && journeyView === 'stage2' && (
              <Stage2FundamentosScreen 
                user={userProfile} 
                onBack={() => setJourneyView('hub')} 
                onCompleted={() => setJourneyView('hub')} 
              />
            )}
            {activeTab === 'jornada' && journeyView === 'stage3' && (
              <Stage3Assessment 
                user={userProfile} 
                onBack={() => setJourneyView('hub')} 
                onCompleted={(updated) => {
                  setUserProfile(updated);
                  setJourneyView('hub');
                }} 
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
                onOpenMensagens={() => setHubView('mensagens')}
                onOpenLoja={() => setHubView('loja')}
              />
            )}
            {activeTab === 'hub' && hubView === 'sessions' && (
              <SessoesScreen user={userProfile} onBack={() => setHubView('hub')} />
            )}
            {activeTab === 'hub' && hubView === 'mensagens' && (
              <MensagensScreen user={userProfile} onBack={() => { setActiveTab('hoje'); setHubView('hub'); }} />
            )}
            {activeTab === 'hub' && hubView === 'loja' && (
              <LojaScreen user={userProfile} onBack={() => setHubView('hub')} />
            )}
          </div>
        </div>
      )}

      {/* Crise Modal */}
      {showCriseModal && (
        <EmergencyBreathModal onClose={() => setShowCriseModal(false)} />
      )}

      {/* Upgrade Benefits Modal */}
      {upgradeModal && (
        <UpgradeBenefitsModal 
          type={upgradeModal.type} 
          targetUrl={upgradeModal.url} 
          onClose={() => setUpgradeModal(null)} 
        />
      )}

      {/* Help Modal */}
      {activeHelpVideo && (
        <HelpModal video={activeHelpVideo} onClose={() => setActiveHelpVideo(null)} />
      )}

      {/* Bottom Navigation Bar (Footer) */}
      <nav className={`fixed bottom-0 inset-x-0 z-40 ${isLightMode ? 'bg-white border-t border-slate-300 text-slate-900' : 'bg-[#0D0E12] border-t border-[#232731] text-slate-100'} py-2 px-4 grid grid-cols-4 items-center justify-items-center max-w-xl mx-auto`}>
        {[
          { id: 'hub', label: 'Grupo', icon: LayoutGrid, view: 'hub' },
          { id: 'sessions', label: '1:1', icon: UserCheck, view: 'sessions' },
          { id: 'apoio', label: 'Apoio', icon: Wind },
          { id: 'jornada', label: 'Jornada', icon: Compass },
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === 'hub' ? hubView === (tab.view || 'hub') : activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                const processType = userProfile?.process_type || 'app';
                if (tab.id === 'apoio') {
                  setShowCriseModal(true);
                  return;
                }
                if (!hasLifetimeAccess) {
                  if (processType === 'grupo') {
                    if (tab.id === 'sessions' || tab.id === 'jornada') {
                      setUpgradeModal({
                        type: 'app_migration',
                        url: globalSettings?.app_subscription_url || 'https://pay.glorio.pro/app'
                      });
                      return;
                    }
                  } else if (processType === 'app') {
                    if (tab.id === 'sessions') {
                      setUpgradeModal({
                        type: 'mentorship_1_1',
                        url: globalSettings?.mentorship_1_1_url || 'https://pay.glorio.pro/mentoria'
                      });
                      return;
                    }
                  }
                }
                setActiveTab(tab.id as any);
                if (tab.id === 'jornada') setJourneyView('hub');
                if (tab.id === 'hub') setHubView('hub');
              }}
              className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-all cursor-pointer ${
                isActive ? 'text-[#CDAE83]' : isLightMode ? 'text-slate-700 hover:text-slate-900' : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-['Montserrat'] font-semibold uppercase">{tab.label}</span>
            </button>
          );
        })}
      </nav>
      <InstallPromptBanner />
    </div>
  );
}
