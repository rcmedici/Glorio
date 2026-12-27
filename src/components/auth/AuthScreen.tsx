/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Mail, Lock, Eye, EyeOff, User, Phone, RefreshCw } from 'lucide-react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPopup, 
  sendPasswordResetEmail,
  sendEmailVerification,
  reload
} from 'firebase/auth';
import { auth, googleProvider } from '../../lib/firebase';
import { saveDocument, getDocument } from '../../lib/repository';
import { UserProfile } from '../../types/glorio';
import { getGlobalSettings } from '../../lib/globalSettings';

interface AuthScreenProps {
  initialMode?: 'signin' | 'signup';
  inviteToken?: string | null;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ initialMode = 'signin', inviteToken }) => {
  const [mode, setMode] = useState<'signin' | 'signup' | 'verify'>(inviteToken ? 'signup' : initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [pendingUser, setPendingUser] = useState<any>(null);
  const [authTermsNotice, setAuthTermsNotice] = useState('Ao prosseguir, você concorda com os termos e diretrizes de conduta definidos na plataforma.');

  useEffect(() => {
    getGlobalSettings().then(settings => {
      if (settings?.authTermsNotice) {
        setAuthTermsNotice(settings.authTermsNotice);
      }
      if (settings?.platformName) {
        document.title = settings.platformName;
      }
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');

    if (!email || !password) {
      setErrorMsg('Preencha e-mail e senha.');
      return;
    }
    if (password.length < 8) {
      setErrorMsg('A senha deve ter no mínimo 8 caracteres.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'signin') {
        const creds = await signInWithEmailAndPassword(auth, email, password);
        if (!creds.user.emailVerified) {
          setPendingUser(creds.user);
          setMode('verify');
          try {
            await sendEmailVerification(creds.user);
          } catch (e) {
            // ignore
          }
        }
      } else {
        const creds = await createUserWithEmailAndPassword(auth, email, password);
        const uid = creds.user.uid;

        await sendEmailVerification(creds.user);
        setPendingUser(creds.user);

        const newUser: UserProfile = {
          id: uid,
          email,
          full_name: fullName || 'Novo Aluno',
          nickname: fullName.split(' ')[0] || 'Aluno',
          whatsapp: whatsapp || '',
          birth_date: '',
          marital_status: '',
          has_children: false,
          children_details: '',
          profession: '',
          avatar_url: '',
          roles: ['client'],
          mentor_id: '',
          group_ids: [],
          process_type: inviteToken ? 'individual' : 'grupo',
          active: true,
          profile_completed: false,
          stage5_unlocked_manual: false,
          termsAccepted: false,
          termsVersion: '',
          termsAcceptedAt: '',
          weightProfile: { startWeight: 0, currentWeight: 0, targetWeight: 0, heightCm: 0 },
          training_schedule: { seg: true, ter: true, qua: true, qui: true, sex: true, sab: false, dom: false },
          notification_settings: { theme_preference: 'dark' },
          profile_audit: '',
          created_at: new Date().toISOString(),
        };

        await saveDocument('users', uid, newUser);
        setMode('verify');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Erro na autenticação.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSSO = async () => {
    setErrorMsg('');
    setLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      
      const existing = await getDocument<UserProfile>('users', user.uid);
      if (!existing.data) {
        const newUser: UserProfile = {
          id: user.uid,
          email: user.email || '',
          full_name: user.displayName || 'Novo Aluno',
          nickname: user.displayName?.split(' ')[0] || 'Aluno',
          whatsapp: user.phoneNumber || '',
          birth_date: '',
          marital_status: '',
          has_children: false,
          children_details: '',
          profession: '',
          avatar_url: user.photoURL || '',
          roles: ['client'],
          mentor_id: '',
          group_ids: [],
          process_type: 'grupo',
          active: true,
          profile_completed: false,
          stage5_unlocked_manual: false,
          termsAccepted: false,
          termsVersion: '',
          termsAcceptedAt: '',
          weightProfile: { startWeight: 0, currentWeight: 0, targetWeight: 0, heightCm: 0 },
          training_schedule: { seg: true, ter: true, qua: true, qui: true, sex: true, sab: false, dom: false },
          notification_settings: { theme_preference: 'dark' },
          profile_audit: '',
          created_at: new Date().toISOString(),
        };
        await saveDocument('users', user.uid, newUser);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Erro no login com Google.');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckVerification = async () => {
    if (!pendingUser && auth.currentUser) {
      setPendingUser(auth.currentUser);
    }
    const targetUser = pendingUser || auth.currentUser;
    if (targetUser) {
      await reload(targetUser);
      if (targetUser.emailVerified) {
        window.location.reload();
      } else {
        setErrorMsg('E-mail ainda não verificado. Verifique sua caixa de entrada.');
      }
    }
  };

  const handleResendEmail = async () => {
    const targetUser = pendingUser || auth.currentUser;
    if (targetUser) {
      try {
        await sendEmailVerification(targetUser);
        setInfoMsg('E-mail de verificação reenviado com sucesso.');
      } catch (e: any) {
        setErrorMsg(e.message || 'Erro ao reenviar e-mail.');
      }
    }
  };

  const handleForgotPassword = async () => {
    if (!email) {
      setErrorMsg('Digite seu e-mail para recuperar a senha.');
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email);
      setInfoMsg('E-mail de redefinição de senha enviado com sucesso.');
    } catch (err: any) {
      setErrorMsg(err.message || 'Erro ao enviar e-mail de recuperação.');
    }
  };

  if (mode === 'verify') {
    return (
      <div className="min-h-screen bg-[#0D0E12] text-[#F8FAFC] flex flex-col items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md mx-auto bg-[#14161C] border border-[#232731] rounded-3xl p-8 shadow-2xl text-center space-y-6">
          <div className="w-16 h-16 bg-[#CDAE83]/10 border border-[#CDAE83]/30 rounded-2xl flex items-center justify-center mx-auto text-[#CDAE83]">
            <Mail className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-2xl font-bold font-['Montserrat'] text-[#F8FAFC] mb-2">
              Confirme seu E-mail <span className="text-[#CDAE83]">*</span>
            </h2>
            <p className="text-xs text-[#94A3B8] leading-relaxed">
              Enviamos um link de validação para <span className="text-[#CDAE83] font-semibold">{email || auth.currentUser?.email}</span>. Clique no link do e-mail para confirmar seu cadastro.
            </p>
          </div>

          {errorMsg && (
            <div className="p-3 bg-red-950/40 border border-red-800 text-red-200 text-xs rounded-xl">
              {errorMsg}
            </div>
          )}

          {infoMsg && (
            <div className="p-3 bg-[#CDAE83]/15 border border-[#CDAE83]/40 text-[#CDAE83] text-xs rounded-xl">
              {infoMsg}
            </div>
          )}

          <div className="space-y-3">
            <button
              type="button"
              onClick={handleCheckVerification}
              className="w-full py-4 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-sm tracking-wider uppercase rounded-2xl hover:bg-[#D8BC94] shadow-lg shadow-[#CDAE83]/20 transition-all cursor-pointer"
            >
              Já Verifiquei Meu E-mail
            </button>

            <button
              type="button"
              onClick={handleResendEmail}
              className="w-full py-3 bg-[#1C1F26] border border-[#232731] text-[#94A3B8] font-['Montserrat'] font-semibold text-xs tracking-wider uppercase rounded-2xl hover:text-[#F8FAFC] transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reenviar E-mail</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isLight = typeof document !== 'undefined' && document.documentElement.classList.contains('light-theme');

  return (
    <div className="min-h-screen bg-[#0D0E12] light:bg-[#FAF9F6] text-[#F8FAFC] light:text-[#0B132B] flex flex-col items-center justify-center p-4 sm:p-6 overflow-y-auto">
      <div className="w-full max-w-md mx-auto py-8">
        
        {/* Shield Emblem & Header */}
        <div className="flex flex-col items-center mb-8">
          <img src={isLight ? '/claro-icon-192x192.png' : '/escuro-icon-192x192.png'} alt="GLORIO" className={`w-16 h-16 object-contain mb-3 rounded-2xl ${isLight ? 'grayscale' : ''}`} />
          <h1 className="text-3xl font-extrabold font-['Montserrat'] tracking-wider text-[#F8FAFC] mb-1">
            GLORIO
          </h1>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#CDAE83]">
            {mode === 'signup' ? 'Criação de Conta Exclusiva' : 'Autogoverno e Alinhamento Masculino'}
          </p>
        </div>

        {/* Invite Banner if present */}
        {inviteToken && (
          <div className="mb-6 p-4 bg-[#CDAE83]/10 border border-[#CDAE83]/40 rounded-2xl text-center">
            <span className="text-xs font-semibold text-[#CDAE83] block mb-1">
              Convite Especial Ativo
            </span>
            <p className="text-xs text-[#94A3B8]">
              Defina sua senha para acessar sua consultoria de engenharia comportamental.
            </p>
          </div>
        )}

        {errorMsg && (
          <div className="mb-4 p-3 bg-red-950/40 border border-red-800 text-red-200 text-xs rounded-xl">
            {errorMsg}
          </div>
        )}

        {infoMsg && (
          <div className="mb-4 p-3 bg-[#CDAE83]/15 border border-[#CDAE83]/40 text-[#CDAE83] text-xs rounded-xl">
            {infoMsg}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#CDAE83] mb-1.5">
                  Nome Completo <span className="text-[#CDAE83]">*</span>
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-[#94A3B8]">
                    <User className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Seu nome completo"
                    className="w-full bg-[#14161C] border border-[#232731] rounded-2xl py-3.5 pl-11 pr-4 text-sm text-[#F8FAFC] placeholder-[#94A3B8]/50 focus:outline-none focus:border-[#CDAE83] transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#CDAE83] mb-1.5">
                  WhatsApp
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-[#94A3B8]">
                    <Phone className="w-4 h-4" />
                  </span>
                  <input
                    type="tel"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="(11) 99999-9999"
                    className="w-full bg-[#14161C] border border-[#232731] rounded-2xl py-3.5 pl-11 pr-4 text-sm text-[#F8FAFC] placeholder-[#94A3B8]/50 focus:outline-none focus:border-[#CDAE83] transition-all"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#CDAE83] mb-1.5">
              E-mail <span className="text-[#CDAE83]">*</span>
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-[#94A3B8]">
                <Mail className="w-4 h-4" />
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu.nome@exemplo.com"
                className="w-full bg-[#14161C] border border-[#232731] rounded-2xl py-3.5 pl-11 pr-4 text-sm text-[#F8FAFC] placeholder-[#94A3B8]/50 focus:outline-none focus:border-[#CDAE83] transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#CDAE83] mb-1.5">
              Senha <span className="text-[#CDAE83]">*</span>
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-[#94A3B8]">
                <Lock className="w-4 h-4" />
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#14161C] border border-[#232731] rounded-2xl py-3.5 pl-11 pr-12 text-sm text-[#F8FAFC] placeholder-[#94A3B8]/50 focus:outline-none focus:border-[#CDAE83] transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-4 flex items-center text-[#94A3B8] hover:text-[#F8FAFC]"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <div className="flex items-center justify-between mt-1.5 px-1">
              <span className="text-[11px] text-[#94A3B8]">Mínimo de 8 caracteres</span>
              {mode === 'signin' && (
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="text-[11px] font-semibold text-[#CDAE83] hover:underline"
                >
                  Esqueci minha senha
                </button>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-sm tracking-wider uppercase rounded-2xl hover:bg-[#D8BC94] shadow-lg shadow-[#CDAE83]/20 transition-all cursor-pointer flex items-center justify-center mt-2"
          >
            {loading ? 'Processando...' : mode === 'signin' ? 'Entrar' : 'Criar Conta'}
          </button>
        </form>

        {/* Divider */}
        <div className="flex items-center my-6">
          <div className="flex-1 border-t border-[#232731]" />
          <span className="px-4 text-[11px] uppercase tracking-widest text-[#94A3B8]">ou continuar com</span>
          <div className="flex-1 border-t border-[#232731]" />
        </div>

        {/* SSO Providers */}
        <div className="space-y-3">
          <button
            onClick={handleGoogleSSO}
            disabled={loading}
            className="w-full py-3.5 bg-[#14161C] border border-[#232731] rounded-2xl flex items-center justify-center gap-3 text-sm font-semibold text-[#F8FAFC] hover:border-[#CDAE83]/50 transition-all cursor-pointer"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"/>
              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.13 0-5.78-2.11-6.73-4.96H1.2v3.15C3.18 21.34 7.22 24 12 24z"/>
              <path fill="#FBBC05" d="M5.27 14.24c-.25-.72-.38-1.5-.38-2.24s.13-1.52.38-2.24V6.61H1.2C.44 8.14 0 9.99 0 12s.44 3.86 1.2 5.39l4.07-3.15z"/>
              <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.22 0 3.18 2.66 1.2 6.61l4.07 3.15c.95-2.85 3.6-4.96 6.73-4.96z"/>
            </svg>
            Continuar com o Google
          </button>
        </div>

        <p className="text-[11px] text-center text-[#94A3B8] mt-6">
          {authTermsNotice}
        </p>

      </div>
    </div>
  );
};
