import React, { useState, useEffect, useRef } from "react";
import { UserSession, Appointment, SystemNotification } from "../types";
import { 
  Sparkles, 
  Send, 
  Mic, 
  Paperclip, 
  Clock, 
  MapPin, 
  AlertTriangle, 
  Check, 
  TrendingUp, 
  User, 
  MoreVertical, 
  Sliders, 
  Filter, 
  Layout, 
  Stethoscope, 
  CheckCircle2, 
  Loader2,
  Plus
} from "lucide-react";

interface AiInsightsProps {
  session: UserSession;
  appointments: Appointment[];
  notifications: SystemNotification[];
  onRefreshData: () => void;
}

interface ChatMessage {
  sender: "ai" | "user";
  text: string;
  timestamp: string;
  hasActions?: boolean;
  actionType?: "whatsapp" | "pattern";
}

export default function AiInsights({ session, appointments, notifications, onRefreshData }: AiInsightsProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      sender: "ai",
      text: "Good morning Dr. Vivanco. I've optimized your schedule for today. 3 patients will be affected by your 9:00 AM emergency meeting.",
      timestamp: "Just now"
    },
    {
      sender: "ai",
      text: "Suggested solution: Notify patients automatically via WhatsApp. I can offer them the 2:00 PM - 3:30 PM slot which just opened up due to a cancellation.",
      timestamp: "Just now",
      hasActions: true,
      actionType: "whatsapp"
    },
    {
      sender: "ai",
      text: "I also found a pattern in cardiology consultations taking 10% longer on Mondays. Adjusted future slots to maintain efficiency without rushing patients.",
      timestamp: "Just now",
      hasActions: true,
      actionType: "pattern"
    }
  ]);

  const [inputVal, setInputVal] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [whatsappApplied, setWhatsappApplied] = useState(false);
  const [patternApplied, setPatternApplied] = useState(false);
  const [showStats, setShowStats] = useState(true);
  const [executingAction, setExecutingAction] = useState<string | null>(null);

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || inputVal;
    if (!text.trim()) return;

    if (!textToSend) {
      setInputVal("");
    }

    // Add user message
    const userMsg: ChatMessage = {
      sender: "user",
      text: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setIsTyping(true);

    try {
      // API call to our server copilot
      const response = await fetch("/api/copilot/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          userContext: {
            name: session.name,
            role: session.role,
            dni: session.dni,
            speciality: session.speciality
          }
        })
      });

      if (!response.ok) throw new Error("Error en el copiloto.");
      const data = await response.json();

      setIsTyping(false);
      setMessages(prev => [...prev, {
        sender: "ai",
        text: data.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);

    } catch (err) {
      console.error(err);
      setIsTyping(false);
      setMessages(prev => [...prev, {
        sender: "ai",
        text: "Lo siento, tengo dificultades para conectarme al servidor en este momento. Sin embargo, sigo monitoreando la clínica por ti.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    }
  };

  const handleApplyWhatsApp = async () => {
    if (whatsappApplied) return;
    setExecutingAction("whatsapp");
    try {
      // API call to postpone or notify patients
      await fetch("/api/notifications/notify-patients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messageText: "Estimado paciente, por motivo de una emergencia médica, su cita ha sido reprogramada. Agradecemos su comprensión.",
          reason: "Conflicto por Reunión de Emergencia Quirúrgica"
        })
      });

      setWhatsappApplied(true);
      onRefreshData();

      // Add feedback AI message
      setMessages(prev => [...prev, {
        sender: "ai",
        text: "✅ ¡Perfecto! He enviado automáticamente notificaciones personalizadas vía WhatsApp a Roberto Gómez y Elena Martínez. Sus turnos han sido reajustados para mitigar la demora y asegurar el SLA de atención.",
        timestamp: "Ahora"
      }]);
    } catch (err) {
      console.error(err);
    } finally {
      setExecutingAction(null);
    }
  };

  const handleApplyPattern = () => {
    if (patternApplied) return;
    setExecutingAction("pattern");
    setTimeout(() => {
      setPatternApplied(true);
      setExecutingAction(null);
      setMessages(prev => [...prev, {
        sender: "ai",
        text: "👍 Optimización de tiempos guardada. De ahora en adelante, los lunes el algoritmo reservará un margen adicional de 10% de duración para consultas de Cardiología en el agendador.",
        timestamp: "Ahora"
      }]);
    }, 800);
  };

  return (
    <div id="ai-insights-root" className="h-[calc(100vh-64px)] overflow-hidden flex flex-col lg:flex-row bg-[#f8f9fc]">
      
      {/* LEFT SECTION: Unified Schedule Timeline */}
      <div className="flex-1 p-6 overflow-y-auto space-y-6 border-r border-[#d9dadd]">
        
        {/* Header Block */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[#d9dadd] pb-5">
          <div>
            <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center space-x-2">
              <span>Unified Schedule</span>
            </h2>
            <p className="text-xs font-semibold text-gray-500 mt-0.5">
              Monday, Oct 23rd • Today's Agenda
            </p>
          </div>
          
          <div className="flex items-center space-x-2 w-full sm:w-auto">
            <button className="flex-1 sm:flex-initial px-3.5 py-2 bg-white border border-[#d9dadd] hover:bg-slate-50 text-gray-700 text-xs font-bold rounded-lg flex items-center justify-center space-x-1.5 transition-all">
              <Filter className="h-3.5 w-3.5 text-gray-500" />
              <span>Filter</span>
            </button>
            <button className="flex-1 sm:flex-initial px-3.5 py-2 bg-white border border-[#d9dadd] hover:bg-slate-50 text-gray-700 text-xs font-bold rounded-lg flex items-center justify-center space-x-1.5 transition-all">
              <Layout className="h-3.5 w-3.5 text-gray-500" />
              <span>View</span>
            </button>
          </div>
        </div>

        {/* High Fidelity Schedule List */}
        <div className="space-y-4 relative pl-4 border-l border-slate-200">
          
          {/* Time indicator: 09:00 */}
          <div className="relative">
            {/* Timeline Dot */}
            <span className="absolute -left-[21px] top-4 h-3.5 w-3.5 rounded-full border-2 border-red-500 bg-white z-10"></span>
            
            <div className="flex items-start space-x-3">
              <span className="text-[11px] font-black text-red-600 font-mono mt-3 shrink-0">09:00</span>
              
              {/* Meeting Card */}
              <div className="flex-1 bg-red-50/70 rounded-xl border border-red-100 p-4 space-y-3.5 relative">
                
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                  <div>
                    <h4 className="text-sm font-extrabold text-red-950 leading-snug">
                      Emergency Management Meeting
                    </h4>
                    <span className="text-[10px] text-red-700 font-semibold flex items-center space-x-1 mt-0.5">
                      <MapPin className="h-3 w-3" />
                      <span>Conference Room B</span>
                    </span>
                  </div>
                  
                  <span className="px-2 py-0.5 rounded-full bg-red-600 text-white text-[9px] font-black uppercase tracking-wider">
                    Critical Conflict
                  </span>
                </div>

                {/* Sub-timeline for affected patients with dotted indicator */}
                <div className="border-t border-dashed border-red-200 pt-3 space-y-3 pl-3 relative">
                  {/* Vertical Dotted Line Indicator */}
                  <div className="absolute left-0 top-0 bottom-4 w-px border-l border-dashed border-red-400"></div>

                  <span className="text-[9px] font-bold text-red-700 uppercase tracking-wider block -ml-2">
                    Impacted Appointments ({whatsappApplied ? "Reprogramado" : "Demorado"}):
                  </span>

                  {/* Patient 1 */}
                  <div className="flex items-center justify-between bg-white rounded-lg p-2.5 border border-red-100/50 shadow-xs -ml-2">
                    <div className="flex items-center space-x-2.5">
                      <div className="h-7 w-7 rounded-full bg-red-100 text-red-700 font-bold text-xs flex items-center justify-center">
                        RG
                      </div>
                      <div>
                        <p className="text-xs font-black text-gray-900">Roberto Gomez</p>
                        <p className="text-[10px] text-gray-500">Post-Op Review • <span className={whatsappApplied ? "text-green-700 font-bold" : "text-red-600 font-bold"}>{whatsappApplied ? "14:15 (Sugerido AI)" : "09:15"}</span></p>
                      </div>
                    </div>
                    <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0" />
                  </div>

                  {/* Patient 2 */}
                  <div className="flex items-center justify-between bg-white rounded-lg p-2.5 border border-red-100/50 shadow-xs -ml-2">
                    <div className="flex items-center space-x-2.5">
                      <div className="h-7 w-7 rounded-full bg-red-100 text-red-700 font-bold text-xs flex items-center justify-center">
                        EM
                      </div>
                      <div>
                        <p className="text-xs font-black text-gray-900">Elena Martinez</p>
                        <p className="text-[10px] text-gray-500">Routine Checkup • <span className={whatsappApplied ? "text-green-700 font-bold" : "text-red-600 font-bold"}>{whatsappApplied ? "14:45 (Sugerido AI)" : "09:45"}</span></p>
                      </div>
                    </div>
                    <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0" />
                  </div>

                </div>

              </div>
            </div>
          </div>

          {/* Time indicator: 10:00 */}
          <div className="relative">
            <span className="absolute -left-[21px] top-6 h-3.5 w-3.5 rounded-full border-2 border-blue-500 bg-white z-10"></span>
            
            <div className="flex items-start space-x-3">
              <span className="text-[11px] font-black text-gray-400 font-mono mt-5 shrink-0">10:00</span>
              
              <div className="flex-1 bg-white rounded-xl border border-[#d9dadd] p-4 flex items-center justify-between shadow-xs">
                <div className="flex items-center space-x-3">
                  <div className="h-9 w-9 rounded-full bg-blue-50 text-[#005fb8] flex items-center justify-center">
                    <User className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-gray-900">Julian Rossi</h4>
                    <span className="text-[10px] text-gray-500">Echocardiogram Analysis • Room 302</span>
                  </div>
                </div>
                <button className="p-1 text-gray-400 hover:text-gray-600 rounded-lg">
                  <MoreVertical className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Time indicator: 11:15 */}
          <div className="relative">
            <span className="absolute -left-[21px] top-6 h-3.5 w-3.5 rounded-full border-2 border-purple-500 bg-white z-10"></span>
            
            <div className="flex items-start space-x-3">
              <span className="text-[11px] font-black text-gray-400 font-mono mt-5 shrink-0">11:15</span>
              
              <div className="flex-1 bg-white rounded-xl border border-[#d9dadd] p-4 flex items-center justify-between shadow-xs">
                <div className="flex items-center space-x-3">
                  <div className="h-9 w-9 rounded-full bg-purple-50 text-purple-700 flex items-center justify-center">
                    <Stethoscope className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-gray-900">Dr. Sarah Vance</h4>
                    <span className="text-[10px] text-gray-500">Peer Consultation • Telemedicine</span>
                  </div>
                </div>
                <button className="p-1 text-gray-400 hover:text-gray-600 rounded-lg">
                  <MoreVertical className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

        </div>

        {/* Floating Add Schedule Placeholder Button inside panel */}
        <div className="pt-6 flex justify-end">
          <button className="h-11 w-11 rounded-full bg-[#005fb8] hover:bg-blue-700 text-white flex items-center justify-center shadow-lg transition-transform hover:scale-105">
            <Plus className="h-5 w-5" />
          </button>
        </div>

      </div>

      {/* RIGHT SECTION: AI Medical Copilot Chatbot */}
      <div className="w-full lg:w-[480px] bg-white border-l border-[#d9dadd] flex flex-col h-full shrink-0 shadow-2xl">
        
        {/* Copilot Header */}
        <div className="p-5 border-b border-[#d9dadd] bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="h-8 w-8 rounded-lg bg-blue-500 flex items-center justify-center text-white">
              <Sparkles className="h-4.5 w-4.5" />
            </div>
            <div>
              <h3 className="text-xs font-black tracking-wider uppercase">AI Medical Copilot</h3>
              <div className="flex items-center space-x-1 mt-0.5">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-pulse"></span>
                <span className="text-[9px] font-bold text-cyan-400 tracking-widest uppercase">
                  Analyzing Live Schedule
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Messages Pane */}
        <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-50/60 scrollbar-thin">
          
          {messages.map((msg, idx) => (
            <div 
              key={idx} 
              className={`flex flex-col space-y-1 max-w-[88%] ${msg.sender === "user" ? "ml-auto items-end" : "mr-auto items-start"}`}
            >
              <div className={`p-3.5 rounded-xl text-xs leading-relaxed ${
                msg.sender === "user" 
                  ? "bg-[#005fb8] text-white rounded-br-none shadow-sm" 
                  : msg.hasActions 
                    ? "bg-slate-900 text-white rounded-bl-none shadow-md"
                    : "bg-white text-gray-800 border border-[#d9dadd] rounded-bl-none shadow-sm"
              }`}>
                {msg.text}

                {/* Inline Action block for WhatsApp Mitigation option */}
                {msg.hasActions && msg.actionType === "whatsapp" && (
                  <div className="mt-3 pt-3 border-t border-slate-700 flex flex-wrap gap-2">
                    <button
                      onClick={handleApplyWhatsApp}
                      disabled={whatsappApplied || executingAction !== null}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-black flex items-center space-x-1.5 transition-all ${
                        whatsappApplied 
                          ? "bg-green-800/80 text-green-200 border border-green-700 cursor-default" 
                          : "bg-blue-600 hover:bg-blue-500 text-white shadow-sm cursor-pointer"
                      }`}
                    >
                      {executingAction === "whatsapp" ? (
                        <>
                          <Loader2 className="h-3 w-3 animate-spin" />
                          <span>Notificando...</span>
                        </>
                      ) : whatsappApplied ? (
                        <>
                          <Check className="h-3 w-3" />
                          <span>Notificado por WhatsApp</span>
                        </>
                      ) : (
                        <>
                          <Send className="h-3 w-3" />
                          <span>Notify Affected</span>
                        </>
                      )}
                    </button>
                    
                    <button
                      onClick={() => setShowStats(!showStats)}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-black flex items-center space-x-1.5 transition-all bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 cursor-pointer`}
                    >
                      <TrendingUp className="h-3 w-3" />
                      <span>{showStats ? "Hide Stats" : "View Stats"}</span>
                    </button>
                  </div>
                )}

                {/* Inline Action block for Pattern Mitigation option */}
                {msg.hasActions && msg.actionType === "pattern" && (
                  <div className="mt-3 pt-3 border-t border-slate-700 flex flex-wrap gap-2">
                    <button
                      onClick={handleApplyPattern}
                      disabled={patternApplied || executingAction !== null}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-black flex items-center space-x-1.5 transition-all ${
                        patternApplied 
                          ? "bg-green-800/80 text-green-200 border border-green-700 cursor-default" 
                          : "bg-blue-600 hover:bg-blue-500 text-white shadow-sm cursor-pointer"
                      }`}
                    >
                      {executingAction === "pattern" ? (
                        <>
                          <Loader2 className="h-3 w-3 animate-spin" />
                          <span>Guardando...</span>
                        </>
                      ) : patternApplied ? (
                        <>
                          <Check className="h-3 w-3" />
                          <span>Optimización Aplicada</span>
                        </>
                      ) : (
                        <>
                          <Check className="h-3 w-3" />
                          <span>Apply Optimization</span>
                        </>
                      )}
                    </button>
                  </div>
                )}

              </div>
              
              <span className="text-[9px] text-gray-400 font-mono px-1">
                {msg.timestamp}
              </span>
            </div>
          ))}

          {/* Typing indicator */}
          {isTyping && (
            <div className="flex flex-col space-y-1 max-w-[80%] mr-auto items-start">
              <div className="p-3 bg-white border border-[#d9dadd] rounded-xl rounded-bl-none text-xs text-gray-500 flex items-center space-x-2">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#005fb8]" />
                <span className="font-semibold animate-pulse">Copiloto escribiendo...</span>
              </div>
            </div>
          )}

          {/* Conditional KPI Stats display panel as shown in image */}
          {showStats && (
            <div className="p-4 bg-white rounded-xl border border-[#d9dadd] shadow-sm space-y-3.5 mt-2">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  Weekly Efficiency Trend
                </span>
                <span className="bg-green-50 text-green-700 border border-green-100 text-[10px] font-bold px-2 py-0.5 rounded-full">
                  +4% vs last week
                </span>
              </div>

              {/* High-fidelity custom render bar chart using divs */}
              <div className="h-24 flex items-end justify-between px-2 pt-2 gap-2">
                
                {/* MON */}
                <div className="flex-1 flex flex-col items-center space-y-1">
                  <div className="w-full bg-slate-200 hover:bg-slate-300 rounded-sm transition-all" style={{ height: "35px" }}></div>
                  <span className="text-[9px] font-bold text-gray-400">MON</span>
                </div>

                {/* TUE */}
                <div className="flex-1 flex flex-col items-center space-y-1">
                  <div className="w-full bg-slate-200 hover:bg-slate-300 rounded-sm transition-all" style={{ height: "45px" }}></div>
                  <span className="text-[9px] font-bold text-gray-400">TUE</span>
                </div>

                {/* WED */}
                <div className="flex-1 flex flex-col items-center space-y-1">
                  <div className="w-full bg-slate-200 hover:bg-slate-300 rounded-sm transition-all" style={{ height: "40px" }}></div>
                  <span className="text-[9px] font-bold text-gray-400">WED</span>
                </div>

                {/* THU */}
                <div className="flex-1 flex flex-col items-center space-y-1">
                  <div className="w-full bg-slate-200 hover:bg-slate-300 rounded-sm transition-all" style={{ height: "60px" }}></div>
                  <span className="text-[9px] font-bold text-gray-400">THU</span>
                </div>

                {/* FRI - Highlighted as the peak efficiency */}
                <div className="flex-1 flex flex-col items-center space-y-1">
                  <div className="w-full bg-blue-600 hover:bg-blue-700 rounded-sm transition-all" style={{ height: "80px" }}></div>
                  <span className="text-[9px] font-bold text-blue-700">FRI</span>
                </div>

                {/* SAT */}
                <div className="flex-1 flex flex-col items-center space-y-1">
                  <div className="w-full bg-slate-200 hover:bg-slate-300 rounded-sm transition-all" style={{ height: "48px" }}></div>
                  <span className="text-[9px] font-bold text-gray-400">SAT</span>
                </div>

                {/* SUN */}
                <div className="flex-1 flex flex-col items-center space-y-1">
                  <div className="w-full bg-slate-200 hover:bg-slate-300 rounded-sm transition-all" style={{ height: "32px" }}></div>
                  <span className="text-[9px] font-bold text-gray-400">SUN</span>
                </div>

              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Chat Input panel */}
        <div className="p-4 border-t border-[#d9dadd] bg-[#f8f9fc] space-y-2.5">
          
          <div className="relative">
            <input
              type="text"
              placeholder="Ask me to reschedule, summarize patient files..."
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
              className="w-full pl-3 pr-10 py-3 bg-white border border-[#d9dadd] rounded-xl text-xs placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#005fb8] shadow-inner text-[#141414]"
            />
            
            <button
              onClick={() => handleSendMessage()}
              className="absolute right-2 top-2 p-1.5 bg-[#005fb8] text-white rounded-lg hover:bg-blue-700 transition-all cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Footer of input */}
          <div className="flex justify-between items-center px-1">
            <div className="flex items-center space-x-2 text-gray-400">
              <button 
                onClick={() => handleSendMessage("Sugerir reschedule de citas en conflicto")}
                className="p-1.5 hover:bg-slate-200 hover:text-gray-700 rounded-lg cursor-pointer transition-colors"
                title="Voice Input"
              >
                <Mic className="h-4 w-4" />
              </button>
              <button 
                className="p-1.5 hover:bg-slate-200 hover:text-gray-700 rounded-lg cursor-pointer transition-colors"
                title="Attach File"
              >
                <Paperclip className="h-4 w-4" />
              </button>
            </div>
            
            <span className="text-[10px] text-gray-400 font-medium">
              Powered by Google Gemini 3.5
            </span>
          </div>

        </div>

      </div>

    </div>
  );
}
