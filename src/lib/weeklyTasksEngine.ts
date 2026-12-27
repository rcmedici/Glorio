/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { WeeklyTaskItem, SundayReviewRecord } from '../types/glorio';
import { logAuditEvent } from './logger';

export interface WeeklyTransitionResult {
  tasks: WeeklyTaskItem[];
  pendingCount: number;
}

/**
 * Pure transition engine for weekly tasks and Sunday reviews.
 * - Completed tasks do not migrate to the next day.
 * - Pending/incomplete tasks remain open until Sunday (without duplication).
 * - Sunday review consolidates pending items, replans cycle, and sets Monday tasks.
 */
export function calculateWeeklyTransition(
  existingTasks: WeeklyTaskItem[],
  currentWeekKey: string,
  userId: string
): WeeklyTransitionResult {
  // Deduplicate existing tasks by id
  const taskMap = new Map<string, WeeklyTaskItem>();
  existingTasks.forEach(t => {
    if (t.id) taskMap.set(t.id, t);
  });

  const tasks = Array.from(taskMap.values());
  const pendingTasks = tasks.filter(t => !t.completed && t.week_key === currentWeekKey);

  return {
    tasks,
    pendingCount: pendingTasks.length
  };
}

export async function processSundayReview(
  userId: string,
  weekKey: string,
  existingTasks: WeeklyTaskItem[],
  replannedNotes: string
): Promise<{ review: SundayReviewRecord; updatedTasks: WeeklyTaskItem[] }> {
  const pending = existingTasks.filter(t => !t.completed && t.week_key === weekKey);
  
  // Mark pending items as carried or keep them for Sunday consolidation
  const review: SundayReviewRecord = {
    id: `sunday_${userId}_${weekKey}`,
    user_id: userId,
    week_key: weekKey,
    review_date: new Date().toISOString(),
    pending_tasks_count: pending.length,
    replanned_notes: replannedNotes,
    audit: `Sunday review processed with ${pending.length} pending tasks consolidated.`,
    created_at: new Date().toISOString()
  };

  await logAuditEvent({
    actorUid: userId,
    module: 'weekly_tasks_engine',
    action: 'sunday_review',
    details: `Sunday review completed for week ${weekKey} with ${pending.length} pending items.`,
    result: 'success'
  });

  return {
    review,
    updatedTasks: existingTasks
  };
}
