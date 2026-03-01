
import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Download, Database, Layers, CheckCircle, BrainCircuit, PlayCircle, StopCircle, Globe, Loader2, User, Building, FileText, Monitor, Server, Cpu, Code, Layout, FileOutput, Rocket, X, ChevronLeft, ChevronRight, Presentation, Printer, FileJson, Activity } from 'lucide-react';
import { DB_SCHEMA, PHASES } from '../constants';
import ArchitectureDiagram from './ArchitectureDiagram';
import { translateContent, generateAudio } from '../services/geminiService';
import { jsPDF } from "jspdf";
import autoTable from 'jspdf-autotable';
import PptxGenJS from "pptxgenjs";
import { toPng } from 'html-to-image';

const LANGUAGES = ['English', 'Tanglish', 'Tamil', 'Spanish', 'French', 'German', 'Chinese', 'Japanese', 'Hindi'];

// --- Detailed Scripts for Audio Narration ---

const REVIEW_SCRIPTS = {
  review1: `
    Respected Guide, Panel Members, and friends. Good morning. I am here to present the Phase 1 Review of my project.
    
    The title of the project is "Darknet and Malicious Traffic Detection in Enterprise Networks using Machine Learning". 
    My Guide is Dr. K. Siva Kumar, Associate Professor and Head.
    I am MADHANKUMAR.K, Register Number 21MSCCS19.

    Let me explain the core concept with a real-time example. 
    Imagine a large office building with 100 rooms, but only 50 are occupied. The other 50 are dark and empty—this is the "Darknet". If someone is walking around trying to open doors in the dark, empty section, they are likely a thief. 
    Similarly, in a computer network, if a computer tries to connect to unused IP addresses, it is highly suspicious and often indicates a virus or a hacker scanning for vulnerabilities.

    Our project aims to detect this behavior, along with "Command and Control" traffic. 
    Think of Command and Control like a remote-controlled toy car. A hacker sits far away and sends instructions to an infected computer inside our network.

    In the Existing System Study, we found that standard firewalls are like security guards who only have a list of known criminals. If a new criminal comes in who isn't on the list, they get through. This is why we need Machine Learning—to act like a detective who analyzes behavior rather than just checking a list.

    In Phase 1, we focused on Data Collection using NetFlow logs and defined our Hardware requirements: an Intel i5 processor and 16GB RAM to handle the heavy data processing.
    
    This concludes the Phase 1 Review.
  `,
  review2: `
    Respected Guide and Panel Members. Welcome to the Phase 2 Review.

    In this phase, we designed the system architecture. We are building a Hybrid Engine. 
    Let me explain what that means with an example. A "Signature-based" system is fast but rigid—like a spellchecker that only catches words spelled exactly wrong. A "Machine Learning" system is smart—it understands context, like a teacher realizing a student copied homework even if they changed a few words. By combining both, we get speed and intelligence.

    Our Architecture flows from the Network Collector to this Hybrid Engine, and then to the Dashboard.
    We designed two key modules for the user interface:
    1. The Security Dashboard: This is like the dashboard of a car. It gives you a high-level summary—how fast you are going, or if the engine check light is on. In our case, it shows total threats and critical alerts.
    2. The Live Monitor: This is like watching a CCTV camera feed. You see traffic happening right now. If a specific connection looks dangerous, it highlights it in red immediately.

    For Database Design, we created the 'network_flows' table to hold every single conversation between computers, while the 'alerts' table only records the actual crimes.

    This concludes the Phase 2 Review on Design and Architecture.
  `,
  review3: `
    Respected Guide and Panel Members. Welcome to the Phase 3 Review.

    In this final phase, we implemented and tested the entire system.
    We used Python FastAPI for the backend because it is extremely fast, allowing us to process hundreds of signals per second without lagging. 
    
    For the Machine Learning model, we used a Random Forest algorithm. Think of it like asking 100 different experts for their opinion on whether a traffic packet is malicious, and then taking a majority vote. This resulted in 94% accuracy.

    We performed rigorous testing to prove it works:
    1. System Testing: We simulated an attack using a tool called "tcpreplay". It is like hiring a fake burglar to try and break into your house to test the alarm system. Our system successfully detected the fake attacks.
    2. Performance Testing: We flooded the system with 500 requests per second to ensure it wouldn't crash during a real cyber attack.

    The result is a robust dashboard that not only detects threats but explains *why* something is a threat, reducing the time security analysts spend guessing. We successfully met our objective of reducing false positives—ensuring the alarm only rings for real fires, not just burnt toast.

    This concludes the final review of the project.
  `
};

// Updated PPT_SLIDES based on User Instructions
const PPT_SLIDES = {
  review1: [
    { title: "Project Identity", items: ["Title: Darknet and Malicious Traffic Detection", "Guide: Dr. K. Siva Kumar, Associate Professor and Head", "Student: MADHANKUMAR.K, 21MSCCS19, II –M.SC (CS)"] },
    { title: "Company Profile", items: ["Company: Creativynx", "Domain: Network Security & Analytics", "Role: Technology Partner"] },
    { title: "Synopsis / Abstract", items: ["Goal: Detect Darknet/C2 traffic using ML", "Method: Hybrid Engine (Signature + ML)", "Outcome: High Accuracy, Low False Positives"] },
    { title: "Project Phases", items: ["1. Data Collection (Ingestion)", "2. Preprocessing (Cleaning/Scaling)", "3. Detection (Hybrid Engine)", "4. Reporting (Dashboard)"] },
    { title: "Hardware Requirements", items: ["Processor: Intel Core i5 / AMD Ryzen 5", "RAM: 16 GB", "Storage: 512 GB SSD", "Network: Gigabit Ethernet"] },
    { title: "Software Requirements", items: ["OS: Ubuntu 20.04 / Windows 10", "Backend: Python 3.9 (FastAPI)", "Frontend: React.js (Node.js)", "DB: PostgreSQL, Elasticsearch"] },
    { title: "Existing System Study", items: ["Reliance on Static Firewalls", "Signature-based IDS Limitations", "Failures: Zero-day attacks, Encrypted C2", "Problem: High Alert Fatigue"] },
    { title: "Proposed System Study", items: ["Behavioral Anomaly Detection", "Real-time Stream Processing", "Darknet-specific Monitoring", "Auto-Risk Scoring"] },
    { title: "Conclusion", items: ["Problem Scope Defined", "Literature Survey Complete", "Requirements Frozen"] }
  ],
  review2: [
    { title: "Project Identity", items: ["Title: Darknet and Malicious Traffic Detection", "Guide: Dr. K. Siva Kumar, Associate Professor and Head", "Student: MADHANKUMAR.K, 21MSCCS19, II –M.SC (CS)"] },
    { title: "Synopsis / Abstract", items: ["Goal: Detect Darknet/C2 traffic using ML", "Method: Hybrid Engine (Signature + ML)", "Outcome: High Accuracy, Low False Positives"] },
    { title: "Phases List", items: ["1. Data Collection", "2. Preprocessing", "3. Detection Engine", "4. Storage & Correlation", "5. Visualization"] },
    { title: "Architecture Diagram", items: ["(Diagram Placeholder: Data Flow)", "Ingest -> Preprocess -> ML Model -> Alert DB -> Dashboard"] },
    { title: "Database Design", items: ["Table: network_flows (Raw Packets)", "Table: alerts (Detected Incidents)", "Table: model_metrics (ML Performance)"] },
    { title: "Module 1: Dashboard", items: ["(Screenshot: Security Overview)", "Description: Shows aggregate traffic stats, critical threat count, and active infected hosts."] },
    { title: "Module 2: Live Monitor", items: ["(Screenshot: Real-time Feed)", "Description: Scrollable list of outbound flows with color-coded risk scores."] },
    { title: "Conclusion", items: ["Architecture Finalized", "DB Schema Implemented", "UI Modules Operational"] }
  ],
  review3: [
    { title: "Project Identity", items: ["Title: Darknet and Malicious Traffic Detection", "Guide: Dr. K. Siva Kumar, Associate Professor and Head", "Student: MADHANKUMAR.K, 21MSCCS19, II –M.SC (CS)"] },
    { title: "Synopsis / Abstract", items: ["Goal: Detect Darknet/C2 traffic using ML", "Method: Hybrid Engine (Signature + ML)", "Outcome: High Accuracy, Low False Positives"] },
    { title: "Phases List", items: ["1. Data Collection", "2. Preprocessing", "3. Detection Engine", "4. Storage & Correlation", "5. Visualization"] },
    { title: "Architecture Diagram", items: ["(Diagram Placeholder: End-to-End Pipeline)", "Flow: Traffic -> Collector -> ML Inference -> Alert Generation"] },
    { title: "Database Design", items: ["Table: network_flows", "Table: alerts", "Table: model_metrics"] },
    { title: "Module 1: Dashboard", items: ["(Screenshot: Security Overview)", "Description: Shows aggregate traffic stats, critical threat count, and active infected hosts."] },
    { title: "Module 2: Live Monitor", items: ["(Screenshot: Real-time Feed)", "Description: Scrollable list of outbound flows with color-coded risk scores."] },
    { title: "Testing Methodology", items: ["Unit Testing: Component Logic", "Integration Testing: API & DB", "System Testing: PCAP Replay", "Performance: Load Testing (500 req/s)"] },
    { title: "Implementations", items: ["ML: Random Forest (94% Acc)", "Backend: FastAPI Async Services", "Frontend: React SPA with Recharts"] },
    { title: "Conclusion", items: ["System Fully Deployed", "Objectives Met", "Future: Kubernetes & IPS"] }
  ]
};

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

const About: React.FC = () => {
  const [activeReview, setActiveReview] = useState<'review1' | 'review2' | 'review3'>('review1');
  const [language, setLanguage] = useState('Tanglish');
  const [isPlaying, setIsPlaying] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [audioDownloadUrl, setAudioDownloadUrl] = useState<string | null>(null);
  const [transcript, setTranscript] = useState<string | null>(null);
  const [viewerMode, setViewerMode] = useState<'report' | 'ppt' | null>(null);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);

  // Reset audio/transcript when tab changes
  useEffect(() => {
    stopAudio();
    setAudioDownloadUrl(null);
    setTranscript(null);
    setViewerMode(null);
  }, [activeReview]);

  const stopAudio = () => {
    if (sourceNodeRef.current) {
      sourceNodeRef.current.stop();
      sourceNodeRef.current = null;
    }
    setIsPlaying(false);
  };

  const handleExplainProject = async () => {
    if (isPlaying) {
      stopAudio();
      return;
    }

    setIsProcessing(true);
    setAudioDownloadUrl(null);
    setTranscript(null);

    try {
      let script = REVIEW_SCRIPTS[activeReview];
      if (language !== 'English') {
        script = await translateContent(script, language);
      }
      
      const audioData = await generateAudio(script);
      
      if (audioData) {
        setTranscript(script);
        // Decode base64 to raw bytes
        const binaryString = atob(audioData);
        const len = binaryString.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
            bytes[i] = binaryString.charCodeAt(i);
        }

        // Create Valid WAV Blob
        const wavHeader = createWavHeader(24000, 1, bytes.length);
        const wavBlob = new Blob([wavHeader, bytes], { type: 'audio/wav' });
        const url = URL.createObjectURL(wavBlob);
        setAudioDownloadUrl(url);

        // Prepare AudioContext for playback
        if (!audioContextRef.current) {
          audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        }
        
        const ctx = audioContextRef.current;
        // Decode raw bytes for immediate playback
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
      console.error("Error explaining project:", e);
      alert(e.message || "Failed to generate audio explanation.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownloadTranscript = () => {
    if (!transcript) return;
    const blob = new Blob([transcript], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const element = document.createElement("a");
    element.href = url;
    element.download = `${activeReview}_transcript_${language}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    URL.revokeObjectURL(url);
  };

  // --- Real PDF Generation ---
  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    const margin = 15;
    let y = 20;

    // Header
    doc.setFontSize(18);
    doc.setTextColor(40, 40, 40);
    doc.text(`Project Review Report - ${activeReview.toUpperCase()}`, margin, y);
    y += 10;

    doc.setFontSize(12);
    doc.setTextColor(80, 80, 80);
    doc.text(`Project: Darknet and Malicious Traffic Detection`, margin, y);
    y += 8;
    doc.text(`Guide: Dr. K. Siva Kumar, MSc., M.C.A, M.Phil., Ph.D`, margin, y);
    y += 8;
    doc.text(`Student: MADHANKUMAR.K, 21MSCCS19`, margin, y);
    y += 15;

    // Line separator
    doc.setDrawColor(200, 200, 200);
    doc.line(margin, y, 200 - margin, y);
    y += 10;

    // Content based on Review Phase
    doc.setFontSize(14);
    doc.setTextColor(0, 0, 0);

    if (activeReview === 'review1') {
      doc.text("1. Company Profile", margin, y);
      y += 8;
      doc.setFontSize(11);
      doc.setTextColor(60, 60, 60);
      const companyText = "Creativynx - Technology Solutions Provider. Specializing in Cybersecurity and AI/ML Analytics. Their expertise in network security was pivotal.";
      const splitCompany = doc.splitTextToSize(companyText, 180);
      doc.text(splitCompany, margin, y);
      y += 20;

      doc.setFontSize(14);
      doc.setTextColor(0, 0, 0);
      doc.text("2. Synopsis", margin, y);
      y += 8;
      doc.setFontSize(11);
      doc.setTextColor(60, 60, 60);
      const synopsis = "The project aims to detect darknet traffic and C2 communications using a hybrid ML engine to reduce false positives found in legacy IDS systems.";
      doc.text(doc.splitTextToSize(synopsis, 180), margin, y);
      y += 20;

      doc.setFontSize(14);
      doc.setTextColor(0, 0, 0);
      doc.text("3. Requirements", margin, y);
      y += 8;
      doc.setFontSize(11);
      doc.setTextColor(60, 60, 60);
      doc.text("- Hardware: Intel i5, 16GB RAM, 512GB SSD", margin, y);
      y += 6;
      doc.text("- Software: Ubuntu, Python 3.9, React.js, PostgreSQL", margin, y);
    } 
    else if (activeReview === 'review2' || activeReview === 'review3') {
        doc.text("1. Overall Architecture", margin, y);
        y += 8;
        doc.setFontSize(11);
        doc.setTextColor(60, 60, 60);
        doc.text("[Diagram Reference: Traffic -> Collector -> ML Engine -> Database -> Dashboard]", margin, y);
        y += 15;

        doc.setFontSize(14);
        doc.setTextColor(0, 0, 0);
        doc.text("2. Database Schema", margin, y);
        y += 5;
        
        // Generate Tables for DB Schema
        DB_SCHEMA.forEach(table => {
            if (y > 250) { doc.addPage(); y = 20; }
            doc.setFontSize(12);
            doc.setTextColor(0, 50, 150);
            doc.text(`Table: ${table.tableName}`, margin, y + 10);
            y += 12;

            const tableData = table.fields.map(f => [f.name, f.type, f.description]);
            autoTable(doc, {
                startY: y,
                head: [['Field', 'Type', 'Description']],
                body: tableData,
                theme: 'grid',
                headStyles: { fillColor: [41, 128, 185] },
                margin: { left: margin },
            });
            // @ts-ignore
            y = doc.lastAutoTable.finalY + 10;
        });

        if (activeReview === 'review3') {
            if (y > 250) { doc.addPage(); y = 20; }
            doc.setFontSize(14);
            doc.setTextColor(0, 0, 0);
            doc.text("3. Testing Methodology", margin, y);
            y += 8;
            doc.setFontSize(11);
            doc.setTextColor(60, 60, 60);
            doc.text("- Unit Testing: Component Logic verification", margin, y); y += 6;
            doc.text("- Integration Testing: API & DB connectivity", margin, y); y += 6;
            doc.text("- System Testing: PCAP replay scenarios", margin, y); y += 6;
        }
    }

    doc.save(`report_${activeReview}.pdf`);
  };

  // --- Real PPTX Generation with Image Capture & Pagination ---
  const handleDownloadPPTX = async () => {
    const pres = new PptxGenJS();
    pres.layout = "LAYOUT_16x9"; // 10 x 5.625 inches

    // Title Slide
    let slide = pres.addSlide();
    slide.background = { color: "0F172A" }; // Dark theme
    slide.addText("Darknet and Malicious Traffic Detection", { x: 1, y: 1.5, w: '80%', fontSize: 32, bold: true, color: "38BDF8" });
    slide.addText(`Review Phase: ${activeReview.toUpperCase()}`, { x: 1, y: 2.5, fontSize: 18, color: "94A3B8" });
    slide.addText("Student: MADHANKUMAR.K | Guide: Dr. K. Siva Kumar", { x: 1, y: 4, fontSize: 14, color: "E2E8F0" });

    const slidesData = PPT_SLIDES[activeReview];
    
    // Iterate through slide definitions
    for (const s of slidesData) {
        // Special Handling for Database Design Tables to prevent overflow
        if (s.title === "Database Design" && (activeReview === 'review2' || activeReview === 'review3')) {
             let sld = pres.addSlide();
             sld.addShape(pres.ShapeType.rect, { x: 0, y: 0, w: '100%', h: 0.8, fill: { color: "0F172A" } });
             sld.addText("Database Schema Overview", { x: 0.5, y: 0.25, fontSize: 24, color: "FFFFFF", bold: true });
             sld.addText("The following slides detail the database schema structure.", { x: 0.5, y: 1.5, fontSize: 18, color: "334155" });
             
             // Create a separate slide for each table to ensure room
             DB_SCHEMA.forEach((table) => {
                 let tableSlide = pres.addSlide();
                 tableSlide.addShape(pres.ShapeType.rect, { x: 0, y: 0, w: '100%', h: 0.8, fill: { color: "0F172A" } });
                 tableSlide.addText(`Database: ${table.tableName}`, { x: 0.5, y: 0.25, fontSize: 24, color: "FFFFFF", bold: true });
                 
                 const headers = ['Field', 'Type', 'Description'];
                 const rows = table.fields.map(f => [f.name, f.type, f.description]);
                 const tableData = [headers, ...rows];
                 
                 tableSlide.addTable(tableData, {
                     x: 0.5, y: 1.0, w: 9.0,
                     colW: [2.5, 2.0, 4.5],
                     border: { pt: 1, color: "cbd5e1" },
                     fill: { color: "f1f5f9" },
                     headerStyles: { fill: { color: "3b82f6" }, color: "ffffff", bold: true },
                     fontSize: 12
                 });
             });
             continue; // Processed tables, move to next slide item
        }

        // Standard Slide Creation
        let sld = pres.addSlide();
        sld.background = { color: "FFFFFF" };
        sld.addShape(pres.ShapeType.rect, { x: 0, y: 0, w: '100%', h: 0.8, fill: { color: "0F172A" } });
        sld.addText(s.title, { x: 0.5, y: 0.25, fontSize: 24, color: "FFFFFF", bold: true });

        let startY = 1.2;
        const MAX_Y = 5.0; // Pagination threshold

        for (const item of s.items) {
             // Architecture Diagram Image Capture
             if ((item.includes("(Diagram") || s.title.includes("Architecture")) && document.getElementById('arch-diagram-node')) {
                 try {
                     const node = document.getElementById('arch-diagram-node');
                     if (node) {
                         const dataUrl = await toPng(node, { backgroundColor: '#0f172a' });
                         // Scale down slightly to fit
                         sld.addImage({ data: dataUrl, x: 0.5, y: startY, w: 9, h: 4.2 });
                         startY += 4.5;
                     }
                 } catch (e) {
                     sld.addText("(Diagram capture failed - ensure view is active)", { x: 1, y: startY, color: "red", fontSize: 12 });
                     startY += 0.5;
                 }
             }
             // Screenshot Placeholder
             else if (item.includes("(Screenshot")) {
                 if (startY > MAX_Y - 3) { // Check if space exists for screenshot
                    sld = pres.addSlide();
                    sld.addShape(pres.ShapeType.rect, { x: 0, y: 0, w: '100%', h: 0.8, fill: { color: "0F172A" } });
                    sld.addText(`${s.title} (Cont.)`, { x: 0.5, y: 0.25, fontSize: 24, color: "FFFFFF", bold: true });
                    startY = 1.2;
                 }
                 sld.addShape(pres.ShapeType.rect, { x: 1, y: startY, w: 8, h: 3, fill: { color: "F1F5F9" }, line: { color: "94A3B8", width: 2, dashType: 'dash' } });
                 sld.addText(item, { x: 1, y: startY + 1.2, w: 8, align: 'center', fontSize: 12, color: "64748B" });
                 startY += 3.2;
             }
             // Standard Text Bullet
             else {
                // Check pagination
                if (startY > MAX_Y) {
                    sld = pres.addSlide();
                    sld.addShape(pres.ShapeType.rect, { x: 0, y: 0, w: '100%', h: 0.8, fill: { color: "0F172A" } });
                    sld.addText(`${s.title} (Cont.)`, { x: 0.5, y: 0.25, fontSize: 24, color: "FFFFFF", bold: true });
                    startY = 1.2;
                }

                if (!item.startsWith("Table:")) { // We handle tables separately above
                    sld.addText(item, { x: 0.5, y: startY, w: '90%', fontSize: 14, color: "334155", bullet: true });
                    startY += 0.5;
                }
             }
        }
    }

    pres.writeFile({ fileName: `presentation_${activeReview}.pptx` });
  };


  const ReviewNav = () => (
    <div className="flex space-x-6 mb-8 border-b border-slate-700 overflow-x-auto">
       <button onClick={() => setActiveReview('review1')} className={`pb-3 px-4 font-medium transition-colors border-b-2 whitespace-nowrap ${activeReview === 'review1' ? 'border-blue-500 text-white' : 'border-transparent text-slate-400 hover:text-slate-200'}`}>Review I</button>
       <button onClick={() => setActiveReview('review2')} className={`pb-3 px-4 font-medium transition-colors border-b-2 whitespace-nowrap ${activeReview === 'review2' ? 'border-blue-500 text-white' : 'border-transparent text-slate-400 hover:text-slate-200'}`}>Review II</button>
       <button onClick={() => setActiveReview('review3')} className={`pb-3 px-4 font-medium transition-colors border-b-2 whitespace-nowrap ${activeReview === 'review3' ? 'border-blue-500 text-white' : 'border-transparent text-slate-400 hover:text-slate-200'}`}>Review III</button>
    </div>
  );

  const ProjectHeader = () => (
     <div className="bg-slate-800 border border-slate-700 rounded-xl p-8 mb-8 text-center shadow-lg">
        <h1 className="text-2xl md:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 mb-4">
          DARKNET AND MALICIOUS TRAFFIC DETECTION IN ENTERPRISE NETWORKS USING ML
        </h1>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8 text-left max-w-4xl mx-auto">
            <div className="bg-slate-900/50 p-6 rounded-xl border border-slate-700 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity">
                    <User className="w-24 h-24 text-purple-400" />
                </div>
                <div className="flex items-center gap-2 mb-4 relative z-10">
                    <div className="p-2 bg-purple-500/20 rounded-lg">
                        <User className="text-purple-400 h-5 w-5" />
                    </div>
                    <h3 className="font-bold text-slate-200">Project Guide</h3>
                </div>
                <div className="space-y-1 relative z-10">
                    <p className="text-slate-300">Name: <span className="text-white font-medium">Dr. K. Siva Kumar</span></p>
                    <p className="text-slate-400 text-sm">Qualification: MSc., M.C.A, M.Phil., Ph.D</p>
                    <p className="text-slate-400 text-sm">Designation: Associate Professor and Head</p>
                </div>
            </div>
            <div className="bg-slate-900/50 p-6 rounded-xl border border-slate-700 relative overflow-hidden group">
                 <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity">
                    <User className="w-24 h-24 text-blue-400" />
                </div>
                <div className="flex items-center gap-2 mb-4 relative z-10">
                     <div className="p-2 bg-blue-500/20 rounded-lg">
                        <User className="text-blue-400 h-5 w-5" />
                     </div>
                    <h3 className="font-bold text-slate-200">Student Details</h3>
                </div>
                <div className="space-y-1 relative z-10">
                    <p className="text-slate-300">Name: <span className="text-white font-medium">MADHANKUMAR.K</span></p>
                    <p className="text-slate-400 text-sm">Register No: 21MSCCS19</p>
                    <p className="text-slate-400 text-sm">Class: II –M.SC (CS)</p>
                </div>
            </div>
        </div>
     </div>
  );

  const ViewerOverlay = () => {
    if (!viewerMode) return null;

    const [currentSlide, setCurrentSlide] = useState(0);
    const slides = PPT_SLIDES[activeReview];
    const currentSlideData = slides[currentSlide];

    // Determine slide type
    const isTitleSlide = currentSlide === 0;
    const isDatabaseSlide = currentSlideData.title === 'Database Design';
    const isDiagramSlide = currentSlideData.items.some(i => i.includes('(Diagram'));

    return createPortal(
        <div className="fixed inset-0 z-[9999] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
            {viewerMode === 'report' ? (
                 <div className="bg-slate-900 border border-slate-700 w-full max-w-5xl h-[80vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden relative">
                    {/* Header */}
                    <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-950">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-blue-500/20 text-blue-400">
                                <FileText className="h-6 w-6" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-white">Project Report Document</h3>
                                <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">{activeReview}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <button 
                                onClick={handleDownloadPDF}
                                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-white transition-colors text-sm font-bold shadow-lg shadow-blue-900/20"
                            >
                                <Download className="h-4 w-4" /> Download PDF
                            </button>
                             <button 
                                onClick={() => setViewerMode(null)}
                                className="p-2 hover:bg-red-500/20 hover:text-red-500 text-slate-400 rounded-full transition-colors"
                            >
                                <X className="h-6 w-6" />
                            </button>
                        </div>
                    </div>
                    {/* Report Content */}
                    <div className="flex-1 overflow-auto bg-slate-900 relative">
                        <div className="p-8 md:p-12 max-w-3xl mx-auto bg-white text-slate-900 shadow-xl min-h-full">
                            <div className="mb-8 border-b-2 border-slate-200 pb-4">
                                <h1 className="text-3xl font-bold text-slate-900 mb-2">Project Review Report</h1>
                                <p className="text-slate-500">Generated for Academic Review Phase: {activeReview}</p>
                            </div>
                            <div className="prose prose-slate max-w-none whitespace-pre-line leading-relaxed font-serif">
                                {REVIEW_SCRIPTS[activeReview]}
                            </div>
                                <div className="mt-12 pt-8 border-t border-slate-200 flex justify-between text-sm text-slate-400">
                                <span>Confidential - Internal Review</span>
                                <span>Page 1 of 1</span>
                            </div>
                        </div>
                    </div>
                 </div>
            ) : (
                <div className="w-full max-w-6xl bg-slate-900 text-white rounded-xl shadow-2xl overflow-hidden flex flex-col h-[85vh]">
                    {/* PPT Header */}
                    <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-950">
                        <div className="flex items-center gap-2">
                            <Presentation className="text-orange-500 h-6 w-6" />
                            <h2 className="font-bold text-lg">Presentation: {activeReview.toUpperCase()} Review</h2>
                        </div>
                        <div className="flex gap-2">
                             {audioDownloadUrl && (
                                <a 
                                    href={audioDownloadUrl} 
                                    download={`project_explanation_${activeReview}.wav`}
                                    className="px-3 py-1.5 bg-slate-800 border border-slate-700 text-slate-300 rounded text-sm hover:bg-slate-700 flex items-center gap-2"
                                >
                                    <Download className="w-4 h-4"/> Audio
                                </a>
                            )}
                            <button onClick={handleDownloadPPTX} className="px-3 py-1.5 bg-orange-600 text-white rounded text-sm hover:bg-orange-700 flex items-center gap-2">
                                <Download className="w-4 h-4"/> Download PPTX
                            </button>
                            <button onClick={() => setViewerMode(null)} className="p-2 hover:bg-slate-800 rounded-full text-slate-400">
                                <X className="w-5 h-5"/>
                            </button>
                        </div>
                    </div>

                    <div className="flex-1 flex overflow-hidden">
                        {/* Slide Sidebar */}
                        <div className="w-48 bg-slate-950 border-r border-slate-800 overflow-y-auto hidden md:block">
                            {slides.map((slide, i) => (
                                <div 
                                    key={i} 
                                    onClick={() => setCurrentSlide(i)} 
                                    className={`p-4 border-b border-slate-900 cursor-pointer hover:bg-slate-900 transition-colors ${currentSlide === i ? 'bg-slate-900 border-l-4 border-l-orange-500' : 'border-l-4 border-l-transparent'}`}
                                >
                                    <p className="text-xs text-slate-500 mb-1 font-mono">Slide {i + 1}</p>
                                    <p className={`text-xs font-bold truncate ${currentSlide === i ? 'text-white' : 'text-slate-400'}`}>{slide.title}</p>
                                </div>
                            ))}
                        </div>

                        {/* Main Slide Area */}
                        <div className="flex-1 p-8 flex flex-col justify-center items-center bg-gradient-to-br from-slate-900 to-slate-800 relative">
                             {/* Slide Card */}
                             <div className="w-full max-w-4xl aspect-video bg-white text-slate-900 rounded-lg shadow-2xl p-8 flex flex-col relative overflow-hidden">
                                {/* Slide Design Decorators */}
                                <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-bl-full"></div>
                                <div className="absolute bottom-0 left-0 w-full h-2 bg-gradient-to-r from-blue-600 to-orange-500"></div>

                                {/* Slide Content Logic */}
                                <div className="flex-1 flex flex-col relative z-10">
                                    {isTitleSlide ? (
                                        <div className="h-full flex flex-col justify-center items-center text-center">
                                            <h1 className="text-4xl font-bold text-slate-900 mb-4 tracking-tight">Darknet and Malicious Traffic Detection</h1>
                                            <h2 className="text-xl text-blue-600 font-bold mb-8 uppercase tracking-widest">{activeReview} Review Phase</h2>
                                            <div className="text-slate-600 space-y-2 text-lg">
                                                <p><strong>Student:</strong> MADHANKUMAR.K (21MSCCS19)</p>
                                                <p><strong>Guide:</strong> Dr. K. Siva Kumar</p>
                                            </div>
                                        </div>
                                    ) : (
                                        <>
                                            <h2 className="text-3xl font-bold text-slate-800 mb-6 border-b-2 border-orange-500/50 pb-2 inline-block w-full">
                                                {currentSlideData.title}
                                            </h2>
                                            
                                            <div className="space-y-4 overflow-y-auto flex-1 pr-2 custom-scrollbar-light">
                                                {isDatabaseSlide ? (
                                                    <div className="grid grid-cols-1 gap-6">
                                                        {DB_SCHEMA.map((t, idx) => (
                                                            <div key={idx} className="bg-slate-5 rounded border border-slate-200 p-3">
                                                                <h4 className="font-bold text-blue-700 mb-2 border-b border-slate-200 pb-1 flex items-center gap-2">
                                                                    <Database className="h-4 w-4" /> {t.tableName}
                                                                </h4>
                                                                <table className="w-full text-xs text-left">
                                                                    <thead className="bg-slate-100 text-slate-600">
                                                                        <tr><th className="p-1">Field</th><th className="p-1">Type</th></tr>
                                                                    </thead>
                                                                    <tbody>
                                                                        {t.fields.map((f, fidx) => (
                                                                            <tr key={fidx} className="border-b border-slate-100 last:border-0">
                                                                                <td className="p-1 font-mono text-slate-700">{f.name}</td>
                                                                                <td className="p-1 text-purple-600">{f.type}</td>
                                                                            </tr>
                                                                        ))}
                                                                    </tbody>
                                                                </table>
                                                            </div>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <ul className="space-y-4">
                                                        {currentSlideData.items.map((item, idx) => (
                                                            <li key={idx} className="flex items-start gap-3">
                                                                <div className="mt-2 w-2 h-2 bg-orange-500 rounded-full flex-shrink-0"></div>
                                                                <p className="text-xl text-slate-700 leading-relaxed font-medium">
                                                                    {item}
                                                                </p>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                )}
                                                
                                                {isDiagramSlide && (
                                                     <div className="mt-4 border-2 border-dashed border-slate-300 rounded-xl p-8 bg-slate-50 flex items-center justify-center">
                                                        <div className="text-center">
                                                            <BrainCircuit className="h-12 w-12 text-slate-300 mx-auto mb-2" />
                                                            <p className="text-slate-500 italic">Architecture Diagram Placeholder</p>
                                                            <p className="text-xs text-slate-400">Captured dynamically during export</p>
                                                        </div>
                                                     </div>
                                                )}
                                            </div>
                                        </>
                                    )}
                                </div>

                                {/* Slide Footer */}
                                <div className="mt-auto flex justify-between items-end pt-6 text-[10px] text-slate-400 uppercase tracking-widest font-bold border-t border-slate-100">
                                    <span>DarknetGuard Project</span>
                                    <span>{new Date().toLocaleDateString()}</span>
                                    <span>{currentSlide + 1} / {slides.length}</span>
                                </div>
                             </div>

                             {/* Floating Controls */}
                             <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-6 bg-slate-950/90 p-3 rounded-full border border-slate-700 shadow-2xl backdrop-blur-md">
                                <button 
                                    onClick={() => setCurrentSlide(Math.max(0, currentSlide - 1))} 
                                    className="p-2 hover:bg-slate-800 rounded-full disabled:opacity-30 disabled:hover:bg-transparent text-white transition-colors"
                                    disabled={currentSlide === 0}
                                >
                                    <ChevronLeft className="h-6 w-6"/>
                                </button>
                                <span className="text-sm font-mono text-white w-16 text-center font-bold">{currentSlide + 1} / {slides.length}</span>
                                <button 
                                    onClick={() => setCurrentSlide(Math.min(slides.length - 1, currentSlide + 1))} 
                                    className="p-2 hover:bg-slate-800 rounded-full disabled:opacity-30 disabled:hover:bg-transparent text-white transition-colors"
                                    disabled={currentSlide === slides.length - 1}
                                >
                                    <ChevronRight className="h-6 w-6"/>
                                </button>
                             </div>
                        </div>
                    </div>
                </div>
            )}
        </div>,
        document.body
    );
  };

  const ReviewActionsBar = () => {
    const reviewTitles = {
        review1: "Phase 1: Project Scoping & Survey",
        review2: "Phase 2: System Design & Architecture",
        review3: "Phase 3: Implementation & Results"
    };

    return (
      <div className="flex flex-col lg:flex-row items-center justify-between gap-0 mb-8 bg-slate-900/50 rounded-xl border border-slate-800 animate-fade-in overflow-hidden shadow-xl">
        
        {/* Left Section: Language & Active Review */}
        <div className="flex items-center h-14 divide-x divide-slate-800 w-full lg:w-auto border-b lg:border-b-0 border-slate-800">
             <div className="px-4 flex items-center gap-2 h-full bg-slate-950/30">
                 <Globe className="h-4 w-4 text-slate-400" />
                 <select 
                     value={language} 
                     onChange={(e) => { 
                         setLanguage(e.target.value); 
                         if (sourceNodeRef.current) {
                            sourceNodeRef.current.stop();
                            sourceNodeRef.current = null;
                        }
                        setIsPlaying(false);
                        setAudioDownloadUrl(null); 
                        setTranscript(null);
                     }} 
                     className="bg-transparent text-sm text-slate-200 outline-none cursor-pointer w-24 appearance-none font-medium"
                 >
                     {LANGUAGES.map(lang => <option key={lang} value={lang} className="bg-slate-800">{lang}</option>)}
                 </select>
             </div>
             
             <div className="px-4 flex items-center gap-3 h-full flex-1">
                 <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider hidden sm:inline-block">Active Review</span>
                 <div className="h-4 w-px bg-slate-700 hidden sm:block"></div>
                 <span className="text-sm font-bold text-slate-100 whitespace-nowrap">{reviewTitles[activeReview]}</span>
             </div>
        </div>

        {/* Center/Right Section: Actions */}
        <div className="flex items-center h-14 divide-x divide-slate-800 w-full lg:w-auto">
            {/* Download Audio/Script Buttons (Only when generated) */}
            {audioDownloadUrl && transcript && (
              <>
                 <a 
                    href={audioDownloadUrl} 
                    download={`project_explanation_${activeReview}.wav`}
                    className="flex-1 lg:flex-none px-4 flex items-center justify-center gap-2 h-full text-green-400 hover:bg-green-900/20 transition-colors text-xs font-medium border-l border-slate-800"
                 >
                    <Download className="w-3 h-3" /> Audio
                 </a>
                 <button 
                    onClick={handleDownloadTranscript} 
                    className="flex-1 lg:flex-none px-4 flex items-center justify-center gap-2 h-full text-slate-300 hover:text-white hover:bg-slate-800/50 transition-colors text-xs font-medium"
                 >
                    <FileJson className="w-3 h-3" /> Transcript
                 </button>
              </>
            )}

            <button 
                onClick={() => setViewerMode('report')} 
                className="flex-1 lg:flex-none px-6 flex items-center justify-center gap-2 h-full text-slate-400 hover:text-cyan-400 hover:bg-slate-800/50 transition-colors text-sm font-medium border-l border-slate-800"
            >
                <FileText className="w-4 h-4" />
                <span className="hidden sm:inline">Report</span>
                <span className="sm:hidden">PDF</span>
            </button>

            <button 
                onClick={() => setViewerMode('ppt')} 
                className="flex-1 lg:flex-none px-6 flex items-center justify-center gap-2 h-full text-slate-400 hover:text-purple-400 hover:bg-slate-800/50 transition-colors text-sm font-medium"
            >
                <Presentation className="w-4 h-4" />
                <span className="hidden sm:inline">PPT</span>
                <span className="sm:hidden">PPT</span>
            </button>

            <button 
                onClick={handleExplainProject}
                disabled={isProcessing}
                className={`flex-none px-6 flex items-center justify-center gap-2 h-full transition-all font-medium text-sm min-w-[140px] ${
                    isPlaying ? 'bg-red-500 text-white hover:bg-red-600' : 'bg-green-600 text-white hover:bg-green-500'
                }`}
            >
                {isProcessing ? <Loader2 className="h-4 w-4 animate-spin" /> : isPlaying ? <StopCircle className="h-4 w-4 fill-current" /> : <PlayCircle className="h-4 w-4 fill-current" />}
                {isPlaying ? 'Stop Audio' : 'Play Audio'}
            </button>
        </div>
    </div>
    );
  };

  const Synopsis = () => (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 mb-8 shadow-sm">
        <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <FileText className="text-cyan-400 h-5 w-5" /> Synopsis / Abstract
        </h3>
        <p className="text-slate-400 leading-relaxed text-justify">
            Traditional enterprise security often misses stealthy threats that communicate with unused IP ranges (darknet) or perform low-and-slow outbound communication. This project builds an ML-based system that analyzes NetFlow and firewall logs to detect darknet connections, scanning behavior, malware command-and-control, and data exfiltration attempts. By utilizing a hybrid detection engine combining signature-based heuristics and machine learning models, the system reduces false positives and provides actionable intelligence for SOC teams.
        </p>
    </div>
  );

  // Review 1 Components
  const Review1Content = () => (
      <div className="space-y-8 animate-fade-in">
          <ProjectHeader />
          <ReviewActionsBar />
          
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm">
              <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <Building className="text-orange-400 h-5 w-5" /> Company Profile
              </h3>
              <div className="flex flex-col md:flex-row gap-6">
                <div className="flex-1">
                    <p className="text-xl text-slate-200 mb-2 font-bold">Creativynx</p>
                    <p className="text-slate-400 leading-relaxed text-justify">
                        Creativynx is a technology solutions provider specializing in cybersecurity, machine learning applications, and network analytics. They develop intelligent systems that enhance organizational security posture through automated threat detection. Their expertise in network security and data science was pivotal in guiding this project's practical implementation and ensuring industry relevance.
                    </p>
                </div>
                <div className="w-full md:w-1/3 bg-slate-950 rounded-lg border border-slate-800 p-4 flex items-center justify-center">
                    <span className="text-slate-600 font-bold text-lg">LOGO</span>
                </div>
              </div>
          </div>

          <Synopsis />

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm">
              <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <Layers className="text-green-400 h-5 w-5" /> Project Phases
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {PHASES.map((phase) => (
                    <div key={phase.id} className="bg-slate-800/50 p-4 rounded-lg border border-slate-700 hover:border-green-500/30 transition-colors">
                        <div className="text-xs font-bold text-slate-500 uppercase mb-1">Phase {phase.id}</div>
                        <h4 className="font-bold text-slate-200">{phase.title}</h4>
                        <p className="text-sm text-slate-400 mt-2">{phase.desc}</p>
                    </div>
                  ))}
              </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm">
              <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <Monitor className="text-blue-400 h-5 w-5" /> Hardware & Software Requirements
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="bg-slate-800/30 p-5 rounded-xl border border-slate-800">
                      <h4 className="font-bold text-slate-300 mb-3 border-b border-slate-700 pb-2 flex items-center gap-2">
                          <Cpu className="h-4 w-4" /> Hardware Specification
                      </h4>
                      <ul className="space-y-3 text-sm text-slate-400">
                          <li className="flex justify-between items-center bg-slate-900/50 p-2 rounded"><span>Processor</span> <span className="text-slate-200 font-mono">Intel Core i5 / AMD Ryzen 5</span></li>
                          <li className="flex justify-between items-center bg-slate-900/50 p-2 rounded"><span>RAM</span> <span className="text-slate-200 font-mono">16 GB (Min 8 GB)</span></li>
                          <li className="flex justify-between items-center bg-slate-900/50 p-2 rounded"><span>Storage</span> <span className="text-slate-200 font-mono">512 GB SSD</span></li>
                          <li className="flex justify-between items-center bg-slate-900/50 p-2 rounded"><span>Network</span> <span className="text-slate-200 font-mono">Gigabit Adapter</span></li>
                      </ul>
                  </div>
                  <div className="bg-slate-800/30 p-5 rounded-xl border border-slate-800">
                      <h4 className="font-bold text-slate-300 mb-3 border-b border-slate-700 pb-2 flex items-center gap-2">
                         <FileText className="h-4 w-4" /> Software Specification
                      </h4>
                      <ul className="space-y-3 text-sm text-slate-400">
                          <li className="flex justify-between items-center bg-slate-900/50 p-2 rounded"><span>OS</span> <span className="text-slate-200 font-mono">Ubuntu 20.04 / Windows 10</span></li>
                          <li className="flex justify-between items-center bg-slate-900/50 p-2 rounded"><span>Language</span> <span className="text-slate-200 font-mono">Python 3.9+, Node.js</span></li>
                          <li className="flex justify-between items-center bg-slate-900/50 p-2 rounded"><span>Database</span> <span className="text-slate-200 font-mono">PostgreSQL, Elasticsearch</span></li>
                          <li className="flex justify-between items-center bg-slate-900/50 p-2 rounded"><span>Tools</span> <span className="text-slate-200 font-mono">VS Code, Docker, Git</span></li>
                      </ul>
                  </div>
              </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm">
                  <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                      <CheckCircle className="text-slate-500 h-5 w-5" /> Existing System Study
                  </h3>
                  <p className="text-slate-400 text-sm leading-relaxed mb-4 text-justify">
                      Current enterprise security relies heavily on Signature-based Intrusion Detection Systems (IDS) and perimeter firewalls. While effective against known threats, they suffer from significant limitations:
                  </p>
                  <ul className="space-y-2 text-sm text-slate-400">
                      <li className="flex items-start gap-2"><div className="w-1.5 h-1.5 mt-1.5 bg-red-500 rounded-full shrink-0"></div>Inability to detect Zero-day attacks (unknown signatures).</li>
                      <li className="flex items-start gap-2"><div className="w-1.5 h-1.5 mt-1.5 bg-red-500 rounded-full shrink-0"></div>High "Alert Fatigue" due to excessive false positives.</li>
                      <li className="flex items-start gap-2"><div className="w-1.5 h-1.5 mt-1.5 bg-red-500 rounded-full shrink-0"></div>Darknet Blind Spots: Often ignore traffic to unused internal IPs.</li>
                  </ul>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm border-t-4 border-t-purple-500">
                  <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                      <BrainCircuit className="text-purple-500 h-5 w-5" /> Proposed System Study
                  </h3>
                  <p className="text-slate-400 text-sm leading-relaxed mb-4 text-justify">
                      The proposed system introduces an ML-driven Analytics Layer that sits above existing collectors. It proactively identifies threats by analyzing behavior rather than just signatures.
                  </p>
                  <ul className="space-y-2 text-sm text-slate-400">
                      <li className="flex items-start gap-2"><div className="w-1.5 h-1.5 mt-1.5 bg-green-500 rounded-full shrink-0"></div><strong>Hybrid Engine:</strong> Combines rules for speed and ML for complex patterns.</li>
                      <li className="flex items-start gap-2"><div className="w-1.5 h-1.5 mt-1.5 bg-green-500 rounded-full shrink-0"></div><strong>Darknet Monitoring:</strong> Specifically targets reconnaissance scans.</li>
                      <li className="flex items-start gap-2"><div className="w-1.5 h-1.5 mt-1.5 bg-green-500 rounded-full shrink-0"></div><strong>Automated Scoring:</strong> Prioritizes alerts with risk scores.</li>
                  </ul>
              </div>
          </div>
      </div>
  );

  // Review 2 Components
  const Review2Content = () => (
      <div className="space-y-8 animate-fade-in">
          <ProjectHeader />
          <ReviewActionsBar />
          
          <Synopsis />

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm">
             <div id="arch-diagram-node">
               <ArchitectureDiagram />
             </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm">
              <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <Database className="text-yellow-400 h-5 w-5" /> Database Design (Schema)
              </h3>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {DB_SCHEMA.map((table, idx) => (
                      <div key={idx} className="bg-slate-800/50 rounded-xl border border-slate-700 overflow-hidden">
                          <div className="bg-slate-800 px-4 py-3 border-b border-slate-700 flex justify-between items-center">
                              <h4 className="font-bold text-slate-200 font-mono text-sm">{table.tableName}</h4>
                              <span className="text-[10px] bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded border border-blue-500/30">{table.fields.length} Fields</span>
                          </div>
                          <div className="p-4 space-y-3">
                              {table.fields.slice(0, 5).map((field, fIdx) => (
                                  <div key={fIdx} className="flex justify-between text-xs">
                                      <span className="text-slate-300 font-mono">{field.name}</span>
                                      <span className="text-slate-500">{field.type}</span>
                                  </div>
                              ))}
                              {table.fields.length > 5 && (
                                  <div className="text-center pt-2 text-xs text-slate-500 italic">
                                      + {table.fields.length - 5} more fields...
                                  </div>
                              )}
                          </div>
                      </div>
                  ))}
              </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm">
                  <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                      <Layout className="text-purple-400 h-5 w-5" /> Module 1: Security Dashboard
                  </h3>
                  <p className="text-slate-400 text-sm leading-relaxed mb-4 text-justify">
                      The centralized command center for security analysts. It provides a high-level situational awareness by aggregating data from all sensors.
                  </p>
                  <ul className="space-y-2 text-sm text-slate-400">
                      <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-purple-500 rounded-full"></div>Real-time threat volume metrics.</li>
                      <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-purple-500 rounded-full"></div>Categorization of alerts by severity.</li>
                      <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-purple-500 rounded-full"></div>Identification of top infected hosts.</li>
                  </ul>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm">
                  <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                      <Activity className="text-green-400 h-5 w-5" /> Module 2: Live Monitor
                  </h3>
                  <p className="text-slate-400 text-sm leading-relaxed mb-4 text-justify">
                      A scrolling, real-time feed of network connections as they happen. Designed for "eyes-on-glass" monitoring during active incidents.
                  </p>
                  <ul className="space-y-2 text-sm text-slate-400">
                      <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>Instant visibility into outbound flows.</li>
                      <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>Color-coded risk scores for quick triage.</li>
                      <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>Filtering by IP, Country, or Protocol.</li>
                  </ul>
              </div>
          </div>
      </div>
  );

  // Review 3 Components
  const Review3Content = () => (
      <div className="space-y-8 animate-fade-in">
          <ProjectHeader />
          <ReviewActionsBar />
          
          <Synopsis />
          
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm">
               <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <Layers className="text-blue-400 h-5 w-5" /> System Implementation
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-slate-800/30 p-5 rounded-xl border border-slate-800">
                      <h4 className="font-bold text-slate-200 mb-2 flex items-center gap-2">
                          <Server className="h-4 w-4 text-green-400" /> Backend (FastAPI)
                      </h4>
                      <p className="text-sm text-slate-400 leading-relaxed">
                          Implemented asynchronous REST endpoints to handle high-throughput log ingestion without blocking. Used Pydantic for data validation.
                      </p>
                  </div>
                  <div className="bg-slate-800/30 p-5 rounded-xl border border-slate-800">
                      <h4 className="font-bold text-slate-200 mb-2 flex items-center gap-2">
                          <BrainCircuit className="h-4 w-4 text-purple-400" /> ML Engine
                      </h4>
                      <p className="text-sm text-slate-400 leading-relaxed">
                          Trained a Random Forest classifier on the CICIDS2017 dataset. Achieved 94% accuracy in distinguishing benign traffic from botnet/darknet flows.
                      </p>
                  </div>
                  <div className="bg-slate-800/30 p-5 rounded-xl border border-slate-800">
                      <h4 className="font-bold text-slate-200 mb-2 flex items-center gap-2">
                          <Layout className="h-4 w-4 text-cyan-400" /> Frontend (React)
                      </h4>
                      <p className="text-sm text-slate-400 leading-relaxed">
                          Built a responsive Single Page Application (SPA) using React 18 and Tailwind CSS. Integrated Recharts for visualizing data trends.
                      </p>
                  </div>
              </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm">
               <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <CheckCircle className="text-green-500 h-5 w-5" /> Testing & Validation
              </h3>
              <div className="space-y-4">
                  <div className="flex items-start gap-4 p-4 bg-slate-800/50 rounded-lg border border-slate-700">
                      <div className="mt-1 p-2 bg-green-500/10 rounded-lg text-green-400 font-bold text-xs">TEST 01</div>
                      <div>
                          <h4 className="text-slate-200 font-bold text-sm">System Testing (Attack Simulation)</h4>
                          <p className="text-slate-400 text-sm mt-1">
                              Used <code className="bg-slate-900 px-1 rounded text-slate-300">tcpreplay</code> to inject malicious PCAP files into the network interface. The system successfully detected 98% of the replayed attacks within 2 seconds.
                          </p>
                      </div>
                  </div>
                  <div className="flex items-start gap-4 p-4 bg-slate-800/50 rounded-lg border border-slate-700">
                      <div className="mt-1 p-2 bg-blue-500/10 rounded-lg text-blue-400 font-bold text-xs">TEST 02</div>
                      <div>
                          <h4 className="text-slate-200 font-bold text-sm">Performance / Load Testing</h4>
                          <p className="text-slate-400 text-sm mt-1">
                              Simulated a flood of 500 requests/second. The FastAPI backend maintained an average latency of &lt;50ms, proving resilience against traffic spikes.
                          </p>
                      </div>
                  </div>
              </div>
          </div>

           <div className="bg-gradient-to-r from-blue-900/40 to-slate-900 border border-blue-500/30 rounded-xl p-8 text-center shadow-lg">
               <h3 className="text-2xl font-bold text-white mb-2">Conclusion</h3>
               <p className="text-slate-300 max-w-3xl mx-auto leading-relaxed">
                   The project successfully demonstrates that a Hybrid Detection Engine significantly improves threat visibility in enterprise networks. By correlating ML-based anomaly scores with static signatures, we achieved a low false-positive rate while effectively detecting stealthy darknet activities.
               </p>
               <div className="flex justify-center gap-4 mt-6">
                   <div className="flex flex-col items-center">
                       <span className="text-3xl font-bold text-green-400">94%</span>
                       <span className="text-xs text-slate-500 uppercase tracking-widest mt-1">Detection Accuracy</span>
                   </div>
                   <div className="w-px bg-slate-700 h-12"></div>
                   <div className="flex flex-col items-center">
                       <span className="text-3xl font-bold text-blue-400">&lt;2s</span>
                       <span className="text-xs text-slate-500 uppercase tracking-widest mt-1">Response Time</span>
                   </div>
               </div>
           </div>
      </div>
  );

  return (
      <div className="max-w-6xl mx-auto pb-12 px-2">
          {/* Main Controls - Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
              <div>
                  <h2 className="text-2xl font-bold text-white">Project Documentation</h2>
                  <p className="text-slate-400 text-sm mt-1">Academic & Technical Reference</p>
              </div>
          </div>

          <ReviewNav />

          {activeReview === 'review1' && <Review1Content />}
          {activeReview === 'review2' && <Review2Content />}
          {activeReview === 'review3' && <Review3Content />}

          <ViewerOverlay />
      </div>
  );
};

export default About;
