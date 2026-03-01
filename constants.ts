export const PHASES = [
  { id: 1, title: 'Data Collection', desc: 'Ingesting network traffic logs (PCAP, NetFlow) from cloud instances.' },
  { id: 2, title: 'Preprocessing', desc: 'Feature extraction, normalization, and cleaning of flow data.' },
  { id: 3, title: 'Hybrid Detection', desc: 'Running concurrent Signature-based and ML-based analysis engines.' },
  { id: 4, title: 'Correlation & Storage', desc: 'Aggregating results and storing in ElasticSearch/PostgreSQL.' },
  { id: 5, title: 'Visualization', desc: 'Real-time dashboard rendering with React and Recharts.' },
  { id: 6, title: 'Response', desc: 'Automated blocking and alert notification via email/Slack.' },
];

export const DB_SCHEMA = [
  {
    tableName: 'network_flows',
    fields: [
      { name: 'flow_id', type: 'UUID', description: 'Unique identifier for the traffic flow' },
      { name: 'src_ip', type: 'VARCHAR(15)', description: 'Source IPv4 address' },
      { name: 'dst_ip', type: 'VARCHAR(15)', description: 'Destination IPv4 address' },
      { name: 'src_port', type: 'INT', description: 'Source port number' },
      { name: 'dst_port', type: 'INT', description: 'Destination port number' },
      { name: 'protocol', type: 'ENUM', description: 'Transport protocol (TCP/UDP/ICMP)' },
      { name: 'bytes_transferred', type: 'BIGINT', description: 'Total bytes in the session' },
      { name: 'timestamp', type: 'TIMESTAMP', description: 'Record creation time' }
    ]
  },
  {
    tableName: 'alerts',
    fields: [
      { name: 'alert_id', type: 'SERIAL', description: 'Primary Key' },
      { name: 'flow_id', type: 'UUID', description: 'Foreign Key to network_flows' },
      { name: 'severity', type: 'ENUM', description: 'Low, Medium, High, Critical' },
      { name: 'detection_engine', type: 'VARCHAR', description: 'Source: "ML-RandomForest" or "Sig-Suricata"' },
      { name: 'confidence_score', type: 'FLOAT', description: 'Probability score (0.0 - 1.0)' },
      { name: 'is_resolved', type: 'BOOLEAN', description: 'Status of investigation' }
    ]
  },
  {
    tableName: 'model_metrics',
    fields: [
      { name: 'model_id', type: 'INT', description: 'Model version identifier' },
      { name: 'accuracy', type: 'FLOAT', description: 'Validation accuracy' },
      { name: 'precision', type: 'FLOAT', description: 'Model precision' },
      { name: 'recall', type: 'FLOAT', description: 'Model recall' },
      { name: 'trained_at', type: 'TIMESTAMP', description: 'Training completion time' }
    ]
  }
];