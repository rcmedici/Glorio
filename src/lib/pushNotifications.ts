/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { getToken } from 'firebase/messaging';
import { doc, updateDoc, arrayUnion } from 'firebase/firestore';
import { db, messaging } from './firebase';

export async function requestAndSavePushToken(uid: string): Promise<{ success: boolean; message: string }> {
  try {
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
      return { success: false, message: 'Permissão de notificação negada pelo navegador.' };
    }

    if (!messaging) {
      return { success: false, message: 'Firebase Messaging não suportado neste dispositivo.' };
    }

    const registration = await navigator.serviceWorker.ready;
    const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY;

    const token = await getToken(messaging, {
      vapidKey: vapidKey || undefined,
      serviceWorkerRegistration: registration,
    });

    if (token) {
      const userRef = doc(db, 'users', uid);
      await updateDoc(userRef, {
        fcm_tokens: arrayUnion(token),
      });
      return { success: true, message: 'Notificações no celular ativadas com sucesso!' };
    }
    return { success: false, message: 'Falha ao obter token de push.' };
  } catch (error) {
    console.error('Erro ao ativar notificações push:', error);
    return { success: false, message: 'Erro ao ativar notificações no celular.' };
  }
}
