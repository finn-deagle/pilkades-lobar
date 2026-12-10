import type { OperatorAuthMode } from '@/shared/types/api';

export type SubmissionWorkflowStatus = 'DRAFT' | 'MENUNGGU_VERIFIKASI' | 'TERVERIFIKASI';

export type AuditActorType = 'ADMIN' | 'OPERATOR' | 'SYSTEM';

export interface DistrictRow {
  id: string;
  name: string;
  created_at: string;
  updated_at: string;
}

export interface VillageRow {
  id: string;
  district_id: string;
  name: string;
  tps_count: number;
  created_at: string;
  updated_at: string;
}

export interface CandidateRow {
  id: string;
  village_id: string;
  ballot_number: number;
  full_name: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AdminProfileRow {
  id: string;
  full_name: string;
  role: 'ADMIN';
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface SystemSettingsRow {
  id: string;
  singleton_key: boolean;
  election_date: string | null;
  election_start_time: string;
  is_manually_closed: boolean;
  closed_at: string | null;
  closed_by: string | null;
  operator_auth_mode: OperatorAuthMode;
  is_public_recap_enabled: boolean;
  leader_magic_token_hash: string | null;
  leader_token_version: number;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface OperatorRow {
  id: string;
  full_name: string;
  village_id: string | null;
  assigned_village_ids: string[];
  tps_number: number | null;
  username: string | null;
  password_hash: string | null;
  operator_code: string | null;
  pin_hash: string | null;
  magic_token_hash: string | null;
  token_version: number;
  active_session_id: string | null;
  active_session_expires_at: string | null;
  duplicate_login_attempts: number;
  last_duplicate_login_at: string | null;
  last_duplicate_login_ip: string | null;
  spam_locked_at: string | null;
  spam_lock_reason: string | null;
  failed_attempts: number;
  locked_until: string | null;
  is_active: boolean;
  last_login_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface TpsSubmissionRow {
  id: string;
  village_id: string;
  tps_number: number;
  status: SubmissionWorkflowStatus;
  c1_photo_path: string | null;
  c1_uploaded_at: string | null;
  operator_id: string | null;
  operator_name_snapshot: string;
  submitted_at: string | null;
  verified_by: string | null;
  verified_at: string | null;
  admin_notes: string | null;
  is_corrected_by_admin: boolean;
  created_at: string;
  updated_at: string;
}

export interface TpsVoteEntryRow {
  id: string;
  submission_id: string;
  candidate_id: string;
  votes: number;
  created_at: string;
  updated_at: string;
}

export interface AuditLogRow {
  id: string;
  actor_type: AuditActorType;
  actor_id: string | null;
  actor_name: string;
  action: string;
  entity_type: string;
  entity_id: string | null;
  payload: Record<string, unknown>;
  ip_address: string | null;
  created_at: string;
}

export interface VillageCandidateRecapRow {
  candidate_id: string;
  village_id: string;
  village_name: string;
  district_id: string;
  district_name: string;
  ballot_number: number;
  candidate_name: string;
  is_active: boolean;
  verified_votes: number;
  provisional_votes: number;
}

export interface VillageProgressSummaryRow {
  village_id: string;
  village_name: string;
  district_id: string;
  district_name: string;
  tps_count: number;
  draft_tps_count: number;
  pending_tps_count: number;
  verified_tps_count: number;
  entered_tps_count: number;
  is_final_valid: boolean;
}
