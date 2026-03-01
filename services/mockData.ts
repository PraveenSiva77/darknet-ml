import { Flow, Alert, Severity, AlertStatus, ChartData } from '../types';

const COUNTRIES = ['US', 'CN', 'RU', 'IN', 'BR', 'DE', 'UK', 'KP', 'IR'];
const PROTOCOLS: ('TCP' | 'UDP' | 'ICMP')[] = ['TCP', 'UDP', 'ICMP'];
const REASONS = [
  'Darknet Scans Detected',
  'Potential C2 Callback',
  'Data Exfiltration Pattern',
  'Anomalous Port Usage',
  'Beaconing Activity'
];

const getRandomInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
const getRandomItem = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const randomIP = () => `192.168.${getRandomInt(1, 255)}.${getRandomInt(1, 255)}`;
const randomPublicIP = () => `${getRandomInt(1, 223)}.${getRandomInt(0, 255)}.${getRandomInt(0, 255)}.${getRandomInt(0, 255)}`;

export const generateFlows = (count: number): Flow[] => {
  return Array.from({ length: count }).map((_, i) => {
    const isDarknet = Math.random() > 0.8;
    return {
      flow_id: 1000 + i,
      src_ip: randomIP(),
      src_port: getRandomInt(1024, 65535),
      dst_ip: randomPublicIP(),
      dst_port: getRandomItem([80, 443, 22, 53, 3389, 445]),
      protocol: getRandomItem(PROTOCOLS),
      bytes_in: getRandomInt(100, 5000),
      bytes_out: getRandomInt(100, 50000),
      packets: getRandomInt(5, 100),
      start_time: new Date(Date.now() - getRandomInt(0, 3600000)).toISOString(),
      end_time: new Date().toISOString(),
      country: getRandomItem(COUNTRIES),
      is_darknet: isDarknet,
      risk_score: isDarknet ? getRandomInt(70, 99) : getRandomInt(0, 30),
    };
  });
};

export const generateAlerts = (count: number): Alert[] => {
  return Array.from({ length: count }).map((_, i) => {
    const ruleScore = getRandomInt(40, 90);
    const mlScore = getRandomInt(50, 95);
    const combined = (ruleScore + mlScore) / 2;
    
    let severity = Severity.LOW;
    if (combined > 85) severity = Severity.CRITICAL;
    else if (combined > 70) severity = Severity.HIGH;
    else if (combined > 50) severity = Severity.MEDIUM;

    return {
      alert_id: 5000 + i,
      host_ip: randomIP(),
      subnet_id: 'VLAN-10',
      first_seen: new Date(Date.now() - getRandomInt(3600000, 86400000)).toISOString(),
      last_seen: new Date().toISOString(),
      severity,
      reason_summary: getRandomItem(REASONS),
      rule_score: ruleScore,
      ml_score: mlScore,
      combined_score: parseFloat(combined.toFixed(1)),
      status: AlertStatus.NEW,
      destination_ip: randomPublicIP(),
      destination_country: getRandomItem(COUNTRIES)
    };
  });
};

export const generateChartData = (): ChartData[] => {
  const data: ChartData[] = [];
  const now = new Date();
  for (let i = 12; i >= 0; i--) {
    const time = new Date(now.getTime() - i * 3600000); // Past 12 hours
    data.push({
      time: time.getHours() + ':00',
      malicious: getRandomInt(100, 1000),
      benign: getRandomInt(5000, 15000),
    });
  }
  return data;
};