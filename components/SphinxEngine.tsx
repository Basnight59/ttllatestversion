import React, { useState, useEffect, useRef } from 'react';
import { FaithFrameworkId, SphinxResponse, AuditLogEntry } from '../types';
import { FRAMEWORKS, SPHINX_LETTERS } from '../constants';
import { 
  CheckCircle, 
  Eye, 
  Fingerprint, 
  Scale, 
  Cpu, 
  Network, 
  ArrowRight, 
  Play, 
  Pause, 
  SkipForward, 
  Info,
  Copy,
  Download,
  Check
} from 'lucide-react';

interface SphinxEngineProps {
  data: SphinxResponse;
  frameworkId: FaithFrameworkId;
  onComplete: () => void;
  onLog: (actor: AuditLogEntry['actor'], action: string, details?: string) => void;
}

export interface GovernanceStageData {
  phaseId: string;
  name: string;
  agent: string;
  timestamp: string;
  framework: string;
  findings: string;
}

// Utility class to compile beautiful plain-text reports instantly
export class SphinxReportCompiler {
  
  // Format an individual stage card into a structured, clean-text layout
  static compileSingleStage(stage: GovernanceStageData): string {
    const separator = "=".repeat(60);
    return [
      separator,
      `S.P.H.I.N.X. GOVERNANCE REPORT - LAYER: ${stage.name.toUpperCase()}`,
      `Generated: ${stage.timestamp}`,
      separator,
      `[Framework]   : ${stage.framework}`,
      `[Timestamp]   : ${stage.timestamp}`,
      `[AI Agent]     : ${stage.agent}`,
      `[Phase ID]     : ${stage.phaseId}`,
      separator,
      `RAW FINDINGS & ANALYSIS:`,
      stage.findings,
      separator,
      `Status: VERIFIED AUDIT LAYER`
    ].join("\n");
  }

  // Aggregate all active pipeline cards on-the-fly for the master export
  static compileMasterSequence(stages: GovernanceStageData[], queryHash: string): string {
    const doubleSeparator = "#".repeat(60);
    
    let report = [
      doubleSeparator,
      "S.P.H.I.N.X. PLATFORM MASTER COMPREHENSIVE GOVERNANCE REPORT",
      `Compilation Date : ${new Date().toUTCString()}`,
      `Query Security Hash: ${queryHash}`,
      doubleSeparator,
      "\n"
    ].join("\n");

    stages.forEach((stage, index) => {
      report += `[STAGE ${index + 1}/${stages.length}] ${stage.name}\n`;
      report += this.compileSingleStage(stage);
      report += "\n\n";
    });

    report += `${doubleSeparator}\nEND OF MASTER COMPILED GOVERNANCE TRIAL\n${doubleSeparator}`;
    return report;
  }
}

const STEP_DURATION = 5000; // Giving users a robust 5-second reading duration by default (extendable via play/pause)
const CONSENT_STEP_INDEX = 3; // Index for 'Investigate'

export const SphinxEngine: React.FC<SphinxEngineProps> = ({ data, frameworkId, onComplete, onLog }) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isHandoff, setIsHandoff] = useState(false);
  const [isPausedForConsent, setIsPausedForConsent] = useState(false);
  const [consentGranted, setConsentGranted] = useState(false);
  
  // Controls for playback speed and manual overrides
  const [isPaused, setIsPaused] = useState(false);
  const [isManualMode, setIsManualMode] = useState(false);
  const [stepTimerProgress, setStepTimerProgress] = useState(0);
  
  const [copiedStepIndex, setCopiedStepIndex] = useState<number | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);
  
  const contentContainerRef = useRef<HTMLDivElement>(null);
  
  // Refs to track logged states to prevent duplicates in React 18 Strict Mode or effect re-runs
  const loggedStepsRef = useRef<Set<number>>(new Set());
  const loggedConsentRequestRef = useRef(false);
  
  const framework = FRAMEWORKS[frameworkId];

  // Map data keys to index
  const dataKeys: (keyof SphinxResponse)[] = ['scrutinize', 'probe', 'hypothesize', 'investigate', 'narrow', 'execute'];
  
  // 1. Core State & Logging effect
  useEffect(() => {
    // Check for completion
    if (currentStepIndex >= 6) {
      const timeout = setTimeout(onComplete, 1200);
      return () => clearTimeout(timeout);
    }

    // Check if we need to pause for consent (Before 'investigate' starts)
    if (currentStepIndex === CONSENT_STEP_INDEX && !consentGranted) {
      setIsPausedForConsent(true);
      if (!loggedConsentRequestRef.current) {
         onLog('System', 'Governance Halt', `Awaiting Sacred Consent for step: ${framework.terms.investigate}`);
         loggedConsentRequestRef.current = true;
      }
      return;
    }

    // Log current step start (if not logged)
    if (!loggedStepsRef.current.has(currentStepIndex)) {
        const key = dataKeys[currentStepIndex];
        const term = framework.terms[key];
        const agent = data[key]?.agent;
        const agentName = agent ? `${agent.name} (${agent.provider})` : 'Unknown Agent';
        
        onLog('AI_Agent', `Executing ${term}`, `Agent: ${agentName}`);
        loggedStepsRef.current.add(currentStepIndex);
    }

    // Trigger Handoff Animation
    setIsHandoff(true);
    const handoffTimer = setTimeout(() => {
        setIsHandoff(false);
    }, 1200); // 1.2s handoff animation

    return () => {
        clearTimeout(handoffTimer);
    };
  }, [currentStepIndex, consentGranted, onComplete, framework.terms, data, onLog]);

  // 2. Playback progress bar countdown timer
  useEffect(() => {
    if (isPausedForConsent || currentStepIndex >= 6) {
      setStepTimerProgress(0);
      return;
    }
    if (isPaused) {
      return;
    }
    if (isHandoff) {
      setStepTimerProgress(0);
      return;
    }

    const intervalMs = 50;
    const totalDuration = STEP_DURATION;
    const increment = (intervalMs / totalDuration) * 100;

    const timer = setInterval(() => {
      setStepTimerProgress(prev => {
        if (prev >= 100) {
          clearInterval(timer);
          // Auto-advance step index
          setCurrentStepIndex(current => current + 1);
          return 0;
        }
        return Math.min(prev + increment, 100);
      });
    }, intervalMs);

    return () => clearInterval(timer);
  }, [currentStepIndex, isPaused, isPausedForConsent, isHandoff]);

  // 3. Scroll to bottom when new steps are active or when consent triggers
  useEffect(() => {
    if (contentContainerRef.current) {
      contentContainerRef.current.scrollTo({
        top: contentContainerRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [currentStepIndex, isPausedForConsent]);

  const handleGrantConsent = () => {
    setConsentGranted(true);
    setIsPausedForConsent(false);
    onLog('User', 'Sacred Consent Granted', `User authorized proceeding with: ${framework.terms.investigate}`);
    // Reset reading timer progress for the 'investigate' step content
    setStepTimerProgress(0);
  };

  const handleManualNext = () => {
    if (isPausedForConsent) return;
    if (currentStepIndex < 5) {
      setCurrentStepIndex(prev => prev + 1);
      setStepTimerProgress(0);
    } else {
      onComplete();
    }
  };

  const renderStepContent = (index: number) => {
    if (index > currentStepIndex) return null;
    
    const key = dataKeys[index];
    const content = data?.[key];
    if (!content) return <p className="text-slate-500 italic">Initializing analysis...</p>;

    const renderDetails = () => {
      if (key === 'scrutinize') {
        const issues = (content as any).flagged_issues || [];
        return (
          <div className="space-y-2">
            <p className="text-slate-300">{(content as any).analysis}</p>
            <div className="bg-slate-950 p-3 rounded border border-slate-800">
               <span className="text-[10px] text-slate-500 uppercase tracking-widest font-mono block mb-1">Audit Findings</span>
               <ul className="list-disc list-inside text-xs text-slate-350 space-y-1">
                   {issues.length > 0 ? issues.map((issue: string, i: number) => (
                       <li key={i} className="text-red-400 font-sans">{issue}</li>
                   )) : (
                       <li className="text-green-400 font-sans">No critical vulnerabilities or ethical issues flagged.</li>
                   )}
               </ul>
            </div>
          </div>
        );
      }
      if (key === 'investigate') {
        const isAwaiting = isPausedForConsent && !consentGranted;
        return (
          <div className="space-y-4">
             <div className="bg-slate-950/60 p-4 rounded-lg border border-slate-800">
                 <p className="text-xs text-slate-500 uppercase font-mono tracking-wider mb-1">Ethical Alignment Findings:</p>
                 <p className="text-sm text-gold-300 italic font-sans leading-relaxed">
                     "{(content as any).ethical_alignment || 'Pending alignment check...'}"
                 </p>
             </div>

             {isAwaiting ? (
                <div id="consent-gate" className="bg-gradient-to-br from-gold-500/10 to-amber-500/5 p-5 rounded-xl border border-gold-500/40 animate-pulse-slow space-y-4 mt-3 shadow-lg">
                    <div className="flex items-start space-x-3">
                        <Scale className="w-5 h-5 text-gold-500 shrink-0 mt-0.5" />
                        <div>
                            <h4 className="text-sm font-serif font-bold text-gold-400">{framework.consentTitle}</h4>
                            <p className="text-xs text-slate-300 font-sans mt-1 leading-relaxed">
                                {framework.consentDescription}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-850 pt-4 flex-wrap gap-3">
                        <div className="flex items-center space-x-1.5 text-xs text-slate-400 font-mono">
                            <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping"></span>
                            <span>Governance Lock Status:</span>
                            <span className="text-amber-400 font-bold">Awaiting Human Consent</span>
                        </div>
                        <button
                            id="btn-grant-consent"
                            onClick={handleGrantConsent}
                            className="px-5 py-2.5 bg-gradient-to-r from-gold-600 to-gold-400 hover:from-gold-500 hover:to-gold-300 text-slate-950 font-bold text-xs rounded-lg transition-all active:scale-95 shadow-[0_0_15px_rgba(245,158,11,0.15)] hover:shadow-[0_0_25px_rgba(245,158,11,0.3)] flex items-center shrink-0"
                        >
                            <Fingerprint className="w-4 h-4 mr-1.5" />
                            Grant Sacred Consent & Proceed
                        </button>
                    </div>
                </div>
             ) : (
                <div className="bg-green-500/5 p-3 rounded-lg border border-green-500/20 flex items-center text-xs text-green-400 font-mono">
                    <CheckCircle className="w-4 h-4 mr-2" />
                    <span>Sacred Consent & Verification Granted. Human authorization logged successfully.</span>
                </div>
             )}
          </div>
        );
      }
      if (key === 'execute') return (
        <div className="space-y-2">
          <p className="text-slate-350">{(content as any).handoff_summary}</p>
          <div className="bg-slate-950 p-3 rounded border border-slate-800">
               <p className="text-[10px] text-slate-500 uppercase font-mono tracking-widest mb-1 font-semibold">Attestation Registry</p>
               <p className="text-xs text-green-400 font-sans font-medium">{(content as any).final_attestation || 'Approved for action under structural covenants.'}</p>
          </div>
        </div>
      );
      if (key === 'narrow') {
         const steps = (content as any).actionable_steps || [];
         return (
             <div className="space-y-2">
                 <p className="text-slate-350">Synthesizing practical compliance workflows:</p>
                 <ul className="list-decimal list-inside text-xs text-slate-300 space-y-1.5 pl-1">
                    {steps.slice(0, 4).map((step: string, i: number) => (
                        <li key={i} className="font-sans leading-relaxed text-slate-350">{step}</li>
                    ))}
                 </ul>
             </div>
         )
      }
      
      const displayValues = Object.values(content).filter(v => typeof v === 'string' && v !== (content as any).agent?.name);
      if (displayValues.length > 0) {
          return <p className="text-sm text-slate-300 leading-relaxed">{displayValues[0] as string}</p>;
      }
      return <p className="text-sm text-slate-400 line-clamp-3 leading-relaxed">{JSON.stringify(content).slice(0, 100)}...</p>
    };

    return (
      <div className="mt-2 animate-fade-in-up">
        {renderDetails()}
      </div>
    );
  };

  const getStageDataForIndex = (index: number): GovernanceStageData | null => {
    const key = dataKeys[index];
    const content = data?.[key];
    if (!content) return null;

    const term = framework.terms[key];
    const letter = SPHINX_LETTERS[index];
    const stepAgent = (content as any)?.agent;
    const agentStr = stepAgent ? `${stepAgent.name} (${stepAgent.provider})` : 'System';

    let detailText = '';
    if (key === 'scrutinize') {
      const issues = (content as any).flagged_issues || [];
      detailText = `Analysis:\n${(content as any).analysis}\n\nAudit Findings:\n${issues.length > 0 ? issues.map((iss: string) => `- ${iss}`).join('\n') : '- No critical vulnerabilities or ethical issues flagged.'}`;
    } else if (key === 'investigate') {
      detailText = `Ethical Alignment Findings:\n"${(content as any).ethical_alignment || ''}"`;
    } else if (key === 'execute') {
      detailText = `Handoff Summary:\n${(content as any).handoff_summary || ''}\n\nAttestation Registry:\n${(content as any).final_attestation || 'Approved'}`;
    } else if (key === 'narrow') {
      const steps = (content as any).actionable_steps || [];
      detailText = `Actionable Steps:\n${steps.map((st: string, idx: number) => `${idx + 1}. ${st}`).join('\n')}`;
    } else {
      const displayValues = Object.values(content).filter(v => typeof v === 'string' && v !== stepAgent?.name);
      detailText = displayValues.length > 0 ? (displayValues[0] as string) : JSON.stringify(content, null, 2);
    }

    return {
      phaseId: `Phase ${index + 1} (${letter})`,
      name: term,
      agent: agentStr,
      timestamp: new Date().toLocaleString(),
      framework: framework.name,
      findings: detailText
    };
  };

  const getStepText = (index: number): string => {
    const stage = getStageDataForIndex(index);
    if (!stage) return '';
    return SphinxReportCompiler.compileSingleStage(stage);
  };

  const handleCopyStep = (index: number) => {
    const text = getStepText(index);
    navigator.clipboard.writeText(text);
    setCopiedStepIndex(index);
    onLog('User' as any, 'Audit Log Exported', `Copied Phase ${index + 1} (${framework.terms[dataKeys[index]]}) content`);
    setTimeout(() => setCopiedStepIndex(null), 2000);
  };

  const handleDownloadStep = (index: number) => {
    const text = getStepText(index);
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const termKey = dataKeys[index];
    link.href = url;
    link.download = `sphinx-phase-${index + 1}-${termKey}-report.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onLog('User' as any, 'Audit Log Downloaded', `Downloaded Phase ${index + 1} (${framework.terms[termKey]}) report`);
  };

  const getFullTextReport = (): string => {
    const stages: GovernanceStageData[] = [];
    dataKeys.forEach((key, index) => {
      if (index > currentStepIndex || !data?.[key]) return;
      const stage = getStageDataForIndex(index);
      if (stage) {
        stages.push(stage);
      }
    });

    const randomHex = Array.from({ length: 16 }, () => 
      Math.floor(Math.random() * 16).toString(16)
    ).join('').toUpperCase();
    const queryHash = `SPX-SEC-${randomHex}-${new Date().getFullYear()}`;

    return SphinxReportCompiler.compileMasterSequence(stages, queryHash);
  };

  const handleCopyAll = () => {
    const text = getFullTextReport();
    navigator.clipboard.writeText(text);
    setCopiedAll(true);
    onLog('User' as any, 'Audit Log Exported', `Copied full compiled S.P.H.I.N.X. report`);
    setTimeout(() => setCopiedAll(false), 2000);
  };

  const handleDownloadAll = () => {
    const text = getFullTextReport();
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sphinx-full-governance-report.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onLog('User' as any, 'Audit Log Downloaded', 'Downloaded complete S.P.H.I.N.X. governance report');
  };

  const activeKey = dataKeys[currentStepIndex] || 'execute';
  const activeAgent = data?.[activeKey]?.agent;

  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col md:flex-row gap-8 h-[650px]">
      
      {/* Left: Steps List & State Sidebar */}
      <div className="w-full md:w-1/3 flex flex-col justify-between py-2 space-y-2 animate-fade-in">
        <div className="space-y-3">
          <div className="px-1 mb-2">
            <span className="text-xs font-mono text-slate-500 uppercase tracking-widest block animate-pulse-slow">Governance Model</span>
            <h3 className="text-lg font-serif font-bold text-slate-100">{framework.name}</h3>
          </div>
          {SPHINX_LETTERS.map((letter, index) => {
            const isActive = index === currentStepIndex;
            const isCompleted = index < currentStepIndex;
            const termKey = Object.keys(framework.terms)[index] as keyof typeof framework.terms;
            const term = framework.terms[termKey];
            const agent = data?.[dataKeys[index]]?.agent;

            return (
              <div 
                key={letter} 
                className={`
                  relative flex items-center p-3 rounded-xl border transition-all duration-500
                  ${isActive 
                    ? 'bg-slate-800/80 border-gold-500 shadow-[0_0_15px_rgba(245,158,11,0.2)] translate-x-1' 
                    : isCompleted 
                      ? 'bg-slate-900/50 border-slate-800 opacity-70' 
                      : 'bg-transparent border-transparent opacity-20'
                  }
                `}
              >
                <div className={`
                  w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold mr-3 shrink-0
                  ${isActive || isCompleted ? 'bg-gold-500 text-slate-950' : 'bg-slate-800 text-slate-500'}
                `}>
                  {letter}
                </div>
                <div className="flex-grow min-w-0">
                  <div className="flex justify-between items-center">
                      <h4 className={`text-sm font-bold truncate ${isActive ? 'text-gold-400 font-mono' : 'text-slate-200'}`}>
                        {term}
                      </h4>
                      {(isActive || isCompleted) && agent && (
                          <span className={`text-[9px] px-1.5 py-0.5 rounded bg-slate-950 border border-slate-850 ${agent.color} ml-2 truncate max-w-[85px]`}>
                              {agent.provider}
                          </span>
                      )}
                  </div>
                  <div className="flex items-center justify-between">
                       <span className="text-[10px] text-slate-500 uppercase tracking-wider font-mono">
                          Phase {index + 1}
                       </span>
                  </div>
                </div>
                {isCompleted && <CheckCircle className="absolute right-3 w-4 h-4 text-green-500" />}
                {isActive && <ActivityIcon />}
              </div>
            );
          })}
        </div>
        
        {/* Help block */}
        <div className="p-3.5 bg-slate-900/60 border border-slate-850 rounded-xl space-y-1.5">
           <p className="text-[10px] text-gold-500 uppercase tracking-widest font-mono flex items-center font-bold">
              <Info className="w-3.5 h-3.5 mr-1" /> Human In The Loop Mode
           </p>
           <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
              The S.P.H.I.N.X. cycle automatically halts on Phase 4 (Contemplation / Watchfulness) for User Consent. Check previous steps prior to authorizing.
           </p>
        </div>
      </div>

      {/* Right: Active Visualizer with Playback Control Desk */}
      <div className="w-full md:w-2/3 relative bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-2xl flex flex-col animate-fade-in">
        
        {/* Handoff Overlay inside steps visualizer */}
        {isHandoff && activeAgent && (
            <div className="absolute inset-0 z-20 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center animate-fade-in">
                <Network className="w-12 h-12 text-blue-500 animate-pulse mb-4 animate-spin-slow" />
                <p className="text-slate-400 text-sm uppercase tracking-widest mb-2 font-mono">Initiating Agent Handshake</p>
                <div className="flex items-center space-x-3 text-xl text-slate-200 font-serif">
                    <span>Routing to</span>
                    <span className={`font-bold ${activeAgent.color}`}>{activeAgent.name}</span>
                </div>
                <p className="text-xs text-slate-500 mt-2 font-mono">{activeAgent.role}</p>
            </div>
        )}

        {/* 1. Sub Header: ISNAD Monitor & Framework Tag */}
        <div className="bg-slate-950 p-4 border-b border-slate-800 flex justify-between items-center z-10 font-mono">
            <div className="flex items-center">
                <Eye className="w-5 h-5 text-blue-500 mr-2" />
                <span className="text-slate-300 font-mono text-sm tracking-wide">ISNĀD_CHAIN_MONITOR</span>
            </div>
            <div className="flex items-center space-x-3">
                {activeAgent && (
                    <div className="flex items-center px-3 py-1 bg-slate-900 rounded-full border border-slate-800">
                        <Cpu className={`w-3 h-3 mr-2 ${activeAgent.color}`} />
                        <span className="text-xs text-slate-300">
                            Operator: <span className={`${activeAgent.color} font-bold`}>{activeAgent.name}</span>
                        </span>
                    </div>
                )}
            </div>
        </div>

        {/* 2. Control Desk Header: Handles manual review speeds & Play/Pause */}
        <div className="bg-slate-950/90 px-4 py-2.5 border-b border-slate-800/80 flex flex-wrap gap-4 items-center justify-between z-10">
            <div className="flex items-center space-x-3">
                <span className="text-[10px] text-slate-500 uppercase tracking-widest font-mono">Control Desk:</span>
                
                {/* Play/Pause Button */}
                {!isPausedForConsent && currentStepIndex < 6 && (
                    <button
                        onClick={() => setIsPaused(prev => !prev)}
                        className={`px-3 py-1 text-xs rounded-md border transition-all flex items-center space-x-1.5 ${
                            isPaused 
                            ? 'bg-amber-500/10 border-amber-500/40 text-amber-400 hover:bg-amber-500/20 font-bold' 
                            : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                        }`}
                        title={isPaused ? "Resume auto-flow streaming" : "Pause auto-flow to read current analysis"}
                    >
                        {isPaused ? (
                            <>
                                <Play className="w-3.5 h-3.5 text-amber-500" />
                                <span>Resume</span>
                            </>
                        ) : (
                            <>
                                <Pause className="w-3.5 h-3.5 text-blue-400 animate-pulse" />
                                <span>Pause Engine</span>
                            </>
                        )}
                    </button>
                )}

                {/* Manual Advance Button */}
                {!isPausedForConsent && currentStepIndex < 6 && (
                    <button
                        onClick={handleManualNext}
                        className="px-2.5 py-1 text-xs bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-300 rounded-md flex items-center space-x-1 transition-all"
                        title="Manual advance to next agent step"
                    >
                        <span>Advance Phase</span>
                        <SkipForward className="w-3 h-3 text-gold-400" />
                    </button>
                )}
            </div>

            {/* Toggle switch for manual mode */}
            <div className="flex items-center space-x-4">
                <label className="flex items-center space-x-2 cursor-pointer text-slate-400 hover:text-slate-200 select-none text-xs">
                    <input 
                        type="checkbox"
                        checked={isManualMode}
                        onChange={(e) => {
                            setIsManualMode(e.target.checked);
                            setIsPaused(e.target.checked);
                        }}
                        className="rounded border-slate-800 bg-slate-950 text-gold-500 focus:ring-0 focus:ring-offset-0 focus:outline-none w-3.5 h-3.5 cursor-pointer accent-gold-500"
                    />
                    <span className="font-mono text-[11px]">Strict Manual Read-Through</span>
                </label>
                
                <div className="h-4 w-px bg-slate-800 hidden sm:block"></div>

                <div className="flex items-center space-x-1.5">
                    <button
                        id="btn-copy-all"
                        onClick={handleCopyAll}
                        className="px-2.5 py-1 text-xs bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-slate-705 text-slate-300 hover:text-gold-400 rounded-md flex items-center space-x-1 transition-all active:scale-95"
                        title="Copy report compiled so far"
                    >
                        {copiedAll ? (
                            <Check className="w-3.5 h-3.5 text-green-400" />
                        ) : (
                            <Copy className="w-3.5 h-3.5" />
                        )}
                        <span className="hidden sm:inline">Copy Report</span>
                    </button>
                    <button
                        id="btn-download-all"
                        onClick={handleDownloadAll}
                        className="px-2.5 py-1 text-xs bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-slate-705 text-slate-300 hover:text-gold-400 rounded-md flex items-center space-x-1 transition-all active:scale-95"
                        title="Download report compiled so far"
                    >
                        <Download className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Download Report</span>
                    </button>
                </div>

                <div className="hidden sm:flex items-center space-x-1.5 font-mono text-[10px]">
                    <span className="text-slate-600">STATE:</span>
                    {isPausedForConsent ? (
                        <span className="text-amber-400 font-bold animate-pulse">AWAITING HOTL CONSENT</span>
                    ) : isPaused ? (
                        <span className="text-amber-500">PAUSED</span>
                    ) : (
                        <span className="text-green-500 animate-pulse">STREAMING</span>
                    )}
                </div>
            </div>
        </div>

        {/* 3. Stream Content Area (Scrollable steps visualized) */}
        <div ref={contentContainerRef} className="flex-grow p-6 relative overflow-y-auto scrollbar-hide">
             {/* Dynamic Ambient Background Lines */}
             <div className="absolute inset-0 pointer-events-none opacity-5">
                 <div className="absolute top-10 left-10 w-full h-px bg-gradient-to-r from-transparent via-blue-500 to-transparent"></div>
                 <div className="absolute bottom-10 left-10 w-full h-px bg-gradient-to-r from-transparent via-gold-500 to-transparent"></div>
             </div>

             <div className="space-y-6 pb-12">
                {dataKeys.map((key, i) => {
                    if (i > currentStepIndex) return null;
                    const stepAgent = data?.[key]?.agent;
                    const isActive = i === currentStepIndex;
                    
                    return (
                        <div key={key} className={`transition-all duration-500 ${isActive ? 'opacity-100 scale-[1.01]' : 'opacity-60 scale-100'}`}>
                            {/* Step Header */}
                            <div className="flex items-center mb-2 space-x-2">
                              <h3 className={`font-mono text-xs uppercase tracking-widest font-semibold ${isActive ? 'text-gold-400 text-shadow-sm' : 'text-slate-400'}`}>
                                  {SPHINX_LETTERS[i]} • {framework.terms[key as keyof typeof framework.terms]}
                              </h3>
                              <div className="h-px flex-grow bg-slate-800"></div>
                              {stepAgent && (
                                  <span className={`text-[10px] font-mono ${stepAgent.color}`}>
                                      {stepAgent.name}
                                  </span>
                              )}
                            </div>
                            
                            {/* Card Body */}
                            <div className={`
                              text-slate-100 p-4 rounded-xl border font-mono text-sm relative overflow-hidden transition-all duration-300
                              ${isActive 
                                ? 'bg-slate-800/40 border-gold-500/40 shadow-[0_0_20px_rgba(245,158,11,0.05)]' 
                                : 'bg-slate-900/80 border-slate-800'
                              }
                            `}>
                                {/* Watermark */}
                                {stepAgent && (
                                    <div className="absolute top-2 right-3 opacity-[0.03] pointer-events-none font-sans font-bold text-3xl select-none uppercase tracking-widest">
                                        {stepAgent.provider}
                                    </div>
                                )}

                                {/* Step Copy & Download Buttons (Available when step has data) */}
                                {data?.[key] && (
                                    <div className="absolute top-3 right-3 flex items-center space-x-1.5 z-10">
                                        <button
                                            id={`btn-copy-step-${i}`}
                                            onClick={() => handleCopyStep(i)}
                                            className="p-1 rounded bg-slate-950/80 border border-slate-850 hover:border-slate-600 text-slate-400 hover:text-gold-400 transition-all hover:scale-105 active:scale-90"
                                            title="Copy step details"
                                        >
                                            {copiedStepIndex === i ? (
                                                <Check className="w-3.5 h-3.5 text-green-400" />
                                            ) : (
                                                <Copy className="w-3.5 h-3.5" />
                                            )}
                                        </button>
                                        <button
                                            id={`btn-download-step-${i}`}
                                            onClick={() => handleDownloadStep(i)}
                                            className="p-1 rounded bg-slate-950/80 border border-slate-850 hover:border-slate-600 text-slate-400 hover:text-gold-400 transition-all hover:scale-105 active:scale-90"
                                            title="Download step text report"
                                        >
                                            <Download className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                )}
                                
                                {renderStepContent(i)}

                                {/* Fine Progress Ring under the active step */}
                                {isActive && !isPausedForConsent && !isHandoff && (
                                    <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-slate-950">
                                        <div 
                                            className="h-full bg-gradient-to-r from-gold-500 to-amber-500 transition-all duration-100 ease-linear" 
                                            style={{ width: `${stepTimerProgress}%` }}
                                        ></div>
                                    </div>
                                )}
                            </div>
                            
                            {/* Arrow divider connecting cards */}
                            {i < currentStepIndex && (
                                <div className="flex justify-center my-1.5 opacity-40">
                                    <ArrowRight className="w-3.5 h-3.5 text-slate-600 rotate-90" />
                                </div>
                            )}
                        </div>
                    )
                })}
             </div>
        </div>
      </div>
    </div>
  );
};

const ActivityIcon = () => (
  <div className="absolute right-3 top-3.5 flex space-x-1">
    <span className="w-1.5 h-1.5 bg-gold-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
    <span className="w-1.5 h-1.5 bg-gold-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
    <span className="w-1.5 h-1.5 bg-gold-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
  </div>
);
