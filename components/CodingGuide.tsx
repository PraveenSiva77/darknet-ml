import React, { useState, useRef, useEffect } from 'react';
import { Terminal, Database, FileCode, BrainCircuit, Activity, Layout, Rocket, Monitor, Server, Layers, Volume2, Loader2, StopCircle, PlayCircle, Globe, Download } from 'lucide-react';
import { generateAudio, translateContent } from '../services/geminiService';

// --- Audio Helper Functions ---
function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

// WAV Header Helper
function writeString(view: DataView, offset: number, string: string) {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
}

function createWavHeader(sampleRate: number, numChannels: number, dataLength: number): ArrayBuffer {
  const buffer = new ArrayBuffer(44);
  const view = new DataView(buffer);

  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataLength, true);
  writeString(view, 8, 'WAVE');
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * 2, true); // ByteRate
  view.setUint16(32, numChannels * 2, true); // BlockAlign
  view.setUint16(34, 16, true); // BitsPerSample
  writeString(view, 36, 'data');
  view.setUint32(40, dataLength, true);

  return buffer;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

const TECHNICAL_EXPLANATION_SCRIPT = `
Welcome to the Technical Deep Dive of the DarknetGuard Project.

Let's break down exactly what we built, why we built it, and how the core algorithms work.

First, What is this system?
This is a Network Intrusion Detection System, or NIDS, specifically tuned to find "Darknet" traffic and malicious anomalies. Darknet refers to unused IP addresses in a network. Legitimate users never connect to these addresses, so any traffic sent there is inherently suspicious—likely scanning or malware propagation.

Why did we build this?
Traditional firewalls use "Signatures"—simple if-then rules. If an IP is on a blacklist, block it. But what if a hacker uses a brand new IP? Or sends data very slowly to avoid detection? Traditional systems miss this. We needed a system that looks at *behavior*, not just identity.

Now, let's look at the Process.
It starts with Data Collection. We ingest network flow logs—specifically NetFlow or IPFIX records.
Next is Preprocessing. Raw logs are messy. We clean null values, encode protocols like TCP and UDP into numbers, and normalize byte counts so large file transfers don't skew the model.

The Core Algorithm: Random Forest.
We chose Random Forest for the detection engine. Imagine asking one security expert if a packet is bad. They might be wrong. Now imagine asking 100 experts and taking the majority vote. That is Random Forest. It builds multiple Decision Trees on random parts of the data.
Key features it looks at include:
1. Flow Duration: Malware often keeps connections open for long periods.
2. Packet Size Variance: Command and Control traffic often has uniform packet sizes (heartbeats), unlike normal traffic.
3. Port Entropy: Scanners hit many ports in sequence, creating high entropy.

Finally, Implementation.
We trained the model using Scikit-Learn on the CICIDS2017 dataset. We exported the model and wrapped it in a FastAPI backend. This allows our React frontend to send live traffic data and get an instant "Malicious" or "Benign" prediction in under 50 milliseconds.

This architecture ensures we catch threats that standard firewalls miss, with high accuracy and low latency.
`;

const LANGUAGES = ['English', 'Tanglish', 'Tamil', 'Spanish', 'French', 'German', 'Hindi'];

const TechStackCard: React.FC<{ title: string; icon: React.ReactNode; items: string[] }> = ({ title, icon, items }) => (
  <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex-1 hover:border-blue-500/30 transition-colors">
    <div className="flex items-center gap-3 mb-4">
      {icon}
      <h3 className="font-bold text-lg text-white">{title}</h3>
    </div>
    <ul className="space-y-3">
      {items.map((item, idx) => (
        <li key={idx} className="flex items-center gap-2 text-sm text-slate-400">
          <div className="w-1.5 h-1.5 rounded-full bg-slate-600 shrink-0" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  </div>
);

const GuideStep: React.FC<{ 
  title: string; 
  icon: React.ReactNode; 
  desc: string; 
  code: string;
}> = ({ title, icon, desc, code }) => (
  <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm hover:border-slate-700 transition-colors">
    <div className="p-6">
      <div className="flex items-start gap-4 mb-6">
        <div className="p-3 bg-slate-800 rounded-lg border border-slate-700 text-blue-400">
          {icon}
        </div>
        <div>
          <h3 className="text-lg font-bold text-white mb-1">{title}</h3>
          <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
        </div>
      </div>
      
      <div className="bg-[#0B1120] rounded-lg p-4 border border-slate-800 font-mono text-sm overflow-x-auto relative group">
        <div className="absolute top-2 right-2 flex gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-slate-700"></div>
            <div className="w-2.5 h-2.5 rounded-full bg-slate-700"></div>
            <div className="w-2.5 h-2.5 rounded-full bg-slate-700"></div>
        </div>
        <pre className="text-slate-300 leading-relaxed whitespace-pre-wrap pt-2">{code}</pre>
      </div>
    </div>
  </div>
);

const CodingGuide: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [language, setLanguage] = useState('English');
  const [audioDownloadUrl, setAudioDownloadUrl] = useState<string | null>(null);

  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);

  useEffect(() => {
    return () => stopAudio();
  }, []);

  // Stop audio if language changes
  useEffect(() => {
    if (isPlaying) stopAudio();
    setAudioDownloadUrl(null);
  }, [language]);

  const stopAudio = () => {
    if (sourceNodeRef.current) {
      sourceNodeRef.current.stop();
      sourceNodeRef.current = null;
    }
    setIsPlaying(false);
  };

  const handlePlayAudio = async () => {
    if (isPlaying) {
      stopAudio();
      return;
    }

    setIsGenerating(true);
    setAudioDownloadUrl(null);

    try {
        let textToSpeak = TECHNICAL_EXPLANATION_SCRIPT;

        if (language !== 'English') {
            textToSpeak = await translateContent(TECHNICAL_EXPLANATION_SCRIPT, language);
        }

        const audioData = await generateAudio(textToSpeak);
        
        if (audioData) {
            // Decode base64 to bytes
            const binaryString = atob(audioData);
            const len = binaryString.length;
            const bytes = new Uint8Array(len);
            for (let i = 0; i < len; i++) {
                bytes[i] = binaryString.charCodeAt(i);
            }

            // Create WAV Blob for Download
            const wavHeader = createWavHeader(24000, 1, bytes.length);
            const wavBlob = new Blob([wavHeader, bytes], { type: 'audio/wav' });
            const url = URL.createObjectURL(wavBlob);
            setAudioDownloadUrl(url);

            // Play
            if (!audioContextRef.current) {
                audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
            }
            
            const ctx = audioContextRef.current;
            const audioBuffer = await decodeAudioData(bytes, ctx, 24000, 1);
            
            const source = ctx.createBufferSource();
            source.buffer = audioBuffer;
            source.connect(ctx.destination);
            source.onended = () => setIsPlaying(false);
            source.start();
            
            sourceNodeRef.current = source;
            setIsPlaying(true);
        }
    } catch (e: any) {
        console.error("Audio generation failed", e);
        alert(e.message || "Failed to generate audio.");
    } finally {
        setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-10 pb-12 animate-fade-in px-4 md:px-0">
      
      {/* Header & Audio Controls */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800 pb-6">
        <div>
            <h1 className="text-3xl font-bold text-white mb-2">Developer Reference</h1>
            <p className="text-slate-400">Technical implementation details, algorithms, and setup guide.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
            {/* Language Selector */}
            <div className="flex items-center gap-2 bg-slate-900 px-3 py-2.5 rounded-xl border border-slate-700 w-full sm:w-auto">
                <Globe className="h-4 w-4 text-slate-400 shrink-0" />
                <select 
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    disabled={isGenerating || isPlaying}
                    className="bg-transparent text-sm text-slate-300 outline-none cursor-pointer w-full sm:w-24 appearance-none font-medium disabled:opacity-50"
                >
                    {LANGUAGES.map(lang => <option key={lang} value={lang} className="bg-slate-900">{lang}</option>)}
                </select>
            </div>

            <div className="flex gap-2 w-full sm:w-auto">
                {/* Play Button */}
                <button 
                    onClick={handlePlayAudio}
                    disabled={isGenerating}
                    className={`flex-1 sm:flex-none flex items-center justify-center gap-3 px-5 py-2.5 rounded-xl font-bold text-sm transition-all shadow-lg border min-w-[180px] ${
                        isPlaying 
                            ? 'bg-red-500/10 border-red-500/50 text-red-400 hover:bg-red-500/20' 
                            : 'bg-blue-600 hover:bg-blue-500 border-transparent text-white shadow-blue-900/20'
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                    {isGenerating ? (
                        <Loader2 className="h-5 w-5 animate-spin" />
                    ) : isPlaying ? (
                        <StopCircle className="h-5 w-5 animate-pulse" />
                    ) : (
                        <Volume2 className="h-5 w-5" />
                    )}
                    <div className="text-left leading-tight">
                        <span className="block text-[10px] opacity-80 uppercase tracking-wider">Audio Guide</span>
                        <span className="block">{isPlaying ? 'Stop' : 'Listen'}</span>
                    </div>
                </button>

                {/* Download Button */}
                {audioDownloadUrl && (
                    <a
                        href={audioDownloadUrl}
                        download={`technical_deep_dive_${language}.wav`}
                        className="flex items-center justify-center p-3 bg-slate-800 border border-slate-700 hover:bg-slate-700 rounded-xl text-green-400 hover:text-green-300 transition-colors shadow-lg"
                        title="Download Audio"
                    >
                        <Download className="h-5 w-5" />
                    </a>
                )}
            </div>
        </div>
      </div>

      {/* Technology Stack */}
      <section>
        <div className="flex items-center gap-2 mb-6">
            <Layers className="h-6 w-6 text-purple-400" />
            <h2 className="text-2xl font-bold text-white">Technology Stack</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <TechStackCard 
            title="Frontend" 
            icon={<Monitor className="h-6 w-6 text-blue-400" />}
            items={["React.js (with Vite)", "Tailwind CSS", "Axios", "Recharts"]}
          />
          <TechStackCard 
            title="Backend & ML" 
            icon={<Server className="h-6 w-6 text-green-400" />}
            items={["Python FastAPI", "Scikit-learn, TensorFlow/Keras", "Pandas, NumPy", "Scapy (Packet Processing)"]}
          />
          <TechStackCard 
            title="Database & Tools" 
            icon={<Database className="h-6 w-6 text-orange-400" />}
            items={["SQLite / PostgreSQL", "Git / GitHub", "VS Code", "Docker"]}
          />
        </div>
      </section>

      {/* Guide Steps */}
      <section className="space-y-6">
        <div className="flex items-center gap-2 mb-2">
            <Terminal className="h-6 w-6 text-cyan-400" />
            <h2 className="text-2xl font-bold text-white">Implementation Guide</h2>
        </div>

        <GuideStep 
          title="1. Initialization & Setup"
          icon={<Terminal className="h-6 w-6" />}
          desc="Setting up the Python environment and necessary libraries for network analysis."
          code={`# Create virtual environment
python -m venv venv
source venv/bin/activate  # or venv\\Scripts\\activate on Windows

# Install dependencies
pip install pandas numpy scikit-learn tensorflow keras matplotlib seaborn scapy fastapi uvicorn`}
        />

        <GuideStep 
          title="2. Dataset Acquisition"
          icon={<Database className="h-6 w-6" />}
          desc="Loading network traffic data (e.g., CICIDS2017 or KDD99) into a Pandas DataFrame."
          code={`import pandas as pd

# Load the dataset
# Common columns: Source IP, Dest IP, Protocol, Packet Length Mean, Flow Duration
df = pd.read_csv('network_traffic_data.csv')

# Inspect the data
print(df.head())
print(df.info())  # Check for null values and data types`}
        />

        <GuideStep 
          title="3. Data Preprocessing"
          icon={<FileCode className="h-6 w-6" />}
          desc="Cleaning, encoding categorical data, and scaling numerical features for the ML model."
          code={`from sklearn.preprocessing import MinMaxScaler, LabelEncoder

# Handle missing values
df.dropna(inplace=True)

# Encode categorical features
encoder = LabelEncoder()
df['Protocol'] = encoder.fit_transform(df['Protocol'])

# Scale numerical features
scaler = MinMaxScaler()
df[['Bytes_In', 'Bytes_Out']] = scaler.fit_transform(df[['Bytes_In', 'Bytes_Out']])`}
        />

        <GuideStep 
          title="4. Model Training"
          icon={<BrainCircuit className="h-6 w-6" />}
          desc="Developing the Hybrid Detection Engine using Scikit-learn (Random Forest) and TensorFlow (Keras)."
          code={`from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.3)

model = RandomForestClassifier(n_estimators=100)
model.fit(X_train, y_train)

# Save model
import joblib
joblib.dump(model, 'rf_model.pkl')`}
        />
        
        <GuideStep 
          title="5. Testing & Evaluation"
          icon={<Activity className="h-6 w-6" />}
          desc="Validating model performance metrics on the test set."
          code={`from sklearn.metrics import classification_report

preds = model.predict(X_test)
print(classification_report(y_test, preds))`}
        />

        <GuideStep 
          title="6. Backend Integration (FastAPI)"
          icon={<Layout className="h-6 w-6" />}
          desc="Building a high-performance REST API with FastAPI to serve predictions."
          code={`from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()

class FlowData(BaseModel):
    src_ip: str
    bytes_in: int
    # ... other fields

@app.post("/predict")
async def predict(flow: FlowData):
    features = preprocess(flow)
    prediction = model.predict([features])
    return {"is_malicious": bool(prediction[0])}`}
        />

        <GuideStep 
          title="7. Deployment"
          icon={<Rocket className="h-6 w-6" />}
          desc="Deploying the system using Docker and connecting to a PostgreSQL production database."
          code={`# Dockerfile
FROM python:3.9-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]`}
        />
      </section>
    </div>
  );
};

export default CodingGuide;