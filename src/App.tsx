/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Editor from '@monaco-editor/react';
import { 
  Play, 
  Sparkles, 
  Terminal as TerminalIcon, 
  Code2, 
  RotateCcw, 
  ChevronRight, 
  Cpu,
  Info,
  MessageSquare,
  CheckCircle2,
  X,
  Send,
  Zap,
  Box
} from 'lucide-react';
import Markdown from 'react-markdown';
import { cn } from './lib/utils';
import { SUPPORTED_LANGUAGES, Language } from './types';
import { explainCode, executeCodeAI, getChatResponse, DetailedExplanation } from './services/aiService';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export default function App() {
  const [selectedLang, setSelectedLang] = useState<Language>('javascript');
  const [code, setCode] = useState(SUPPORTED_LANGUAGES[0].code);
  const [output, setOutput] = useState('');
  const [isCompiling, setIsCompiling] = useState(false);
  const [explanations, setExplanations] = useState<DetailedExplanation[]>([]);
  const [isExplaining, setIsExplaining] = useState(false);
  const [currentLineIndex, setCurrentLineIndex] = useState(0);
  const [showExplanationOverlay, setShowExplanationOverlay] = useState(false);
  const [isLoadingExplanations, setIsLoadingExplanations] = useState(false);
  
  // Chat state
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const terminalEndRef = useRef<HTMLDivElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const lang = SUPPORTED_LANGUAGES.find(l => l.language === selectedLang);
    if (lang) {
      setCode(lang.code);
      setOutput('');
      setExplanations([]);
    }
  }, [selectedLang]);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, isTyping]);

  const handleRun = async () => {
    setIsCompiling(true);
    setOutput('');
    
    try {
      const result = await executeCodeAI(code, selectedLang);
      if (result.error) {
        setOutput(`❌ ERROR: ${result.error}`);
      } else {
        // If output is empty, explicitly set a note so users know it ran successfully but printed nothing
        setOutput(result.output || "(Execution finished with no console output)");
      }
    } catch (e) {
      setOutput("⚠️ Simulation failed. Please check your network or try again.");
    } finally {
      setIsCompiling(false);
    }
  };

  const handleSendMessage = async () => {
    if (!chatInput.trim()) return;
    
    const userMsg: ChatMessage = { role: 'user', content: chatInput };
    setChatMessages(prev => [...prev, userMsg]);
    setChatInput('');
    setIsTyping(true);

    try {
      const resp = await getChatResponse(chatInput, code);
      setChatMessages(prev => [...prev, { role: 'assistant', content: resp }]);
    } catch (e) {
      setChatMessages(prev => [...prev, { role: 'assistant', content: "Sorry, I hit a snag." }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleExplain = async () => {
    setIsLoadingExplanations(true);
    try {
      const result = await explainCode(code, selectedLang);
      setExplanations(result);
      setShowExplanationOverlay(true);
      setIsExplaining(true);
      setCurrentLineIndex(0);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoadingExplanations(false);
    }
  };

  const nextLine = () => {
    if (currentLineIndex < explanations.length - 1) {
      setCurrentLineIndex(prev => prev + 1);
    } else {
      setIsExplaining(false);
    }
  };

  const prevLine = () => {
    if (currentLineIndex > 0) {
      setCurrentLineIndex(prev => prev - 1);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#E4E3E0] font-sans selection:bg-orange-500/30 overflow-hidden flex flex-col">
      {/* Navbar */}
      <header className="h-16 border-b border-[#141414] px-6 flex items-center justify-between bg-[#0A0A0A]/80 backdrop-blur-md z-10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-orange-500 rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(249,115,22,0.3)]">
            <span className="text-black font-black text-xl italic -skew-x-12 select-none">K</span>
          </div>
          <h1 className="font-mono text-xl font-bold tracking-tighter">
            KODE<span className="text-orange-500 mx-0.5">4</span>KISHORE
          </h1>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex bg-[#141414] p-1 rounded-full border border-[#222]">
            {SUPPORTED_LANGUAGES.map((lang) => (
              <button
                key={lang.language}
                onClick={() => setSelectedLang(lang.language)}
                className={cn(
                  "px-4 py-1.5 rounded-full text-xs font-medium transition-all duration-200",
                  selectedLang === lang.language 
                    ? "bg-orange-500 text-black shadow-lg shadow-orange-500/20" 
                    : "text-zinc-500 hover:text-zinc-300"
                )}
              >
                {lang.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isLoadingExplanations && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center gap-2 text-orange-500 text-xs font-mono mr-4"
            >
              <div className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-pulse" />
              AI THINKING...
            </motion.div>
          )}
          <button 
            disabled={isCompiling || isLoadingExplanations}
            onClick={handleRun}
            className="flex items-center gap-2 bg-[#1A1A1A] hover:bg-[#252525] disabled:opacity-50 border border-[#333] px-4 py-2 rounded-lg text-sm font-medium transition-all group"
          >
            <Play className={cn("w-4 h-4 transition-transform group-hover:scale-110", isCompiling && "animate-spin")} />
            RUN
          </button>
          <button 
            disabled={isCompiling || isLoadingExplanations}
            onClick={handleExplain}
            className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-black px-4 py-2 rounded-lg text-sm font-bold transition-all group"
          >
            <Sparkles className="w-4 h-4 transition-transform group-hover:rotate-12" />
            LOGIC TRACE
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex overflow-hidden">
        {/* Sidebar Tabs */}
        <div className="w-14 border-r border-[#141414] bg-[#0A0A0A] flex flex-col items-center py-6 gap-6">
          <button className="text-orange-500">
            <Code2 className="w-6 h-6" />
          </button>
          <button 
            onClick={() => setIsChatOpen(!isChatOpen)}
            className={cn("transition-colors", isChatOpen ? "text-orange-500" : "text-zinc-600 hover:text-zinc-400")}
          >
            <MessageSquare className="w-6 h-6" />
          </button>
          <button className="text-zinc-600 hover:text-zinc-400">
            <Info className="w-6 h-6" />
          </button>
          <div className="mt-auto">
             <button className="text-zinc-600 hover:text-zinc-400" onClick={() => setCode(SUPPORTED_LANGUAGES.find(l => l.language === selectedLang)?.code || '')}>
              <RotateCcw className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Editor Area */}
        <div className="flex-1 flex flex-col min-w-0 bg-[#0A0A0A]">
          <div className="flex-1 overflow-hidden relative">
            <Editor
              height="100%"
              language={selectedLang === 'python' ? 'python' : selectedLang === 'javascript' ? 'javascript' : selectedLang === 'cpp' ? 'cpp' : 'java'}
              theme="vs-dark"
              value={code}
              onChange={(value) => setCode(value || '')}
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                fontFamily: "'JetBrains Mono', monospace",
                lineNumbers: 'on',
                roundedSelection: true,
                scrollBeyondLastLine: false,
                readOnly: false,
                automaticLayout: true,
                padding: { top: 20 }
              }}
              className="monaco-editor-custom"
            />
          </div>

          {/* Terminal / Output */}
          <div className="h-1/3 border-t border-[#141414] bg-[#050505] flex flex-col">
            <div className="h-10 border-b border-[#141414] px-4 flex items-center justify-between bg-[#0A0A0A]">
              <div className="flex items-center gap-2 text-xs font-mono text-zinc-500">
                <TerminalIcon className="w-3 h-3" />
                TERMINAL_OUTPUT
              </div>
            </div>
            <div className="flex-1 p-4 font-mono text-xs overflow-auto custom-scrollbar whitespace-pre-wrap">
              {output || isCompiling ? (
                <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                  {output}
                </div>
              ) : (
                <div className="text-zinc-700 italic">Press RUN to execute code...</div>
              )}
              {isCompiling && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mt-2 flex items-center gap-2 text-orange-500"
                >
                  <div className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-bounce" />
                  Building...
                </motion.div>
              )}
              <div ref={terminalEndRef} />
            </div>
          </div>
        </div>
      </main>

      {/* AI Explanation Overlay */}
      <AnimatePresence>
        {showExplanationOverlay && explanations.length > 0 && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-[#000]/90 backdrop-blur-2xl"
          >
            <div className="relative w-full max-w-4xl h-[80vh] bg-[#0A0A0A] border border-[#222] rounded-2xl overflow-hidden flex flex-col shadow-2xl shadow-orange-500/10">
              {/* Overlay Header */}
              <div className="h-14 border-b border-[#141414] px-6 flex items-center justify-between bg-[#111]">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-orange-500 rounded-full animate-ping" />
                  <span className="font-mono text-sm font-bold tracking-widest text-orange-500 uppercase">Tracing: Step {currentLineIndex + 1} of {explanations.length}</span>
                </div>
                <button onClick={() => setShowExplanationOverlay(false)} className="text-zinc-500 hover:text-white transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Progress Bar */}
              <div className="w-full h-1 bg-zinc-900">
                <motion.div 
                  className="h-full bg-orange-500"
                  initial={{ width: 0 }}
                  animate={{ width: `${((currentLineIndex + 1) / explanations.length) * 100}%` }}
                />
              </div>

              <div className="flex-1 flex flex-col md:flex-row min-h-0">
                {/* Left: Code View with Highlighting */}
                <div className="flex-1 bg-black p-8 overflow-auto border-r border-[#141414] custom-scrollbar">
                  <div className="space-y-1">
                    {explanations.map((line, idx) => (
                      <motion.div 
                        key={idx}
                        className={cn(
                          "relative group flex gap-4 font-mono text-sm leading-7 py-0.5 px-2 rounded-sm transition-all duration-300",
                          idx === currentLineIndex 
                            ? "bg-orange-500/10 text-white" 
                            : "opacity-30 grayscale"
                        )}
                        initial={false}
                        animate={{
                          scale: idx === currentLineIndex ? 1.02 : 1,
                          x: idx === currentLineIndex ? 10 : 0
                        }}
                      >
                        <span className="w-8 text-right text-zinc-600 select-none group-hover:text-zinc-400 transition-colors">{idx + 1}</span>
                        <span className="flex-1 whitespace-pre-wrap">{line.content || ' '}</span>
                        
                        {idx === currentLineIndex && (
                          <motion.div 
                            layoutId="indicator"
                            className="absolute left-0 top-0 bottom-0 w-1 bg-orange-500 rounded-full"
                          />
                        )}
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* Right: AI Feedback Bubble */}
                <div className="w-full md:w-96 bg-[#0E0E0E] p-8 flex flex-col">
                  <div className="flex-1">
                    <motion.div
                      key={currentLineIndex}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-6"
                    >
                      <div className="inline-flex items-center gap-2 px-2 py-1 bg-orange-500/10 rounded-md border border-orange-500/20">
                         <Sparkles className="w-3 h-3 text-orange-500" />
                         <span className="text-[10px] font-bold text-orange-500 uppercase tracking-tighter">Insights</span>
                      </div>

                      <h3 className="text-zinc-600 font-mono text-xs font-bold flex items-center gap-2">
                        LINE {currentLineIndex + 1}
                      </h3>

                      <p className="text-lg leading-relaxed font-medium text-zinc-200">
                        {explanations[currentLineIndex].explanation}
                      </p>

                      <div className="pt-8 border-t border-[#222]">
                        <div className="flex items-start gap-3">
                           <div className="w-8 h-8 rounded-full bg-zinc-900 border border-[#333] flex items-center justify-center shrink-0">
                              <CheckCircle2 className="w-4 h-4 text-orange-500" />
                           </div>
                           <div className="space-y-1">
                              <span className="text-xs font-mono text-zinc-500 uppercase tracking-widest block">Pro Tip</span>
                              <p className="text-xs text-zinc-500 leading-relaxed italic">
                                Try changing this variable in the main editor to see how the logic shifts.
                              </p>
                           </div>
                        </div>
                      </div>
                    </motion.div>
                  </div>

                  {/* Navigation Footer */}
                  <div className="mt-8 pt-6 border-t border-[#141414] flex gap-3">
                    <button 
                      onClick={prevLine}
                      disabled={currentLineIndex === 0}
                      className="flex-1 h-12 flex items-center justify-center gap-2 border border-[#222] bg-[#1a1a1a] hover:bg-[#252525] disabled:opacity-30 rounded-xl text-sm font-bold transition-all"
                    >
                      BACK
                    </button>
                    <button 
                      onClick={nextLine}
                      className="flex-[2] h-12 flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 rounded-xl text-black text-sm font-black transition-all group"
                    >
                      {currentLineIndex === explanations.length - 1 ? 'FINISH' : 'NEXT STEP'}
                      <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* AI Chat Sidebar */}
      <AnimatePresence>
        {isChatOpen && (
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            className="fixed top-16 right-0 bottom-0 w-96 bg-[#0A0A0A] border-l border-[#141414] z-20 flex flex-col shadow-2xl"
          >
            <div className="p-4 border-b border-[#141414] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-orange-500" />
                <span className="text-sm font-bold font-mono tracking-widest">KISHORE_ASSISTANT</span>
              </div>
              <button onClick={() => setIsChatOpen(false)} className="text-zinc-500 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-auto p-4 space-y-4 custom-scrollbar">
              {chatMessages.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center text-center opacity-30 space-y-4 pt-20">
                  <MessageSquare className="w-12 h-12" />
                  <p className="text-sm">Ask me anything about your code.<br/>I know all your variables.</p>
                </div>
              )}
              {chatMessages.map((msg, i) => (
                <div key={i} className={cn(
                  "flex flex-col",
                  msg.role === 'user' ? "items-end" : "items-start"
                )}>
                  <div className={cn(
                    "max-w-[85%] p-3 rounded-2xl text-xs leading-relaxed",
                    msg.role === 'user' 
                      ? "bg-orange-500 text-black rounded-tr-none font-medium" 
                      : "bg-[#1A1A1A] text-zinc-200 border border-[#222] rounded-tl-none"
                  )}>
                    <div className="markdown-body">
                      <Markdown>{msg.content}</Markdown>
                    </div>
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex items-start gap-2 text-zinc-500">
                  <div className="flex gap-1">
                    <div className="w-1 h-1 bg-orange-500 rounded-full animate-bounce" />
                    <div className="w-1 h-1 bg-orange-500 rounded-full animate-bounce [animation-delay:0.2s]" />
                    <div className="w-1 h-1 bg-orange-500 rounded-full animate-bounce [animation-delay:0.4s]" />
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            <div className="p-4 border-t border-[#141414]">
              <div className="relative">
                <input 
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Ask a doubt..."
                  className="w-full bg-[#1A1A1A] border border-[#222] rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-orange-500 transition-all pr-12"
                />
                <button 
                  onClick={handleSendMessage}
                  className="absolute right-2 top-1.5 p-2 bg-orange-500 text-black rounded-lg hover:bg-orange-600 transition-colors"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        .monaco-editor-custom {
          padding-top: 10px;
        }
        .markdown-body pre {
          background: #000;
          padding: 10px;
          border-radius: 8px;
          margin: 10px 0;
          font-family: 'JetBrains Mono', monospace;
          overflow-x: auto;
        }
        .markdown-body code {
          color: #f97316;
          font-family: 'JetBrains Mono', monospace;
        }
        .markdown-body p {
          margin-bottom: 8px;
        }
      `}</style>
    </div>
  );
}
