import React, { useState, useRef, useEffect } from 'react';
import { Cloud, FileText, Cpu, Shield, BrainCircuit, Database, Monitor, Bell, ArrowRight, X, Volume2, Globe, Loader2, PlayCircle, StopCircle, Download } from 'lucide-react';
import { translateContent, generateAudio } from '../services/geminiService';
import { toPng } from 'html-to-image';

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

const ARCHITECTURE_WALKTHROUGH_SCRIPT = `
Welcome to the DarknetGuard System Architecture walkthrough.

What is this? This diagram represents the end-to-end data pipeline of our Network Intrusion Detection System. It is designed to process high-velocity network traffic in real-time without latency.

The Process starts at the 'Enterprise Network' layer on the left. Traffic is generated here by users and servers. We don't analyze it inline to avoid slowing down the network. Instead, we use 'Traffic Mirroring' to send copies of packets to our collector.

Next is Preprocessing. Raw logs are noisy and unstructured. We clean them, normalize IP addresses, and extract mathematical features like packet size variance and inter-arrival times.

The Core is the Hybrid Engine. This is our key innovation. We run two engines in parallel. 
First, a 'Signature-based' engine catches known threats instantly using static rules—like a traditional firewall. 
Second, simultaneously, our 'ML Model'—powered by Random Forest—analyzes behavior to catch unknown, zero-day attacks that have no signatures.

Finally, results are stored in a database for Alert Correlation—grouping individual alerts into incidents—and visualized on the Response Dashboard for the security team.

Why this architecture? It decouples collection from analysis, allowing us to scale the ML engine independently ensuring we never drop packets during high traffic loads.
`;

// --- Component Data ---
interface NodeDetail {
  id: string;
  title: string;
  description: string;
  why: string;
  when: string;
  example: string;
}

// Content mapped from Slide 4 of the PDF
const NODE_DETAILS: Record<string, NodeDetail> = {
  cloud: {
    id: 'cloud',
    title: 'Enterprise Network Traffic',
    description: 'The source of all network activity where VMs, servers, user endpoints, and gateways generate traffic within the enterprise infrastructure.',
    why: 'Monitoring traffic at the source is critical to detecting lateral movement and initial compromise vectors.',
    when: 'Continuously active (24/7) across the entire network topology.',
    example: 'VMs, Servers, User Endpoints, Gateways'
  },
  logs: {
    id: 'logs',
    title: 'Traffic Mirroring / Log Export',
    description: 'The collection layer where NetFlow/IPFIX exporters, firewall logs, and darknet sensors send data to centralized collectors.',
    why: 'Provides the raw telemetry required for deep packet inspection and flow analysis without installing agents everywhere.',
    when: 'Real-time replication of packet headers and flow records.',
    example: 'NetFlow, IPFIX, Firewall Logs, Darknet Sensors'
  },
  preprocess: {
    id: 'preprocess',
    title: 'Preprocessing & Feature Extraction',
    description: 'Parses and normalizes logs from heterogeneous sources. Derives advanced features like port entropy, connection rates, and time-of-day patterns.',
    why: 'Raw logs are unstructured; ML models need engineered features to detect complex patterns like "Low-and-Slow" attacks.',
    when: 'Stream ingestion phase (using tools like Kafka/Flink).',
    example: 'Destination Reputation, Darknet Flag, Port Entropy, Byte Distribution'
  },
  signature: {
    id: 'signature',
    title: 'Heuristic / Rule-Based Detection',
    description: 'A deterministic detection engine that flags known darknet ranges, scanning behavior, and obvious exfiltration attempts.',
    why: 'Catches known threats instantly with low false positives and enforces blocklists.',
    when: 'Runs concurrently with ML models on every ingested flow.',
    example: 'Known Darknet Ranges, Port Scanning Rules, Exfiltration Signatures'
  },
  ml: {
    id: 'ml',
    title: 'ML Detection Models',
    description: 'Advanced behavior classification using Random Forest, Gradient Boosting, and Deep Neural Networks (LSTM) to find benign anomalies vs malicious activity.',
    why: 'Essential for detecting Zero-Day attacks and stealthy C2 channels that bypass signature rules.',
    when: 'Real-time analysis of feature vectors.',
    example: 'Random Forest, Gradient Boosting, Deep Neural Network, LSTM'
  },
  storage: {
    id: 'storage',
    title: 'Alert Correlation & Aggregation',
    description: 'Groups related events per host and subnet. Computes a combined risk score based on inputs from both the Rule Engine and ML Models.',
    why: 'Reduces alert fatigue by combining weak signals into high-confidence incidents.',
    when: 'Post-detection aggregation window.',
    example: 'Host Risk Scoring, Subnet Aggregation, Event Grouping'
  },
  admin: {
    id: 'admin',
    title: 'Visualization & Response Layer',
    description: 'Dashboards showing top talkers, malicious destinations, and threat categories. Exports high-severity alerts to SIEM/SOC workflows.',
    why: 'Provides actionable intelligence and visibility to security analysts for immediate remediation.',
    when: 'On-demand visualization and automated alerting.',
    example: 'Threat Dashboards, SIEM Export, SOC Workflows, Top Talkers'
  }
};

const ICON_MAP: Record<string, React.ElementType> = {
  cloud: Cloud,
  logs: FileText,
  preprocess: Cpu,
  signature: Shield,
  ml: BrainCircuit,
  storage: Database,
  admin: Monitor
};

const LANGUAGES = ['English', 'Tanglish', 'Tamil', 'Spanish', 'French', 'German', 'Hindi'];

// --- Main Component ---
const ArchitectureDiagram: React.FC = () => {
  const [activeNode, setActiveNode] = useState<NodeDetail | null>(null);
  const [language, setLanguage] = useState('English');
  const [translatedContent, setTranslatedContent] = useState<NodeDetail | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  
  const [isWalkthroughPlaying, setIsWalkthroughPlaying] = useState(false);
  const [isGeneratingWalkthrough, setIsGeneratingWalkthrough] = useState(false);

  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const diagramRef = useRef<HTMLDivElement>(null);

  // Reset state when node changes
  useEffect(() => {
    if (activeNode) {
      setLanguage('English');
      setTranslatedContent(activeNode);
      stopAudio();
    }
  }, [activeNode]);

  // Handle translation
  useEffect(() => {
    const translate = async () => {
      if (!activeNode) return;
      if (language === 'English') {
        setTranslatedContent(activeNode);
        return;
      }

      setIsTranslating(true);
      stopAudio();

      const textToTranslate = `
        Title: ${activeNode.title}
        Description: ${activeNode.description}
        Why: ${activeNode.why}
        When: ${activeNode.when}
        Example: ${activeNode.example}
      `;
      
      const result = await translateContent(textToTranslate, language);
      
      // Simple heuristic reconstruction for demo purposes
      setTranslatedContent({
        ...activeNode,
        description: result // Using the full translation as the main text for simplicity
      });

      setIsTranslating(false);
    };

    translate();
  }, [language, activeNode]);

  const handleNodeClick = (key: string) => {
    setActiveNode(NODE_DETAILS[key]);
  };

  const stopAudio = () => {
    if (sourceNodeRef.current) {
      sourceNodeRef.current.stop();
      sourceNodeRef.current = null;
    }
    setIsPlaying(false);
    setIsWalkthroughPlaying(false);
  };

  const playNodeAudio = async () => {
    if (isPlaying) {
      stopAudio();
      return;
    }

    if (!translatedContent) return;

    setIsGeneratingAudio(true);

    // Construct text to read
    const textToRead = language === 'English' 
      ? `${translatedContent.title}. ${translatedContent.description} Why use this? ${translatedContent.why}. When does it run? ${translatedContent.when}`
      : translatedContent.description; 

    try {
        const audioData = await generateAudio(textToRead);
        
        if (audioData) {
            if (!audioContextRef.current) {
                audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
            }
            
            const ctx = audioContextRef.current;
            const audioBuffer = await decodeAudioData(decode(audioData), ctx, 24000, 1);
            
            const source = ctx.createBufferSource();
            source.buffer = audioBuffer;
            source.connect(ctx.destination);
            source.onended = () => setIsPlaying(false);
            source.start();
            
            sourceNodeRef.current = source;
            setIsPlaying(true);
        }
    } catch (e: any) {
        console.error("Audio error", e);
        alert(e.message || "Failed to generate audio explanation.");
    } finally {
        setIsGeneratingAudio(false);
    }
  };

  const handleWalkthrough = async () => {
    if (isWalkthroughPlaying) {
        stopAudio();
        return;
    }
    
    stopAudio(); // Stop any other audio

    setIsGeneratingWalkthrough(true);

    try {
        const audioData = await generateAudio(ARCHITECTURE_WALKTHROUGH_SCRIPT);
        
        if (audioData) {
            if (!audioContextRef.current) {
                audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
            }
            
            const ctx = audioContextRef.current;
            const audioBuffer = await decodeAudioData(decode(audioData), ctx, 24000, 1);
            
            const source = ctx.createBufferSource();
            source.buffer = audioBuffer;
            source.connect(ctx.destination);
            source.onended = () => setIsWalkthroughPlaying(false);
            source.start();
            
            sourceNodeRef.current = source;
            setIsWalkthroughPlaying(true);
        }
    } catch (e: any) {
        console.error("Walkthrough audio error", e);
        alert(e.message || "Failed to generate walkthrough audio.");
    } finally {
        setIsGeneratingWalkthrough(false);
    }
  };

  const handleDownloadImage = async () => {
    if (diagramRef.current === null) {
      return;
    }

    try {
      // Removed cacheBust: true to prevent CORS issues with external fonts/CSS
      const dataUrl = await toPng(diagramRef.current, { backgroundColor: 'transparent' });
      const link = document.createElement('a');
      link.download = 'darknetguard-architecture.png';
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Failed to generate image', err);
    }
  };

  const NodeWrapper = ({ id, children, className }: { id: string, children?: React.ReactNode, className?: string }) => (
    <div 
      onClick={() => handleNodeClick(id)}
      className={`cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-[0_0_15px_rgba(56,189,248,0.3)] active:scale-95 ${className}`}
    >
      {children}
    </div>
  );

  const ActiveIcon = activeNode ? ICON_MAP[activeNode.id] : Cloud;

  return (
    <>
      <div className="w-full bg-slate-900 border border-slate-800 rounded-xl p-6 overflow-hidden">
        {/* Header with Download */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 border-b border-slate-800 pb-4 gap-4 px-2">
            <div>
                <h4 className="text-slate-200 text-lg font-bold">System Architecture Flow</h4>
                <p className="text-slate-500 text-xs">End-to-End Data Pipeline</p>
            </div>
            <div className="flex gap-2">
                <button 
                    onClick={handleWalkthrough}
                    disabled={isGeneratingWalkthrough}
                    className={`flex items-center gap-2 text-xs font-bold transition-colors px-3 py-2 rounded-lg border shadow-lg ${
                        isWalkthroughPlaying 
                            ? 'bg-red-500/10 text-red-400 border-red-500/50 hover:bg-red-500/20'
                            : 'bg-slate-800 text-blue-400 border-slate-700 hover:border-blue-500 hover:text-white hover:bg-blue-600'
                    }`}
                >
                    {isGeneratingWalkthrough ? <Loader2 className="w-3 h-3 animate-spin" /> : isWalkthroughPlaying ? <StopCircle className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
                    {isWalkthroughPlaying ? "Stop Audio" : "Explain Architecture"}
                </button>
                <button 
                    onClick={handleDownloadImage} 
                    className="flex items-center gap-2 text-xs font-bold text-slate-300 hover:text-white hover:bg-slate-700 transition-colors bg-slate-800 px-3 py-2 rounded-lg border border-slate-700 hover:border-slate-500 shadow-lg"
                >
                    <Download className="w-3 h-3" />
                    PNG
                </button>
            </div>
        </div>

        <div className="overflow-x-auto pb-4">
            <div ref={diagramRef} className="min-w-[900px] flex justify-between items-center relative py-4 px-4">
            
            <NodeWrapper id="cloud" className="flex flex-col items-center gap-2 z-10 group">
                <div className="p-4 bg-slate-800 border-2 border-slate-700 rounded-lg shadow-lg group-hover:border-blue-400 group-hover:bg-slate-800/80 transition-colors">
                    <Cloud className="w-8 h-8 text-blue-400" />
                </div>
                <span className="text-sm font-bold text-slate-300 group-hover:text-blue-400 transition-colors">Enterprise Network</span>
            </NodeWrapper>

            <ArrowRight className="text-slate-600 w-6 h-6 animate-pulse" />

            <NodeWrapper id="logs" className="flex flex-col items-center gap-2 z-10 group">
                <div className="p-4 bg-slate-800 border-2 border-slate-700 rounded-lg shadow-lg group-hover:border-slate-400 transition-colors">
                    <FileText className="w-8 h-8 text-slate-400" />
                </div>
                <span className="text-sm font-bold text-slate-300 group-hover:text-slate-200 transition-colors">Traffic Mirroring</span>
            </NodeWrapper>

            <ArrowRight className="text-slate-600 w-6 h-6 animate-pulse" />

            <NodeWrapper id="preprocess" className="flex flex-col items-center gap-2 z-10 group">
                <div className="p-4 bg-slate-800 border-2 border-slate-700 rounded-lg shadow-lg group-hover:border-purple-400 transition-colors">
                    <Cpu className="w-8 h-8 text-purple-400" />
                </div>
                <span className="text-sm font-bold text-slate-300 group-hover:text-purple-400 transition-colors">Preprocessing</span>
            </NodeWrapper>

            <ArrowRight className="text-slate-600 w-6 h-6 animate-pulse" />

            {/* Hybrid Engine Container */}
            <div className="flex flex-col items-center gap-4 z-10 bg-slate-800/50 p-6 rounded-xl border border-dashed border-slate-600">
                <span className="text-xs font-bold text-slate-500 uppercase mb-[-10px]">Hybrid Detection</span>
                <div className="flex gap-4">
                    <NodeWrapper id="signature" className="flex flex-col items-center gap-1 group">
                        <div className="p-3 bg-slate-700 rounded border border-slate-600 group-hover:border-green-400 transition-colors">
                            <Shield className="w-6 h-6 text-green-400" />
                        </div>
                        <span className="text-[10px] text-slate-400 group-hover:text-green-400 transition-colors">Heuristic / Rule-based</span>
                    </NodeWrapper>
                    <NodeWrapper id="ml" className="flex flex-col items-center gap-1 group">
                        <div className="p-3 bg-slate-700 rounded border border-slate-600 group-hover:border-pink-400 transition-colors">
                            <BrainCircuit className="w-6 h-6 text-pink-400" />
                        </div>
                        <span className="text-[10px] text-slate-400 group-hover:text-pink-400 transition-colors">ML Models</span>
                    </NodeWrapper>
                </div>
            </div>

            <ArrowRight className="text-slate-600 w-6 h-6 animate-pulse" />

            <NodeWrapper id="storage" className="flex flex-col items-center gap-2 z-10 group">
                <div className="p-4 bg-slate-800 border-2 border-slate-700 rounded-lg shadow-lg group-hover:border-yellow-400 transition-colors">
                    <Database className="w-8 h-8 text-yellow-400" />
                </div>
                <span className="text-sm font-bold text-slate-300 group-hover:text-yellow-400 transition-colors">Alert Correlation</span>
            </NodeWrapper>

            <ArrowRight className="text-slate-600 w-6 h-6 animate-pulse" />

            <NodeWrapper id="admin" className="flex flex-col items-center gap-2 z-10 group">
                <div className="p-4 bg-slate-800 border-2 border-slate-700 rounded-lg shadow-lg relative group-hover:border-cyan-400 transition-colors">
                    <Monitor className="w-8 h-8 text-cyan-400" />
                    <Bell className="w-4 h-4 text-red-500 absolute -top-1 -right-1 fill-current animate-pulse" />
                </div>
                <span className="text-sm font-bold text-slate-300 group-hover:text-cyan-400 transition-colors">Visualization & Response</span>
            </NodeWrapper>
            </div>
        </div>
        
        <div className="mt-4 text-center">
            <span className="text-xs text-slate-500 italic">Click on any node to view details</span>
        </div>
      </div>

      {/* Detail Modal */}
      {activeNode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-950">
               <div className="flex items-center gap-4">
                  <div className="p-3 bg-slate-800/50 rounded-xl border border-slate-700">
                    <ActiveIcon className="h-6 w-6 text-blue-400" />
                  </div>
                  <h3 className="text-2xl font-bold text-white tracking-tight">
                    {translatedContent?.title || activeNode.title}
                  </h3>
               </div>
               <button 
                 onClick={() => {
                   stopAudio();
                   setActiveNode(null);
                 }}
                 className="text-slate-500 hover:text-white transition-colors"
               >
                 <X className="h-6 w-6" />
               </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto space-y-8 bg-slate-900">
               
               {isTranslating ? (
                 <div className="flex flex-col items-center justify-center py-20 space-y-4">
                   <Loader2 className="h-10 w-10 text-blue-500 animate-spin" />
                   <p className="text-slate-400 text-sm font-medium">Translating content with Gemini AI...</p>
                 </div>
               ) : (
                 <>
                    {/* Description Section */}
                    <div>
                        <h4 className="text-cyan-400 font-bold mb-3 text-sm">Description</h4>
                        <p className="text-slate-300 text-base leading-7">
                            {language === 'English' ? activeNode.description : translatedContent?.description}
                        </p>
                    </div>

                    {/* Why / When Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-slate-800/30 p-5 rounded-xl border border-slate-800 hover:border-slate-700 transition-colors">
                          <h4 className="text-xs font-bold text-green-400 uppercase mb-3">WHY USE THIS?</h4>
                          <p className="text-sm text-slate-300 leading-relaxed">
                            {language === 'English' ? activeNode.why : activeNode.why}
                          </p>
                        </div>
                        <div className="bg-slate-800/30 p-5 rounded-xl border border-slate-800 hover:border-slate-700 transition-colors">
                          <h4 className="text-xs font-bold text-orange-400 uppercase mb-3">WHEN DOES IT RUN?</h4>
                          <p className="text-sm text-slate-300 leading-relaxed">
                             {language === 'English' ? activeNode.when : activeNode.when}
                          </p>
                        </div>
                    </div>

                    {/* Examples Section */}
                    <div>
                        <h4 className="text-purple-400 font-bold mb-3 text-xs uppercase tracking-wider">KEY EXAMPLES</h4>
                        <div className="flex flex-wrap gap-2">
                             {(language === 'English' ? activeNode.example : activeNode.example)
                                .split(',').map((ex: string, i: number) => (
                                <span key={i} className="px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-full text-xs font-medium text-slate-300">
                                    {ex.trim()}
                                </span>
                             ))}
                        </div>
                    </div>
                 </>
               )}
            </div>
            
            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-800 bg-slate-950 flex justify-between items-center">
                {/* Language Selector */}
                <div className="flex items-center gap-2 bg-slate-900 px-3 py-2 rounded-lg border border-slate-800">
                    <Globe className="h-4 w-4 text-slate-400" />
                    <select 
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="bg-transparent text-sm text-slate-300 outline-none cursor-pointer min-w-[100px]"
                    >
                    {LANGUAGES.map(lang => <option key={lang} value={lang} className="bg-slate-900">{lang}</option>)}
                    </select>
                </div>

                {/* Audio Button */}
                <button 
                    onClick={playNodeAudio}
                    disabled={isGeneratingAudio || isTranslating}
                    className={`flex items-center gap-2 px-6 py-2.5 rounded-full font-bold text-sm transition-all shadow-lg ${
                    isPlaying 
                        ? 'bg-red-500 hover:bg-red-600 text-white' 
                        : 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-cyan-900/20'
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                    {isGeneratingAudio ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                    ) : isPlaying ? (
                    <Volume2 className="h-5 w-5 animate-pulse" />
                    ) : (
                    <Volume2 className="h-5 w-5" />
                    )}
                    <span>{isPlaying ? 'Stop Listening' : 'Listen to Explanation'}</span>
                </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ArchitectureDiagram;