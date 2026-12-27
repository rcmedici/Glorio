/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { LearningProgressRecord } from '../types/glorio';
import { queryDocuments, saveDocument } from './repository';
import { where } from 'firebase/firestore';
import { logErrorEvent } from './logger';

export async function getUserLearningProgress(userId: string): Promise<LearningProgressRecord[]> {
  try {
    const res = await queryDocuments<LearningProgressRecord>('learning_progress', [
      where('user_id', '==', userId)
    ]);
    return res.data || [];
  } catch (error) {
    logErrorEvent({
      severity: 'medium',
      source: 'frontend',
      module: 'learning_progress',
      userUid: userId,
      message: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined
    });
    return [];
  }
}

export async function saveUserLearningProgress(
  userId: string,
  moduleId: string,
  completed: boolean
): Promise<boolean> {
  try {
    const recordId = `${userId}_${moduleId}`;
    const record: LearningProgressRecord = {
      id: recordId,
      user_id: userId,
      module_id: moduleId,
      completed,
      completed_at: completed ? new Date().toISOString() : undefined,
      updated_at: new Date().toISOString()
    };
    const res = await saveDocument('learning_progress', recordId, record);
    if (res.error) {
      throw new Error(res.error);
    }
    return true;
  } catch (error) {
    logErrorEvent({
      severity: 'high',
      source: 'frontend',
      module: 'learning_progress',
      userUid: userId,
      message: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined
    });
    return false;
  }
}
