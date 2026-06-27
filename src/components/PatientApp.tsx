import React, { useState, useEffect } from "react";
import { UserSession, Appointment, ClinicalRecord, ChatMessage } from "../types";
import { 
  Heart, 
  Clock, 
  MapPin, 
  User, 
  MessageSquare, 
  CheckCircle2, 
  ChevronRight, 
  Sparkles, 
  Accessibility, 
  Coffee, 
  ArrowLeftRight, 
  Send,
  Loader2,
  Calendar,
  AlertTriangle
} from "lucide-react";

interface PatientAppProps {
  session: UserSession;
  appointments: Appointment[];
  clinicalRecords: ClinicalRecord[];
  chatMessages: ChatMessage[];
  onRefreshData: () => void;
  onLogout: () => void;
}

const CALMING_QUOTES = [
  "En Clínica Vivanco nos tomamos el tiempo para dar un cuidado de máxima calidad. Respira hondo, tu salud está en manos expertas.",
  "¡Tómalo con calma! Tenemos café, té y áreas de descanso templadas preparadas para ti en el hall central.",
  "La medicina de calidad requiere precisión y paciencia. Agradecemos su confianza, su turno se aproxima.",
  "Mantener la calma reduce la presión arterial. Disfruta un momento de desconexión en nuestra sala de espera inteligente.",
];

export default function PatientApp({ 
  session, 
  appointments, 
  clinicalRecords, 
  chatMessages, 
  onRefreshData,
  onLogout
}: PatientAppProps) {
  
  // App navigation state (Home, Schedule, Chat, Profile)
  const [activeMobileTab, setActiveMobileTab] = useState<"home" | "schedule" | "chat" | "profile">("home");
  
  // Elderly mode toggle (Modo Adulto Mayor)
  const [elderlyMode, setElderlyMode] = useState(false);

  // Calming quotes rotation index
  const [quoteIdx, setQuoteIdx] = useState(0);

  // Chat message composition state
  const [typedMessage, setTypedMessage] = useState("");
  const [isSendingMessage, setIsSendingMessage] = useState(false);
  const [isAiAnswering, setIsAiAnswering] = useState(false);

  // Rotate calming quotes every 10 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setQuoteIdx((prev) => (prev + 1) % CALMING_QUOTES.length);
    }, 10000);
    return () => clearInterval(timer);
  }, []);

  // Filter appointments of current patient
  const myAppointments = appointments.filter(a => a.patientDni === session.dni);
  const activeAppointment = myAppointments.find(a => ["scheduled", "checked-in", "waiting", "delayed", "postponed"].includes(a.status));
  const myRecords = clinicalRecords.filter(r => r.patientDni === session.dni);

  // Postpone appointment action
  const handlePostpone = async (minutes: number) => {
    if (!activeAppointment) return;
    try {
      const res = await fetch("/api/appointments/postpone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ appointmentId: activeAppointment.id, minutes }),
      });
      if (res.ok) {
        onRefreshData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Confirm time action
  const handleConfirmTime = async () => {
    if (!activeAppointment) return;
    try {
      await fetch("/api/appointments/update-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ appointmentId: activeAppointment.id, status: "checked-in" }),
      });
      onRefreshData();
    } catch (err) {
      console.error(err);
    }
  };

  // Chat logic (Sends to DB, and if keyword triggers, Gemini answers!)
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedMessage.trim() || !activeAppointment) return;

    const userMsg = typedMessage;
    setTypedMessage("");
    setIsSendingMessage(true);

    try {
      // 1. Send patient message to server database
      const res = await fetch("/api/chat/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fromDni: session.dni,
          toDni: activeAppointment.doctorDni,
          text: userMsg,
        }),
      });

      if (res.ok) {
        onRefreshData();
        
        // 2. Ask AI copilot server-side for advice in real-time
        setIsAiAnswering(true);
        const aiRes = await fetch("/api/copilot/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: userMsg,
            userContext: session,
          }),
        });
        const aiData = await aiRes.json();
        
        // 3. Post AI response back to chat database
        await fetch("/api/chat/send", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fromDni: activeAppointment.doctorDni, // Dr. Mateo's surrogate representation
            toDni: session.dni,
            text: `[AI Copilot Vivanco]: ${aiData.text}`,
          }),
        });
        
        onRefreshData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSendingMessage(false);
      setIsAiAnswering(false);
    }
  };

  // Filter messages related to this doctor-patient pair
  const conversation = chatMessages.filter(
    m => (m.fromDni === session.dni || m.toDni === session.dni)
  );

  return (
    <div 
      id="patient-app-wrapper" 
      className={`min-h-screen bg-[#f8f9fc] flex flex-col justify-between w-full mx-auto ${
        elderlyMode ? "text-lg font-bold" : "text-sm font-normal"
      }`}
    >
      
      {/* Premium Header - Fully Responsive */}
      <header className="bg-white border-b border-[#d9dadd] sticky top-0 z-50 shadow-sm">
        <div className={`max-w-5xl mx-auto w-full px-4 flex justify-between items-center ${elderlyMode ? "py-6" : "py-4"}`}>
          <div className="flex items-center space-x-2">
            <div className="bg-[#005fb8] text-white p-2 rounded-xl flex items-center justify-center shadow-md">
              <Heart className="h-5 w-5 stroke-[2.5]" />
            </div>
            <div>
              <h1 className={`font-black text-gray-900 leading-tight ${elderlyMode ? "text-xl" : "text-base"}`}>
                MiSalud Vivanco
              </h1>
              <p className="text-[10px] text-[#5c6066] uppercase tracking-widest font-bold">Pacientes CRM</p>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center space-x-2">
            <button
              onClick={() => setActiveMobileTab("home")}
              className={`px-4 py-2 text-xs font-extrabold rounded-lg transition-all flex items-center space-x-1.5 cursor-pointer ${
                activeMobileTab === "home" 
                  ? "bg-[#e1f0ff] text-[#005fb8]" 
                  : "text-[#5c6066] hover:text-black hover:bg-[#f2f3f6]"
              }`}
            >
              <Heart className="h-4 w-4 stroke-[2.5]" />
              <span>Inicio</span>
            </button>
            <button
              onClick={() => setActiveMobileTab("schedule")}
              className={`px-4 py-2 text-xs font-extrabold rounded-lg transition-all flex items-center space-x-1.5 cursor-pointer ${
                activeMobileTab === "schedule" 
                  ? "bg-[#e1f0ff] text-[#005fb8]" 
                  : "text-[#5c6066] hover:text-black hover:bg-[#f2f3f6]"
              }`}
            >
              <Calendar className="h-4 w-4 stroke-[2.5]" />
              <span>Historial</span>
            </button>
            <button
              onClick={() => setActiveMobileTab("chat")}
              className={`px-4 py-2 text-xs font-extrabold rounded-lg transition-all flex items-center space-x-1.5 relative cursor-pointer ${
                activeMobileTab === "chat" 
                  ? "bg-[#e1f0ff] text-[#005fb8]" 
                  : "text-[#5c6066] hover:text-black hover:bg-[#f2f3f6]"
              }`}
            >
              <MessageSquare className="h-4 w-4 stroke-[2.5]" />
              <span>Chat</span>
              {activeAppointment && (
                <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-indigo-500 animate-pulse"></span>
              )}
            </button>
            <button
              onClick={() => setActiveMobileTab("profile")}
              className={`px-4 py-2 text-xs font-extrabold rounded-lg transition-all flex items-center space-x-1.5 cursor-pointer ${
                activeMobileTab === "profile" 
                  ? "bg-[#e1f0ff] text-[#005fb8]" 
                  : "text-[#5c6066] hover:text-black hover:bg-[#f2f3f6]"
              }`}
            >
              <User className="h-4 w-4 stroke-[2.5]" />
              <span>Mi Perfil</span>
            </button>
          </div>

          {/* Accessibility Switcher */}
          <button
            onClick={() => setElderlyMode(!elderlyMode)}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-full border transition-all cursor-pointer ${
              elderlyMode 
                ? "bg-amber-100 border-amber-300 text-amber-900 font-extrabold text-xs" 
                : "bg-[#f8f9fc] border-[#d9dadd] text-[#5c6066] font-semibold text-xs"
            }`}
          >
            <Accessibility className="h-4 w-4 shrink-0" />
            <span className="hidden sm:inline">{elderlyMode ? "Modo Adulto Mayor" : "Modo Abuelito"}</span>
          </button>
        </div>
      </header>

      {/* Main Content Area (Responsive container layout) */}
      <div className="flex-1 w-full max-w-5xl mx-auto px-4 py-6 md:py-8 space-y-6">
        
        {activeMobileTab === "home" && (
          /* ==============================================
             PATIENT APP: HOME VIEW (BENTO STYLE GRID)
             ============================================== */
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            
            {/* Left Main column - Welcome & Active Status (8 cols) */}
            <div className="md:col-span-8 space-y-6">
              
              {/* Welcome banner */}
              <div className={`bg-[#005fb8] text-white p-5 md:p-8 rounded-2xl relative overflow-hidden shadow-lg ${elderlyMode ? "p-7" : "p-5"}`}>
                <div className="absolute top-0 right-0 w-48 h-48 bg-blue-400/20 rounded-full filter blur-xl -mr-10 -mt-10"></div>
                <p className={`text-blue-100 font-semibold ${elderlyMode ? "text-lg" : "text-xs uppercase tracking-wider"}`}>
                  ¡Hola de nuevo!
                </p>
                <h2 className={`font-extrabold tracking-tight mt-1.5 ${elderlyMode ? "text-3xl" : "text-xl md:text-2xl"}`}>
                  {session.name.split(" ")[0]}
                </h2>
                <div className="flex items-center space-x-2 mt-4 text-xs md:text-sm text-blue-200">
                  <MapPin className="h-4 w-4 shrink-0" />
                  <span className="font-semibold">Sede San Isidro · Av. Javier Prado</span>
                </div>
              </div>

              {/* Waiting status screen (CALMING SCREEN) */}
              {activeAppointment ? (
                <div className="bg-white border border-[#d9dadd] rounded-2xl p-5 md:p-6 shadow-sm space-y-4 relative">
                  
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="bg-[#e1f0ff] text-[#005fb8] text-[10px] md:text-xs font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider">
                        Estado de Espera Activa
                      </span>
                      <h3 className={`font-black text-gray-900 mt-2.5 ${elderlyMode ? "text-2xl" : "text-sm md:text-base"}`}>
                        Tu cita de {activeAppointment.reason}
                      </h3>
                    </div>
                    <div className="p-2 bg-[#e1f0ff] rounded-xl text-[#005fb8]">
                      <Clock className="h-6 w-6 animate-pulse" />
                    </div>
                  </div>

                  {/* Strikethrough to bold new time block */}
                  <div className="bg-[#f8f9fc] p-4 rounded-xl border border-[#d9dadd] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <span className="text-[10px] text-[#5c6066] font-bold uppercase block">Horario Programado</span>
                      <div className="flex items-center space-x-2 mt-1">
                        {activeAppointment.delayMinutes > 0 ? (
                          <>
                            <span className={`line-through text-gray-400 font-bold ${elderlyMode ? "text-xl" : "text-base"}`}>
                              {activeAppointment.originalTime}
                            </span>
                            <span className={`font-black text-[#005fb8] ${elderlyMode ? "text-3xl" : "text-2xl"}`}>
                              {activeAppointment.scheduledTime}
                            </span>
                          </>
                        ) : (
                          <span className={`font-black text-gray-800 ${elderlyMode ? "text-3xl" : "text-2xl"}`}>
                            {activeAppointment.originalTime}
                          </span>
                        )}
                      </div>
                    </div>
                    
                    {activeAppointment.delayMinutes > 0 && (
                      <div className="bg-[#fffaf0] text-amber-900 px-3 py-1.5 rounded-lg border border-amber-200 text-center shrink-0">
                        <p className="text-[10px] font-black uppercase">Retraso Estimado</p>
                        <p className="text-sm font-extrabold">+{activeAppointment.delayMinutes} min</p>
                      </div>
                    )}
                  </div>

                  {/* Randomized Calming Quote Container */}
                  <div className="p-3 bg-green-50 border border-green-200 rounded-xl flex items-start space-x-2.5">
                    <Coffee className="h-5 w-5 text-green-700 shrink-0 mt-0.5" />
                    <p className="text-xs md:text-sm text-green-800 italic leading-relaxed font-semibold">
                      "{CALMING_QUOTES[quoteIdx]}"
                    </p>
                  </div>

                  {/* Action CTA Block */}
                  <div className="space-y-2 pt-2">
                    <button
                      onClick={handleConfirmTime}
                      className={`w-full bg-[#006d31] hover:bg-green-700 text-white rounded-xl font-bold shadow-md transition-all flex items-center justify-center space-x-2 cursor-pointer ${
                        elderlyMode ? "py-5 text-xl min-h-[64px]" : "py-3 text-xs md:text-sm"
                      }`}
                    >
                      <CheckCircle2 className="h-5 w-5 stroke-[2.5]" />
                      <span>Confirmar nueva hora de atención</span>
                    </button>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => handlePostpone(15)}
                        className={`border border-[#d9dadd] text-[#5c6066] rounded-xl font-bold hover:bg-[#f2f3f6] transition-all flex items-center justify-center space-x-1 cursor-pointer ${
                          elderlyMode ? "py-5 text-lg min-h-[64px]" : "py-2.5 text-xs md:text-sm"
                        }`}
                      >
                        <Coffee className="h-4 w-4 text-amber-700" />
                        <span>Posponer +15m</span>
                      </button>
                      <button
                        onClick={() => handlePostpone(30)}
                        className={`border border-[#d9dadd] text-[#5c6066] rounded-xl font-bold hover:bg-[#f2f3f6] transition-all flex items-center justify-center space-x-1 cursor-pointer ${
                          elderlyMode ? "py-5 text-lg min-h-[64px]" : "py-2.5 text-xs md:text-sm"
                        }`}
                      >
                        <Clock className="h-4 w-4 text-[#005fb8]" />
                        <span>Posponer +30m</span>
                      </button>
                    </div>
                  </div>

                </div>
              ) : (
                <div className="bg-white border border-[#d9dadd] rounded-2xl p-8 text-center space-y-4">
                  <CheckCircle2 className="h-12 w-12 text-[#006d31] mx-auto animate-pulse" />
                  <h3 className="font-extrabold text-gray-900 text-sm md:text-base">No tienes citas programadas hoy</h3>
                  <p className="text-xs md:text-sm text-[#5c6066] leading-relaxed max-w-sm mx-auto">
                    Tus tratamientos y controles médicos de Clínica Vivanco se visualizan en la sección de Historial.
                  </p>
                </div>
              )}

            </div>

            {/* Right Sidebar column - Tips & Clinic Info (4 cols) */}
            <div className="md:col-span-4 space-y-6">
              
              {/* General Health Tip */}
              <div className="bg-[#fffaf0] border border-amber-200 rounded-2xl p-4 flex items-start space-x-3 text-amber-950">
                <Sparkles className="h-5 w-5 text-[#695f00] shrink-0 mt-0.5 animate-bounce" />
                <div>
                  <h4 className="text-xs md:text-sm font-extrabold">Consejo del Copiloto Vivanco</h4>
                  <p className="text-xs text-amber-800 leading-relaxed mt-1">
                    Recuerda que en Sede San Isidro contamos con parking inteligente gratuito validando tu ticket de atención en recepción.
                  </p>
                </div>
              </div>

              {/* Sede Contact Info */}
              <div className="bg-white border border-[#d9dadd] rounded-2xl p-5 space-y-3 shadow-sm text-xs md:text-sm">
                <h4 className="font-extrabold text-gray-900 flex items-center space-x-2 border-b border-gray-100 pb-2">
                  <Heart className="h-4 w-4 text-[#005fb8]" />
                  <span>Tu Sede de Atención</span>
                </h4>
                <div className="space-y-2 text-[#5c6066]">
                  <p><strong>Dirección:</strong> Av. Javier Prado Este 1024, San Isidro</p>
                  <p><strong>Contacto directo:</strong> (01) 411-8000</p>
                  <p><strong>Atención:</strong> Lun - Sáb: 7:00 AM - 9:00 PM</p>
                </div>
              </div>

            </div>

          </div>
        )}

        {activeMobileTab === "schedule" && (
          /* ==============================================
             PATIENT APP: SCHEDULE DETAIL VIEW (GRID HISTORIAL)
             ============================================== */
          <div className="space-y-5">
            <h3 className={`font-black text-gray-900 ${elderlyMode ? "text-2xl" : "text-base md:text-lg"}`}>
              Mi Historial de Recetas y Consultas
            </h3>

            {myRecords.length === 0 ? (
              <div className="p-8 text-center bg-white border border-[#d9dadd] rounded-2xl text-xs text-gray-400 font-medium">
                No tienes consultas previas registradas.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {myRecords.map((record) => (
                  <div key={record.id} className="bg-white border border-[#d9dadd] rounded-2xl p-5 space-y-4 shadow-sm hover:border-blue-400 transition-all flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="text-[10px] bg-blue-100 text-[#005fb8] font-bold px-2 py-0.5 rounded-full">
                            {record.doctorName}
                          </span>
                          <h4 className="font-bold text-gray-900 mt-2 text-xs md:text-sm">
                            {record.diagnosis}
                          </h4>
                        </div>
                        <span className="text-[10px] text-gray-400 font-mono">{record.date}</span>
                      </div>

                      <div className="pt-3 border-t border-[#d9dadd] mt-3">
                        <span className="text-[10px] text-[#5c6066] font-black uppercase">Tratamiento e indicaciones:</span>
                        <p className="text-xs md:text-sm text-gray-700 mt-1 leading-relaxed font-semibold">
                          {record.treatment}
                        </p>
                      </div>

                      {record.notes && (
                        <div className="p-3 bg-[#f8f9fc] border border-[#d9dadd] rounded-lg mt-3">
                          <p className="text-[10px] text-gray-500 leading-relaxed italic">
                            "{record.notes}"
                          </p>
                        </div>
                      )}
                    </div>

                    {record.vitals && (
                      <div className="grid grid-cols-4 gap-2 text-center text-[10px] font-mono text-gray-500 pt-3 border-t border-[#d9dadd] mt-3">
                        <div>
                          <p className="text-gray-400">P.A.</p>
                          <p className="font-bold text-gray-950">{record.vitals.bp}</p>
                        </div>
                        <div>
                          <p className="text-gray-400">Ritmo C.</p>
                          <p className="font-bold text-gray-950">{record.vitals.hr} bpm</p>
                        </div>
                        <div>
                          <p className="text-gray-400">Temp.</p>
                          <p className="font-bold text-gray-950">{record.vitals.temp}°C</p>
                        </div>
                        <div>
                          <p className="text-gray-400">Peso</p>
                          <p className="font-bold text-gray-950">{record.vitals.weight}kg</p>
                        </div>
                      </div>
                    )}

                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeMobileTab === "chat" && (
          /* ==============================================
             PATIENT APP: DOCTOR & AI COPILOT CHAT (CENTERED CHAT)
             ============================================== */
          <div className="max-w-3xl mx-auto w-full">
            <div className="flex flex-col h-[calc(100vh-220px)] md:h-[600px] bg-white rounded-2xl border border-[#d9dadd] overflow-hidden shadow-sm">
              
              {/* Chat Room header */}
              <div className="p-4 bg-[#f8f9fc] border-b border-[#d9dadd] flex items-center space-x-3 shrink-0">
                <div className="h-10 w-10 rounded-full bg-blue-100 text-[#005fb8] font-black text-sm flex items-center justify-center shadow-inner">
                  DM
                </div>
                <div className="flex-1 overflow-hidden">
                  <h4 className="text-xs md:text-sm font-bold text-gray-900 leading-tight">Dr. Mateo Vivanco</h4>
                  <div className="flex items-center space-x-1.5 mt-0.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-green-500"></span>
                    <span className="text-[9px] text-[#5c6066] font-bold uppercase tracking-wider">Médico Asesor Vivanco AI</span>
                  </div>
                </div>
              </div>

              {/* Scrollable messages context */}
              <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-[#f8f9fc] text-xs md:text-sm">
                
                <div className="p-3 bg-[#e1f0ff] border border-blue-200 rounded-xl text-[11px] md:text-xs text-blue-900 leading-relaxed font-semibold">
                  💬 Puedes hacer consultas de salud generales. Nuestro **Vivanco AI Copilot** te orientará con empatía médica en tiempo real de forma inmediata.
                </div>

                {conversation.map((msg) => {
                  const isMyMessage = msg.fromDni === session.dni;
                  const isAi = msg.text.startsWith("[AI Copilot Vivanco]");
                  
                  return (
                    <div 
                      key={msg.id} 
                      className={`flex flex-col max-w-[85%] ${isMyMessage ? "ml-auto items-end" : "mr-auto items-start"}`}
                    >
                      <div className={`p-3 rounded-2xl leading-relaxed font-medium ${
                        isMyMessage 
                          ? "bg-[#005fb8] text-white rounded-tr-none" 
                          : isAi 
                            ? "bg-indigo-50 border border-indigo-200 rounded-tl-none text-[#141414]"
                            : "bg-white border border-[#d9dadd] text-gray-800 rounded-tl-none"
                      }`}>
                        {isAi ? (
                          <div className="space-y-1">
                            <span className="text-[9px] md:text-[10px] font-black uppercase text-indigo-700 block flex items-center space-x-1">
                              <Sparkles className="h-3 w-3 mr-0.5 text-indigo-700" />
                              <span>Vivanco AI Copilot</span>
                            </span>
                            <p>{msg.text.replace("[AI Copilot Vivanco]: ", "")}</p>
                          </div>
                        ) : (
                          <p>{msg.text}</p>
                        )}
                      </div>
                      <span className="text-[9px] text-gray-400 font-mono mt-1 px-1">
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  );
                })}

                {isAiAnswering && (
                  <div className="mr-auto items-start flex space-x-2 max-w-[80%]">
                    <div className="bg-[#f8f9fc] border border-[#d9dadd] p-3 rounded-2xl rounded-tl-none text-indigo-950 text-xs md:text-sm font-semibold flex items-center space-x-2">
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-700" />
                      <span>AI Copilot está analizando tu consulta médica...</span>
                    </div>
                  </div>
                )}

              </div>

              {/* Text entry footer */}
              <form onSubmit={handleSendMessage} className="p-4 border-t border-[#d9dadd] bg-white shrink-0 flex space-x-2">
                <input
                  type="text"
                  placeholder={activeAppointment ? "Haga una consulta sobre sus síntomas..." : "Se requiere cita hoy para chatear"}
                  disabled={!activeAppointment || isSendingMessage || isAiAnswering}
                  value={typedMessage}
                  onChange={(e) => setTypedMessage(e.target.value)}
                  className="flex-1 px-3 py-2.5 bg-white border border-[#d9dadd] rounded-xl text-xs md:text-sm focus:outline-none focus:ring-1 focus:ring-[#005fb8] focus:bg-white disabled:opacity-50"
                />
                <button
                  type="submit"
                  disabled={!activeAppointment || isSendingMessage || isAiAnswering || !typedMessage.trim()}
                  className="p-3 bg-[#005fb8] hover:bg-blue-700 text-white rounded-xl shadow-md transition-all flex items-center justify-center shrink-0 disabled:opacity-50 cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>

            </div>
          </div>
        )}

        {activeMobileTab === "profile" && (
          /* ==============================================
             PATIENT APP: PROFILE DETAILS VIEW (CENTERED PORTRAIT)
             ============================================== */
          <div className="max-w-2xl mx-auto w-full bg-white border border-[#d9dadd] rounded-2xl p-6 space-y-6 shadow-sm text-xs md:text-sm">
            <div className="flex items-center space-x-4 border-b border-[#d9dadd] pb-5">
              <div className="h-16 w-16 rounded-full bg-blue-100 text-[#005fb8] font-black text-base flex items-center justify-center shadow-inner shrink-0">
                {session.name.split(" ").slice(0, 2).map(n => n[0]).join("")}
              </div>
              <div>
                <h4 className="text-base md:text-lg font-black text-gray-900">{session.name}</h4>
                <p className="text-[#5c6066] font-mono text-xs block mt-0.5">DNI: {session.dni}</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center py-2 border-b border-gray-100 gap-1">
                <span className="text-gray-400 font-bold uppercase tracking-wider text-[10px]">Correo Electrónico:</span>
                <span className="font-semibold text-[#141414] break-all">{session.email}</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center py-2 border-b border-gray-100 gap-1">
                <span className="text-gray-400 font-bold uppercase tracking-wider text-[10px]">Número Celular:</span>
                <span className="font-semibold text-[#141414]">{session.phone || "No especificado"}</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center py-2 border-b border-gray-100 gap-1.5">
                <span className="text-gray-400 font-bold uppercase tracking-wider text-[10px]">Especialidad Asignada:</span>
                <span className="font-bold text-[#005fb8] bg-blue-50 px-2.5 py-1 rounded text-xs w-fit">Cardiología</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center py-2 border-b border-gray-100 gap-1">
                <span className="text-gray-400 font-bold uppercase tracking-wider text-[10px]">Sede de Afiliación:</span>
                <span className="font-semibold text-gray-800">Sede San Isidro</span>
              </div>
            </div>

            <div className="bg-[#f8f9fc] p-4 rounded-xl border border-[#d9dadd] flex items-center justify-between">
              <div>
                <h4 className="font-extrabold text-gray-900 text-xs md:text-sm">Modo Adulto Mayor Activo</h4>
                <p className="text-[10px] md:text-xs text-gray-400 leading-normal mt-0.5">Ajusta fuentes y alto contraste para fácil lectura.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={elderlyMode} 
                  onChange={() => setElderlyMode(!elderlyMode)} 
                  className="sr-only peer" 
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#005fb8]"></div>
              </label>
            </div>

            <button
              onClick={onLogout}
              className="w-full py-3 border border-red-200 hover:border-red-300 text-red-600 font-extrabold text-center rounded-xl hover:bg-red-50 transition-all text-xs md:text-sm cursor-pointer"
            >
              Cerrar Sesión Paciente
            </button>
          </div>
        )}

      </div>

      {/* Unified 4-Slot Bottom Navigation (Touch optimized) - Hidden on desktop */}
      <div className={`md:hidden bg-white border-t border-[#d9dadd] grid grid-cols-4 shrink-0 z-40 ${elderlyMode ? "h-24 py-2" : "h-16"}`}>
        
        <button
          onClick={() => setActiveMobileTab("home")}
          className={`flex flex-col items-center justify-center space-y-1 ${
            activeMobileTab === "home" ? "text-[#005fb8]" : "text-[#5c6066] hover:text-black"
          }`}
        >
          <Heart className={`stroke-[2.5] ${elderlyMode ? "h-7 w-7" : "h-5 w-5"}`} />
          <span className={`font-extrabold tracking-wide ${elderlyMode ? "text-sm" : "text-[10px]"}`}>Inicio</span>
        </button>

        <button
          onClick={() => setActiveMobileTab("schedule")}
          className={`flex flex-col items-center justify-center space-y-1 ${
            activeMobileTab === "schedule" ? "text-[#005fb8]" : "text-[#5c6066] hover:text-black"
          }`}
        >
          <Calendar className={`stroke-[2.5] ${elderlyMode ? "h-7 w-7" : "h-5 w-5"}`} />
          <span className={`font-extrabold tracking-wide ${elderlyMode ? "text-sm" : "text-[10px]"}`}>Historial</span>
        </button>

        <button
          onClick={() => setActiveMobileTab("chat")}
          className={`flex flex-col items-center justify-center space-y-1 relative ${
            activeMobileTab === "chat" ? "text-[#005fb8]" : "text-[#5c6066] hover:text-black"
          }`}
        >
          <MessageSquare className={`stroke-[2.5] ${elderlyMode ? "h-7 w-7" : "h-5 w-5"}`} />
          <span className={`font-extrabold tracking-wide ${elderlyMode ? "text-sm" : "text-[10px]"}`}>Chat</span>
          {activeAppointment && (
            <span className="absolute top-2.5 right-6 h-2 w-2 rounded-full bg-indigo-500 animate-pulse"></span>
          )}
        </button>

        <button
          onClick={() => setActiveMobileTab("profile")}
          className={`flex flex-col items-center justify-center space-y-1 ${
            activeMobileTab === "profile" ? "text-[#005fb8]" : "text-[#5c6066] hover:text-black"
          }`}
        >
          <User className={`stroke-[2.5] ${elderlyMode ? "h-7 w-7" : "h-5 w-5"}`} />
          <span className={`font-extrabold tracking-wide ${elderlyMode ? "text-sm" : "text-[10px]"}`}>Mi Perfil</span>
        </button>

      </div>

    </div>
  );
}
