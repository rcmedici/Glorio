/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { FixedScheduleRuleModel, Session1on1BookingModel } from '../types/glorio';

const DAYS_MAP: Record<string, number> = {
  domingo: 0,
  segunda: 1,
  terca: 2,
  quarta: 3,
  quinta: 4,
  sexta: 5,
  sabado: 6,
};

/**
 * Converte grade fixa semanal em data (dia da semana + dd/mm/aaaa) a partir de uma data base.
 */
export function formatFixedScheduleToDate(dayOfWeek: string, time: string, baseDate: Date = new Date()): { dateFormatted: string; isoString: string } {
  const targetDayNum = DAYS_MAP[dayOfWeek.toLowerCase()] ?? 1;
  const currentDayNum = baseDate.getDay();
  
  let diff = targetDayNum - currentDayNum;
  if (diff <= 0) {
    diff += 7; // Próxima ocorrência deste dia na semana
  }
  
  const targetDate = new Date(baseDate);
  targetDate.setDate(baseDate.getDate() + diff);
  
  const [hours, minutes] = time.split(':').map(Number);
  targetDate.setHours(hours || 9, minutes || 0, 0, 0);
  
  const day = String(targetDate.getDate()).padStart(2, '0');
  const month = String(targetDate.getMonth() + 1).padStart(2, '0');
  const year = targetDate.getFullYear();
  
  const weekDaysPt = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'];
  const dayName = weekDaysPt[targetDayNum];
  
  return {
    dateFormatted: `${dayName}, ${day}/${month}/${year} às ${time}`,
    isoString: targetDate.toISOString(),
  };
}

/**
 * Validação de reserva com antecedência mínima de 24h.
 */
export function validateBooking(scheduledStartIso: string, now: Date = new Date()): { valid: boolean; error?: string } {
  const start = new Date(scheduledStartIso).getTime();
  const currentTime = now.getTime();
  const diffHours = (start - currentTime) / (1000 * 60 * 60);

  if (diffHours < 24) {
    return {
      valid: false,
      error: 'A reserva deve ser feita com antecedência mínima de 24 horas.',
    };
  }

  return { valid: true };
}

/**
 * Validação de cancelamento dentro da janela de 24h.
 */
export function validateCancellation(scheduledStartIso: string, now: Date = new Date()): { valid: boolean; error?: string } {
  const start = new Date(scheduledStartIso).getTime();
  const currentTime = now.getTime();
  const diffHours = (start - currentTime) / (1000 * 60 * 60);

  if (diffHours < 24) {
    return {
      valid: false,
      error: 'Cancelamentos só são permitidos com mais de 24 horas de antecedência do horário agendado.',
    };
  }

  return { valid: true };
}

/**
 * Validação de alteração de grade fixa com antecedência mínima de 1 semana (7 dias) e apenas em horários livres.
 */
export function validateFixedScheduleModification(
  effectiveDateIso: string,
  existingSchedules: FixedScheduleRuleModel[],
  targetSlot: { day_of_week: string; time: string; mentor_id: string },
  now: Date = new Date()
): { valid: boolean; error?: string } {
  const effective = new Date(effectiveDateIso).getTime();
  const currentTime = now.getTime();
  const diffDays = (effective - currentTime) / (1000 * 60 * 60 * 24);

  if (diffDays < 7) {
    return {
      valid: false,
      error: 'Alterações na grade fixa exigem antecedência mínima de 1 semana (7 dias).',
    };
  }

  // Verificar se já existe regra ativa no mesmo dia e horário para o mesmo mentor
  const conflict = existingSchedules.find(
    (s) =>
      s.active &&
      s.mentor_id === targetSlot.mentor_id &&
      s.day_of_week.toLowerCase() === targetSlot.day_of_week.toLowerCase() &&
      s.time === targetSlot.time
  );

  if (conflict) {
    return {
      valid: false,
      error: 'Já existe um horário fixo ativo cadastrado para este dia e horário.',
    };
  }

  return { valid: true };
}
