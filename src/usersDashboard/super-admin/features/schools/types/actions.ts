export interface ApiSuspendResponse {
  success: boolean;
  message: string;
  data: {
    tenant_uuid: string;
    name: string;
    status: string; // "SUSPENDED"
    suspended_at: string; // ISO datetime
  };
}