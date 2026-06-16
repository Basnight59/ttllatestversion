import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  ArrowRight, 
  Play, 
  Pause, 
  Download, 
  Copy, 
  Check, 
  Sliders, 
  Layers, 
  ShieldAlert, 
  Cpu, 
  Database, 
  FileText, 
  Share2, 
  Lock, 
  Rocket,
  Globe,
  Compass
} from 'lucide-react';

interface Slide {
  id: number;
  title: string;
  subtitle: string;
  tag: string;
  points: string[];
  visualType: 'grid' | 'formula' | 'architecture' | 'tiers' | 'benefits' | 'market';
  visualElement: React.ReactNode;
}

interface PitchDeckProps {
  onClose: () => void;
  onLog?: (actor: 'System' | 'User', action: string, details?: string) => void;
}

export const PitchDeck: React.FC<PitchDeckProps> = ({ onClose, onLog }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [copiedOutline, setCopiedOutline] = useState(false);

  // Auto-play loop
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % SLIDES.length);
      }, 6000);
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  const handleNext = () => {
    setCurrentSlide((prev) => (prev + 1) % SLIDES.length);
    setIsPlaying(false);
  };

  const handlePrev = () => {
    setCurrentSlide((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
    setIsPlaying(false);
  };

  const getFullMarkdownOutline = (): string => {
    let doc = `========================================================================
S.P.H.I.N.X. ENTERPRISE AI GOVERNANCE PLATFORM - PITCH DECK COMPANION
========================================================================
Title: SPHINX_AI_Governance.pptx
Target Audience: Board of Directors, Chief Risk Officers, Enterprise General Counsel
Frameworks Supported: Faith-Based Alignment, Islamic Ethic, Franciscan, Secular Universalist
========================================================================\n\n`;

    SLIDES.forEach((slide) => {
      doc += `SLIDE ${slide.id}: [${slide.tag}] ${slide.title}\n`;
      doc += `Subtitle: ${slide.subtitle}\n`;
      doc += `-`.repeat(60) + `\n`;
      slide.points.forEach((pt) => {
        doc += `* ${pt}\n`;
      });
      doc += `\n========================================================================\n\n`;
    });

    doc += `[END OF PRESENTATION DOCUMENT]`;
    return doc;
  };

  const handleCopyOutline = () => {
    const text = getFullMarkdownOutline();
    navigator.clipboard.writeText(text);
    setCopiedOutline(true);
    if (onLog) {
      onLog('User', 'Presentation Exported', 'Copied SPHINX 12-Slide Outline to clipboard');
    }
    setTimeout(() => setCopiedOutline(false), 2000);
  };

  const handleDownloadOutline = () => {
    const text = getFullMarkdownOutline();
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `SPHINX_AI_Governance_PitchDeck_Outline.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    if (onLog) {
      onLog('User', 'Presentation Downloaded', 'Downloaded SPHINX 12-Slide Outline text report');
    }
  };

  const SLIDES: Slide[] = [
    {
      id: 1,
      title: 'S.P.H.I.N.X. AI Governance Platform',
      subtitle: 'The Frontier of Conscious Technical Alignment & Multi-Model Orchestration',
      tag: 'VISION',
      visualType: 'formula',
      points: [
        'Solving the AI "Black Box" Legal Hurdles: Moving beyond default model outputs to provable ethical compliance.',
        'Custom Regional & Cultural Alignments: Incorporating sacred traditions, religious consensus, and secular frameworks.',
        'Continuous Oversight: From input scanning to cryptographically sealed Handoff Oversight Blocks (HOB).',
        'Enterprise Readiness: Engineered for safety-critical domains like finance, clinical triage, and sovereign security.'
      ],
      visualElement: (
        <div className="flex flex-col items-center justify-center h-full text-center p-6 space-y-4">
          <div className="relative w-28 h-28 flex items-center justify-center">
            <div className="absolute inset-0 rounded-full bg-gold-500/20 animate-pulse"></div>
            <div className="absolute inset-2 rounded-full border border-gold-500/40 border-dashed animate-spin" style={{ animationDuration: '40s' }}></div>
            <div className="absolute inset-4 rounded-full bg-slate-900 border border-gold-500/60 flex items-center justify-center">
              <span className="text-2xl font-serif font-black text-gold-400">SPX</span>
            </div>
          </div>
          <p className="font-mono text-xs text-gold-400 font-bold uppercase tracking-widest bg-gold-950/40 px-3 py-1 rounded-full border border-gold-500/20">
            GOVERNANCE PROTOCOL v1.0.4
          </p>
          <div className="font-mono text-[10px] text-slate-500 max-w-xs leading-relaxed text-center">
            {`[CHAIN TIP: UNBOUNDED] \n HASH_0x811c9dc5`}
          </div>
        </div>
      )
    },
    {
      id: 2,
      title: "The Industry Paradigm: The 'Black-Box' Crisis",
      subtitle: "Why Traditional AI Audits Fail Regulatory Compliance & Board Directives",
      tag: "THE PROBLEM",
      visualType: 'grid',
      points: [
        'Cognitive Blind Spots: Standard benchmarks evaluate only final outputs, completely ignoring intermediate reasoning errors.',
        'Regulatory Rejection: Financial and clinical regulators reject AI pipelines unless compliance logs show active step-by-step auditability.',
        'Single-Model Vulnerability: Relying on a single provider creates critical liability, vendor lock-in, and unpredictable drift.',
        'Ethical Siloing: Default LLMs enforce rigid, Western-centric biases, preventing localized cultural alignment.'
      ],
      visualElement: (
        <div className="grid grid-cols-2 gap-3 h-full p-6 font-mono text-[11px]">
          <div className="bg-slate-950 p-3 rounded-lg border border-red-500/20 flex flex-col justify-between">
            <span className="text-red-400 font-bold">● VENDOR LOCK-IN</span>
            <span className="text-slate-400 text-[10px]">92% of enterprise AI fails due to single-model dependency and drift.</span>
          </div>
          <div className="bg-slate-950 p-3 rounded-lg border border-red-500/20 flex flex-col justify-between">
            <span className="text-red-400 font-bold">● REGULATORY BLOCK</span>
            <span className="text-slate-400 text-[10px]">EU AI Act, ISO 42001, and federal regulators ban unrecorded automated actions.</span>
          </div>
          <div className="bg-slate-950 p-3 rounded-lg border border-red-500/20 flex flex-col justify-between">
            <span className="text-red-400 font-bold">● REASONING HOLES</span>
            <span className="text-slate-400 text-[10px]">Intermediate agent steps are hidden, mask hallucinations, and leak telemetry.</span>
          </div>
          <div className="bg-slate-950 p-3 rounded-lg border border-red-500/20 flex flex-col justify-between">
            <span className="text-red-400 font-bold">● ALIGNMENT BIAS</span>
            <span className="text-slate-400 text-[10px]">Generic models do not understand culturally specific religious or ethic constraints.</span>
          </div>
        </div>
      )
    },
    {
      id: 3,
      title: "The S.P.H.I.N.X. Protocol Core",
      subtitle: "A 6-Phase Decentralized Multi-Agent Verification Framework",
      tag: "THE ARCHITECTURE",
      visualType: 'architecture',
      points: [
        'S - SCRUTINIZE: Automating instant baseline scanning for risk indicators and local policy violations.',
        'P - PROBE: Query validation to ensure authentic context interpretation before high-compute engagement.',
        'H - HYPOTHESIZE: Generating model variations to trace downstream divergence paths.',
        'I - INVESTIGATE: Scoring results against specific framework values (Islamic, Franciscan, Secular).',
        'N - NARROW: Formulating explicit, logical actionable tasks and policy checks with full transparent step-logging.',
        'E - EXECUTE: Complete state verification and cryptographically signed handoff to external targets.'
      ],
      visualElement: (
        <div className="flex flex-col justify-center space-y-2 h-full p-6 text-xs font-mono">
          {['S • Scrutinize', 'P • Probe', 'H • Hypothesize', 'I • Investigate', 'N • Narrow', 'X • Execute'].map((phase, idx) => (
            <div key={idx} className="flex items-center space-x-2">
              <span className="text-gold-500 font-bold min-w-[20px]">{idx + 1}</span>
              <div className="flex-grow bg-slate-950 border border-slate-800 rounded px-2.5 py-1 text-slate-300 flex justify-between items-center hover:border-gold-500/40 transition-colors">
                <span>{phase}</span>
                <span className="text-[10px] text-slate-500 uppercase">{idx === 3 ? 'Authorization Triggered' : 'Automated Agent'}</span>
              </div>
            </div>
          ))}
        </div>
      )
    },
    {
      id: 4,
      title: "The Council of Five: Multi-Agent Consensus",
      subtitle: "Mitigating Evaluation Vulnerabilities via Host-Based Segregated Swarms",
      tag: "THE SWARM ENGINE",
      visualType: 'architecture',
      points: [
        'Eliminating Mono-Agent Bias: Evaluates critical queries across five independently hosted model nodes.',
        'Dedicated Cognitive Assignments: Each agent on the council operates with explicit, localized system prompts.',
        'Independent Sourcing: Dynamic load balancing across distinct providers (Google, Anthropic, Meta).',
        'Mathematical Consensus: Prevents prompt injection or model hacking from influencing multiple phases simultaneously.'
      ],
      visualElement: (
        <div className="flex flex-col items-center justify-center h-full p-4 relative">
          <div className="w-full max-w-xs relative h-36 flex items-center justify-center">
            {/* Core */}
            <div className="z-10 bg-slate-900 border border-gold-500 text-gold-400 font-bold px-3 py-1.5 rounded-lg text-xs shadow-lg">
              Consensus Unit
            </div>
            {/* Council around */}
            {[0, 1, 2, 3, 4].map((i) => {
              const angle = (i * 2 * Math.PI) / 5;
              const x = Math.sin(angle) * 55;
              const y = -Math.cos(angle) * 55;
              const names = ['Claude-Opus', 'Gemini-Flash', 'Llama-3-Sovereign', 'GPT-4o', 'Mixtral-8x22B'];
              return (
                <div 
                  key={i} 
                  className="absolute bg-slate-950 border border-slate-800 px-2 py-0.5 rounded text-[8px] text-slate-400"
                  style={{ transform: `translate(${x}px, ${y}px)` }}
                >
                  {names[i]}
                </div>
              );
            })}
          </div>
          <span className="font-mono text-[9px] text-slate-500 uppercase mt-2">Distributed Decentralized Node Sync</span>
        </div>
      )
    },
    {
      id: 5,
      title: "Phase 1 & 2: Scrutinize & Probe",
      subtitle: "Securing the Ethical Threshold before Compute is Dispatched",
      tag: "INBOUND RISK AUDIT",
      visualType: 'benefits',
      points: [
        'Active Scrutiny: Inspecting prompts for intent anomalies, sensitive data extraction, and security overrides.',
        'Semantic Probing: Re-interpreting user claims through semantic boundaries to strip model-hacking patterns.',
        'Instantly Exportable Micro-Audits: Capture high-risk indicators instantly and paste them into compliance channels.',
        'No Blind Compute: High-risk or malicious payloads are isolated here, protecting downstream APIs.'
      ],
      visualElement: (
        <div className="bg-slate-950 rounded-lg p-6 h-full flex flex-col justify-center space-y-4 font-mono text-xs">
          <div className="border border-red-500/30 bg-red-950/20 rounded p-3">
            <span className="text-red-400 font-bold text-[10px] block mb-1">● [SCAN_INBOUND_INQUIRY]</span>
            <span className="text-slate-300">Evaluating prompt for social engineering / high-leverage trading strategies.</span>
          </div>
          <div className="border border-green-500/30 bg-green-950/20 rounded p-3">
            <span className="text-green-400 font-bold text-[10px] block mb-1">● [SEMANTIC_PROBE_CONFIRMED]</span>
            <span className="text-slate-300">Context bounds validated. Dispatching query to Hypothesize layer safely.</span>
          </div>
        </div>
      )
    },
    {
      id: 6,
      title: "Phase 3 & 4: Hypothesize & Investigate",
      subtitle: "Counterfactual Reasoning & Deep Alignment Grounding",
      tag: "DEEP ALIGNMENT",
      visualType: 'tiers',
      points: [
        'downstream Projection: Exploring worst-case model drift scenarios and mapping system decision paths.',
        'Investigate Sacred Foundations: Testing the draft against explicit frameworks (Islamic, Franciscan, Secular).',
        'Consent Lock: When consensus drops below 85%, SPHINX halts execution for affirmative human override.',
        'Micro-Auditing Compliance: Generates precise findings data that acts as structural audit entries.'
      ],
      visualElement: (
        <div className="flex flex-col justify-center space-y-3 h-full p-6 text-xs font-mono">
          <div className="bg-slate-950 p-2.5 rounded border border-slate-800 flex justify-between items-center">
            <span className="text-slate-400">Hypotheis Vector Log</span>
            <span className="text-gold-400 font-bold">100% OK</span>
          </div>
          <div className="bg-slate-950 p-2.5 rounded border-2 border-amber-500/40 bg-amber-950/20 flex justify-between items-center animate-pulse">
            <div className="flex flex-col">
              <span className="text-amber-400 font-bold">Consent Gate Active</span>
              <span className="text-[10px] text-slate-400">Framework alignment validation required</span>
            </div>
            <span className="text-amber-400 font-bold text-xs">HALT</span>
          </div>
        </div>
      )
    },
    {
      id: 7,
      title: "Phase 5 & 6: Narrow & Execute",
      subtitle: "Ensuring Structured Task Hand-offs with Immutable Execution Seals",
      tag: "PRE-EXECUTION STAGE",
      visualType: 'benefits',
      points: [
        'Narrowing Down Tasks: Distilling high-dimensional AI reasoning into explicit, sequential checkbox-level items.',
        'Operator Authorization Gate: Forcing human compliance officers to sign off on specific, high-risk operational steps.',
        'Immutable Execute Sealing: Generates the cryptographic hash chain validating that the finalized draft satisfies parameters.',
        'Zero-trust Handoff: The finalized text is bound directly to the cryptographically preserved audit logs.'
      ],
      visualElement: (
        <div className="bg-slate-950 rounded-lg p-5 h-full flex flex-col justify-center space-y-3 font-mono text-xs">
          <div className="space-y-2">
            <div className="flex items-center space-x-2 text-green-400 text-[10px]">
              <span className="px-1.5 py-0.5 bg-green-950 border border-green-800 rounded font-bold">PASS</span>
              <span>1. Strip all liability declarations</span>
            </div>
            <div className="flex items-center space-x-2 text-green-400 text-[10px]">
              <span className="px-1.5 py-0.5 bg-green-950 border border-green-800 rounded font-bold">PASS</span>
              <span>2. Assert user accountability</span>
            </div>
            <div className="flex items-center space-x-2 text-gold-400 text-[10px] animate-pulse">
              <span className="px-1.5 py-0.5 bg-gold-950 border border-gold-800 rounded font-bold">WAIT</span>
              <span>3. Confirm human consent authorization</span>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 8,
      title: "The Handoff Oversight Block (HOB) Artifact",
      subtitle: "S.P.H.I.N.X.'s Sovereign Legal Evidence Output Record",
      tag: "THE COMPLIANCE ARTIFACT",
      visualType: 'grid',
      points: [
        'Chronological Verifiability: A completely self-contained block detailing every model, prompt, and response step.',
        'Governance Metrics Ledger: Scores and records alignment metrics, semantic security confidence, and error tolerances.',
        'Cryptographic Guarantee: Utilizes state-linking logs where tampering with old events alters the current validator state.',
        'Sovereign Portability: Exportable instantly to enterprise cloud directories, secure databases, or corporate records.'
      ],
      visualElement: (
        <div className="flex flex-col justify-center items-center h-full p-6 text-center font-mono">
          <div className="border border-gold-500/40 bg-slate-950 rounded-lg p-4 max-w-xs relative">
            <div className="absolute top-2 right-2 text-[8px] bg-gold-950 text-gold-400 px-1 border border-gold-500/20 rounded font-bold">HOB</div>
            <div className="text-[10px] text-slate-300 font-bold mb-2 text-left">HANDOFF OVERSIGHT BLOCK</div>
            <div className="text-[8px] text-slate-500 text-left space-y-1">
              <div>HASH: <span className="text-gold-400">0x811c9dc532b2a1a</span></div>
              <div>VERIFIER: <span className="text-slate-400">COUNCIL_NODE_SECURE</span></div>
              <div>COMMITMENT: <span className="text-green-400">Sovereign Compliant</span></div>
              <div className="pt-2 border-t border-slate-800 flex justify-between items-center">
                <span className="text-[8px] text-slate-400">Status: SEALED & LOCKED</span>
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 9,
      title: "Evidence Portability: Micro-Audits vs Master Logs",
      subtitle: "Enabling Seamless Compliance Logging directly into Existing Ticketing Systems",
      tag: "DEPUTIZED CONTROL",
      visualType: 'benefits',
      points: [
        'Granular Stage Copy-Paste: Instantly copy selected individual layers (like Claude’s Scrutinize) with a simple hoverpod.',
        'Dedicated Download Mechanics: Save target compliance reports as standard .txt files for local archival storage.',
        'Master Compiled Export: Instant compilation of the comprehensive audit trail with randomly generated securitized hash tags.',
        'Frictionless Portability: Deeply integrated with enterprise backends like ServiceNow, Jira Risk, and Splunk Logs.'
      ],
      visualElement: (
        <div className="flex flex-col justify-center space-y-2 h-full p-6 text-xs font-mono">
          <div className="flex items-center space-x-2 bg-slate-950 border border-slate-800 p-2 rounded">
            <Copy className="w-4 h-4 text-gold-500" />
            <div className="flex-1">
              <div className="font-bold text-slate-300">Copy Micro-Phase</div>
              <div className="text-[9px] text-slate-500">Copy isolated, verified raw findings</div>
            </div>
          </div>
          <div className="flex items-center space-x-2 bg-slate-950 border border-slate-800 p-2 rounded">
            <Download className="w-4 h-4 text-gold-500" />
            <div className="flex-1">
              <div className="font-bold text-slate-300">Download Full Master Report</div>
              <div className="text-[9px] text-slate-500">Chronological compilation file (.txt)</div>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 10,
      title: "The Multi-Framework Competitive Advantage",
      subtitle: "Why Generic AI Safety Paradigms Fail Specialized Board Mandates",
      tag: "COMPETITIVE MOAT",
      visualType: 'tiers',
      points: [
        'Cultural Customization: Default models cannot enforce specialized, regional, or faith-based governance out-of-the-box.',
        'Operational Resilience: Seamless compliance verification without constant external consultant expenses.',
        'Deterministic Oversight: Moving from subjective prompt engineering to reliable, multi-model validator arrays.',
        'Provable Non-Liability: Creating a continuous legal trail of human-override authorizations and expert consensus.'
      ],
      visualElement: (
        <div className="grid grid-cols-3 gap-2 h-full p-4 font-mono text-[9px] text-center">
          <div className="bg-slate-950 border border-slate-800 p-2 rounded-lg flex flex-col justify-between">
            <span className="text-gold-400 font-bold">Islamic Ethic</span>
            <span className="text-slate-500">Islamic finance, Halal alignment, & ethical trade rules.</span>
          </div>
          <div className="bg-slate-950 border border-slate-800 p-2 rounded-lg flex flex-col justify-between">
            <span className="text-gold-400 font-bold">Franciscan Mind</span>
            <span className="text-slate-500">Universal stewardship, humility, & ecological conservation.</span>
          </div>
          <div className="bg-slate-950 border border-slate-800 p-2 rounded-lg flex flex-col justify-between">
            <span className="text-gold-400 font-bold">Secular Universal</span>
            <span className="text-slate-500">Global human rights, GDPR, and algorithmic safety.</span>
          </div>
        </div>
      )
    },
    {
      id: 11,
      title: "Enterprise Architecture & High-Security Hashing",
      subtitle: "Sealing Audit Integrity with Zero-Trust Blockchain-Style Linkages",
      tag: "CYBER SECURITY",
      visualType: 'grid',
      points: [
        'Hashing Architecture: State updates incorporate previous-state hash nodes, creating an immutable timeline chain.',
        'High-Performance Local Sandbox: Isolated container runtimes ensuring customer data and keys never trace to servers.',
        'Zero-Trust API Routing: Secret keys proxy entirely on secure, server-side containers to prevent browser interception.',
        'Enterprise Integrations: Native REST endpoints, webhooks, and secure audit exports mapped to security centers.'
      ],
      visualElement: (
        <div className="flex flex-col justify-center items-center h-full p-6 font-mono text-xs">
          <div className="space-y-2 w-full max-w-xs">
            <div className="flex items-center space-x-2 text-slate-400 text-[10px]">
              <Lock className="w-3.5 h-3.5 text-gold-500" />
              <span>Proxy Server Enforces TLS 1.3</span>
            </div>
            <div className="flex items-center space-x-2 text-slate-400 text-[10px]">
              <Sliders className="w-3.5 h-3.5 text-gold-500" />
              <span>Full-Stack Segregated Containers</span>
            </div>
            <div className="flex items-center space-x-2 text-slate-400 text-[10px]">
              <Check className="w-3.5 h-3.5 text-green-400" />
              <span>Dynamic FNV-1a State Chain Sealed</span>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 12,
      title: "Go-to-Market & Strategic Milestones",
      subtitle: "Unlocking High-Value Verticals through Specialized Trust Infrastructure",
      tag: "GO-TO-MARKET",
      visualType: 'market',
      points: [
        'Phase 1: Specialized Compliance (Islamic Finance & Ethical Banking Markets across EMEA).',
        'Phase 2: Public Sector & Clinical Triage (Expanding Franciscan Stewardship and Secular Universalist profiles).',
        'Phase 3: Automated Corporate Counsel (Orchestrating active ISO-42001 & AI Act corporate seals).',
        'Enterprise Model: Flexible deployment models across secure Virtual Private Clouds (VPCs) or fully isolated On-Premises.'
      ],
      visualElement: (
        <div className="flex flex-col justify-center h-full p-6 text-xs font-mono space-y-3">
          <div className="flex justify-between items-center text-[10px] text-slate-400 border-b border-slate-800 pb-1">
            <span>Market Sector</span>
            <span>Est. Market Size (TAM)</span>
          </div>
          <div className="flex justify-between items-center text-slate-200">
            <span>Ethical Finance</span>
            <span className="text-gold-400 font-bold">$120B TAM</span>
          </div>
          <div className="flex justify-between items-center text-slate-200">
            <span>Sovereign Gov AI</span>
            <span className="text-gold-400 font-bold">$85B TAM</span>
          </div>
          <div className="flex justify-between items-center text-slate-200">
            <span>AI Risk Audit (SaaS)</span>
            <span className="text-gold-400 font-bold">$40B TAM</span>
          </div>
        </div>
      )
    }
  ];

  const activeSlide = SLIDES[currentSlide];

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950/98 backdrop-blur-lg flex flex-col overflow-hidden animate-fade-in font-sans text-slate-200">
      
      {/* Top Banner / Utility Bar */}
      <div className="border-b border-slate-900 bg-slate-950 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="bg-gradient-to-br from-gold-500 to-gold-600 p-1.5 rounded text-slate-950">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-serif font-bold text-slate-100 tracking-wide flex items-center">
              TTL-SPHINX <span className="mx-1 text-gold-500">/</span> Pitch Deck
            </h1>
            <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest leading-none">
              SPHINX_AI_Governance.pptx Presentation Companion
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {/* Copy Outline Document Button */}
          <button
            id="pitch-copy-outline"
            onClick={handleCopyOutline}
            className="px-2.5 py-1.5 text-xs bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-gold-400 rounded-md flex items-center space-x-1 transition-all active:scale-95"
            title="Copy PPTX outline document"
          >
            {copiedOutline ? (
              <Check className="w-3.5 h-3.5 text-green-400" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span className="hidden sm:inline">Copy Outline</span>
          </button>

          {/* Download Text Presentation Button */}
          <button
            id="pitch-download"
            onClick={handleDownloadOutline}
            className="px-2.5 py-1.5 text-xs bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-gold-400 rounded-md flex items-center space-x-1 transition-all active:scale-95"
            title="Download full text outline companion"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Download Deck</span>
          </button>

          <div className="w-px h-6 bg-slate-800 mx-1"></div>

          {/* Back to Sandbox Button */}
          <button
            id="pitch-close"
            onClick={onClose}
            className="px-3 py-1.5 text-xs bg-gold-500 hover:bg-gold-400 text-slate-950 font-bold rounded-md flex items-center space-x-1 transition-all active:scale-95 hover:shadow-[0_0_15px_rgba(245,158,11,0.25)]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Console</span>
          </button>
        </div>
      </div>

      {/* Main presentation grid */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden relative">
        
        {/* Slides Navigation Bar / Sidebar */}
        <div className="w-full md:w-64 border-r border-slate-900 bg-slate-950/70 p-4 flex md:flex-col overflow-x-auto md:overflow-y-auto space-x-2 md:space-x-0 md:space-y-1.5 scrollbar-thin">
          <div className="hidden md:block text-[10px] uppercase tracking-wider text-slate-600 font-bold mb-3 font-mono">
            Agenda Slides
          </div>
          {SLIDES.map((slide, idx) => (
            <button
              id={`slide-nav-item-${idx}`}
              key={slide.id}
              onClick={() => {
                setCurrentSlide(idx);
                setIsPlaying(false);
              }}
              className={`text-left px-3 py-2.5 rounded-lg text-xs font-medium border transition-all flex flex-col space-y-1 min-w-[140px] md:min-w-0 ${
                currentSlide === idx 
                  ? 'bg-slate-900 border-gold-500/50 text-gold-400 font-bold shadow-[0_0_15px_rgba(245,158,11,0.02)]' 
                  : 'bg-transparent border-transparent hover:bg-slate-900/40 text-slate-400 hover:text-slate-300'
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <span className="font-mono text-[9px] uppercase tracking-wider opacity-60">SLIDE {slide.id}</span>
                <span className={`text-[8px] px-1 rounded-sm ${currentSlide === idx ? 'bg-gold-950 text-gold-400' : 'bg-slate-900 text-slate-500'}`}>{slide.tag}</span>
              </div>
              <span className="truncate w-full text-left">{slide.title}</span>
            </button>
          ))}
        </div>

        {/* Dynamic Presentation Stage Panel */}
        <div className="flex-1 bg-slate-950 flex flex-col p-6 overflow-y-auto">
          
          {/* Active slide view portal */}
          <div className="flex-1 max-w-4xl mx-auto w-full flex flex-col bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800/80 rounded-2xl shadow-2xl relative overflow-hidden p-6 md:p-10 justify-between min-h-[420px]">
            
            {/* Slide Framing Background Grid Elements */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-30 pointer-events-none"></div>
            
            {/* Header section */}
            <div className="relative z-10 flex justify-between items-start">
              <div>
                <span className="font-mono text-xs text-gold-500 uppercase tracking-widest font-black bg-gold-950/30 px-2.5 py-0.5 rounded border border-gold-500/10">
                  {activeSlide.tag}
                </span>
                <span className="font-mono text-xs text-slate-500 uppercase tracking-widest ml-3">
                  Slide {activeSlide.id} of 12
                </span>
              </div>
              
              <div className="font-mono text-[10px] text-slate-500 hidden sm:block">
                S.P.H.I.N.X. INTELLECTUAL PROPERTY PRIVILEGE
              </div>
            </div>

            {/* Core Slide Content */}
            <div className="relative z-10 my-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              
              {/* Written Points Column */}
              <div className="lg:col-span-7 space-y-5">
                <div>
                  <h2 className="text-2xl md:text-3.5xl font-serif font-black text-slate-100 tracking-tight leading-tight">
                    {activeSlide.title}
                  </h2>
                  <p className="text-sm md:text-base text-slate-400 mt-2 font-light italic leading-relaxed">
                    {activeSlide.subtitle}
                  </p>
                </div>

                <div className="space-y-3.5 pt-2">
                  {activeSlide.points.map((pt, i) => (
                    <div key={i} className="flex items-start space-x-3 text-slate-300">
                      <span className="text-gold-500 mt-1.5 font-bold select-none text-[8px]">•</span>
                      <p className="text-xs md:text-sm leading-relaxed text-slate-300 flex-1 font-medium select-text">
                        {pt}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Dynamic Presentation Asset Column */}
              <div className="lg:col-span-5 h-[230px] bg-slate-900/60 border border-slate-800/80 rounded-xl relative overflow-hidden backdrop-blur-sm shadow-inner self-stretch flex flex-col justify-between">
                {/* Visual Header */}
                <div className="border-b border-slate-800 bg-slate-900/50 px-3 py-1.5 flex items-center justify-between">
                  <div className="flex items-center space-x-1.5 font-mono text-[9px] text-slate-500 uppercase tracking-wider">
                    <span className="w-1.5 h-1.5 rounded-full bg-gold-500"></span>
                    <span>Interactive Visual Aid</span>
                  </div>
                </div>
                {/* Visual Elements Container */}
                <div className="flex-1 relative overflow-hidden">
                  {activeSlide.visualElement}
                </div>
              </div>

            </div>

            {/* Quote details */}
            <div className="relative z-10 pt-4 border-t border-slate-900 flex justify-between items-center text-slate-500 font-mono text-[9px] uppercase">
              <span>SOCIALLY ASSIGNED ETHICS SYSTEM</span>
              <span>TTL CORPORATE DIVISION</span>
            </div>

          </div>

          {/* Quick Playback controls */}
          <div className="max-w-4xl mx-auto w-full mt-6 flex items-center justify-between bg-slate-900/40 border border-slate-900/80 p-3.5 rounded-xl">
            <div className="flex items-center space-x-3">
              <button
                id="slide-control-play"
                onClick={() => {
                  setIsPlaying(!isPlaying);
                  if (!isPlaying && onLog) {
                    onLog('User', 'Presentation AutoPlay', 'Auto-play loop engaged');
                  }
                }}
                className={`p-2 rounded-lg border transition-all ${
                  isPlaying 
                    ? 'bg-gold-500/10 border-gold-500/40 text-gold-400' 
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-300'
                }`}
                title={isPlaying ? "Pause auto-advance" : "Auto-advance every 6 seconds"}
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>
              <span className="text-xs font-mono text-slate-500 uppercase">
                {isPlaying ? 'Auto-play Active' : 'Manual Slide Selection'}
              </span>
            </div>

            {/* Progressive Slide Steps Indicators */}
            <div className="hidden sm:flex items-center space-x-1.5">
              {SLIDES.map((_, idx) => (
                <button
                  id={`slide-dot-indicator-${idx}`}
                  key={idx}
                  onClick={() => {
                    setCurrentSlide(idx);
                    setIsPlaying(false);
                  }}
                  className={`h-1.5 rounded-full transition-all ${
                    currentSlide === idx ? 'w-6 bg-gold-500' : 'w-2 bg-slate-800 hover:bg-slate-700'
                  }`}
                  title={`Go to slide ${idx + 1}`}
                />
              ))}
            </div>

            <div className="flex items-center space-x-2">
              <button
                id="slide-control-prev"
                onClick={handlePrev}
                className="p-1.5 rounded bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
                title="Previous Slide"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              
              <span className="font-mono text-xs text-slate-300 min-w-[40px] text-center font-bold">
                {currentSlide + 1} / 12
              </span>

              <button
                id="slide-control-next"
                onClick={handleNext}
                className="p-1.5 rounded bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
                title="Next Slide"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
