/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { auth } from './firebase';
import { saveDocument } from './repository';

let isLoggingAudit = false;
let isLoggingError = false;

export interface AuditEventParams {
  actorUid?: string;
  actorRole?: string;
  targetUid?: string;
  module: string;
  action: string;
  details?: string;
  result: 'success' | 'failure' | 'unauthorized';
}

export interface ErrorEventParams {
  severity: 'low' | 'medium' | 'high' | 'critical';
  source: 'frontend' | 'backend';
  module: string;
  userUid?: string;
  message: string;
  stack?: string;
  context?: string;
}

export async function logAuditEvent(params: AuditEventParams): Promise<void> {
  if (!auth.currentUser || isLoggingAudit) return;
  isLoggingAudit = true;
  try {
    const id = `audit_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    await saveDocument('audit_logs', id, {
      id,
      ...params,
      timestamp: new Date().toISOString(),
    });
  } catch (e) {
    // Silent catch to prevent error loops
  } finally {
    isLoggingAudit = false;
  }
}

export async function logErrorEvent(params: ErrorEventParams): Promise<void> {
  if (!auth.currentUser || isLoggingError) return;
  isLoggingError = true;
  try {
    const id = `err_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const sanitizedStack = params.stack ? params.stack.substring(0, 1000) : undefined;
    await saveDocument('error_logs', id, {
      id,
      ...params,
      stack: sanitizedStack,
      timestamp: new Date().toISOString(),
    });
  } catch (e) {
    // Silent catch to prevent error loops
  } finally {
    isLoggingError = false;
  }
}
