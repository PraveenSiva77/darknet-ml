// Data models based on the database design slides

export enum Severity {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High',
  CRITICAL = 'Critical'
}

export enum AlertStatus {
  NEW = 'New',
  INVESTIGATING = 'Investigating',
  RESOLVED = 'Resolved',
  FALSE_POSITIVE = 'False Positive'
}

export interface Flow {
  flow_id: number;
  src_ip: string;
  src_port: number;
  dst_ip: string;
  dst_port: number;
  protocol: 'TCP' | 'UDP' | 'ICMP';
  bytes_in: number;
  bytes_out: number;
  packets: number;
  start_time: string;
  end_time: string;
  country: string;
  is_darknet: boolean;
  risk_score: number; // 0-100
}

export interface Alert {
  alert_id: number;
  host_ip: string;
  subnet_id: string;
  first_seen: string;
  last_seen: string;
  severity: Severity;
  reason_summary: string;
  rule_score: number;
  ml_score: number;
  combined_score: number;
  status: AlertStatus;
  destination_ip: string; // Added for UI convenience
  destination_country: string;
}

export interface ChartData {
  time: string;
  malicious: number;
  benign: number;
}