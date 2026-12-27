/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GroupSessionEventModel } from '../types/glorio';

/**
 * Format date and time range for group sessions.
 * Returns: "segunda-feira, 25/12/2026 · 19:00 - 20:00"
 */
export function formatSessionDateTime(event: GroupSessionEventModel): string {
  try {
    const startDate = new Date(event.start_at_iso);
    const endDate = new Date(event.end_at_iso);

    const weekdays = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
    const weekday = weekdays[startDate.getDay()] || '';
    const day = String(startDate.getDate()).padStart(2, '0');
    const month = String(startDate.getMonth() + 1).padStart(2, '0');
    const year = startDate.getFullYear();

    const startTime = startDate.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: event.timezone || 'UTC' });
    const endTime = endDate.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: event.timezone || 'UTC' });

    return `${weekday}, ${day}/${month}/${year} · ${startTime} - ${endTime}`;
  } catch (e) {
    return `${event.start_at_iso} - ${event.end_at_iso}`;
  }
}

/**
 * Checks if Meet window is active (true only until end_at_iso).
 */
export function isMeetWindowActive(event: GroupSessionEventModel, now: Date = new Date()): boolean {
  try {
    const start = new Date(event.start_at_iso).getTime();
    const end = new Date(event.end_at_iso).getTime();
    const currentTime = now.getTime();

    // Active from start time (or slightly before) until end time
    return currentTime >= start - 900000 && currentTime <= end;
  } catch (e) {
    return false;
  }
}

/**
 * Securely extracts YouTube video ID for embed. Returns null if invalid or missing.
 */
export function extractYouTubeVideoId(url?: string): string | null {
  if (!url || typeof url !== 'string') return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
}
