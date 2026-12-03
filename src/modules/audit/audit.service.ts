import { createAdminClient } from '@/lib/supabase/admin';
import type { AuditActorType } from '@/shared/types/database';

export interface RecordAuditInput {
  actorType: AuditActorType;
  actorId?: string | null;
  actorName: string;
  action: string;
  entityType: string;
  entityId?: string | null;
  payload?: Record<string, unknown>;
  ipAddress?: string | null;
}

export function extractClientIp(request: Request): string | null {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first && first.length <= 45) {
      return first;
    }
  }
  const realIp = request.headers.get('x-real-ip')?.trim();
  if (realIp && realIp.length <= 45) {
    return realIp;
  }
  return null;
}

export async function recordAuditLog(input: RecordAuditInput): Promise<void> {
  try {
    const supabase = createAdminClient();
    await supabase.from('audit_logs').insert({
      actor_type: input.actorType,
      actor_id: input.actorId ?? null,
      actor_name: input.actorName,
      action: input.action,
      entity_type: input.entityType,
      entity_id: input.entityId ?? null,
      payload: input.payload ?? {},
      ip_address: input.ipAddress ?? null,
    });
  } catch {
    // Pencatatan log tidak boleh menggagalkan transaksi utama
  }
}
