import React from "react";
import { UserSession, SystemNotification } from "../types";
import { Bell, Settings, Search, CheckCircle2, AlertTriangle, ShieldAlert, Menu } from "lucide-react";

interface HeaderProps {
  session: UserSession;
  activeTab: string;
  notifications: SystemNotification[];
  onMarkRead: (id: string) => void;
  onTriggerEmergency: () => void;
  onOpenMobileMenu?: () => void;
}

export default function Header({ session, activeTab, notifications, onMarkRead, onTriggerEmergency, onOpenMobileMenu }: HeaderProps) {
  const [showNotifMenu, setShowNotifMenu] = React.useState(false);
  const unreadNotifs = notifications.filter(n => !n.read);

  const getBreadcrumbTitle = () => {
    switch (activeTab) {
      case "dashboard": return "Panel de Control";
      case "appointments": return "Gestión de Turnos y Citas";
      case "patients": return "Historial de Pacientes (CRM)";
      case "ai-delay": return "Análisis IA";
      case "analytics": return "KPIs y Métricas de Sede";
      case "branches": return "Administración Multisede & Geolocalización";
      default: return "Clínica Vivanco";
    }
  };

  return (
    <header id="header-root" className="h-16 border-b border-[#d9dadd] bg-white px-4 sm:px-6 flex items-center justify-between sticky top-0 z-40">
      
      {/* Breadcrumbs Left */}
      <div className="flex items-center space-x-2">
        {onOpenMobileMenu && (
          <button
            onClick={onOpenMobileMenu}
            className="p-1.5 -ml-1.5 mr-1 text-[#5c6066] hover:text-[#141414] hover:bg-[#f2f3f6] rounded-lg lg:hidden cursor-pointer"
            title="Abrir menú"
          >
            <Menu className="h-5 w-5" />
          </button>
        )}
        <span className="hidden sm:inline text-xs text-[#5c6066] font-semibold uppercase tracking-wider">Módulos</span>
        <span className="hidden sm:inline text-[#d9dadd]">/</span>
        <h2 className="text-xs sm:text-sm font-extrabold text-[#141414] tracking-tight truncate max-w-[120px] sm:max-w-none">{getBreadcrumbTitle()}</h2>
      </div>

      {/* Center Search Bar */}
      <div className="hidden md:flex items-center relative w-80">
        <Search className="h-4 w-4 absolute left-3 text-[#5c6066]" />
        <input
          type="text"
          placeholder="Buscar pacientes, médicos o especialidades..."
          className="w-full pl-9 pr-3 py-1.5 bg-[#f8f9fc] border border-[#d9dadd] rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-[#005fb8] focus:bg-white text-[#141414]"
        />
      </div>

      {/* Right Controls */}
      <div className="flex items-center space-x-2 sm:space-x-4">
        
        {/* Quick Simulated Emergency Button for Doctors */}
        {session.role === "doctor" && (
          <button
            onClick={onTriggerEmergency}
            className="px-2.5 sm:px-3.5 py-1.5 bg-[#ba1a1a] hover:bg-red-700 active:scale-95 text-white text-[10px] sm:text-xs font-bold rounded-lg flex items-center space-x-1 sm:space-x-1.5 transition-all shadow-md shadow-red-100"
          >
            <ShieldAlert className="h-3.5 w-3.5 animate-pulse" />
            <span className="hidden xs:inline">Alerta</span>
            <span className="inline xs:hidden">Alerta</span>
          </button>
        )}

        {/* Real-time Status indicator */}
        <div className="flex items-center space-x-1 bg-green-50 px-2 sm:px-2.5 py-1 rounded-full border border-green-100">
          <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse shrink-0"></span>
          <span className="hidden xs:inline text-[9px] sm:text-[10px] text-green-700 font-bold uppercase tracking-wide">Sync Activo</span>
        </div>

        {/* Notifications Icon with Floating Menu */}
        <div className="relative">
          <button
            onClick={() => setShowNotifMenu(!showNotifMenu)}
            className="p-2 text-[#5c6066] hover:text-[#141414] hover:bg-[#f2f3f6] rounded-lg relative transition-all"
          >
            <Bell className="h-5 w-5" />
            {unreadNotifs.length > 0 && (
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-red-500"></span>
            )}
          </button>

          {showNotifMenu && (
            <div className="absolute right-0 mt-2 w-80 bg-white border border-[#d9dadd] rounded-xl shadow-xl z-50 overflow-hidden">
              <div className="p-3.5 border-b border-[#d9dadd] bg-[#f8f9fc] flex justify-between items-center">
                <span className="text-xs font-extrabold text-[#141414]">Notificaciones Recientes</span>
                <span className="text-[10px] font-bold text-[#005fb8] bg-blue-50 px-2 py-0.5 rounded-full">
                  {unreadNotifs.length} nuevas
                </span>
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-[#d9dadd]">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-xs text-gray-400 font-medium">
                    No tienes alertas pendientes.
                  </div>
                ) : (
                  notifications.map((notif) => (
                    <div
                      key={notif.id}
                      className={`p-3 text-xs transition-all ${notif.read ? "bg-white opacity-70" : "bg-blue-50/40"}`}
                    >
                      <div className="flex justify-between items-start">
                        <span className="font-extrabold text-[#141414] flex items-center space-x-1">
                          {notif.type === "alert" && <AlertTriangle className="h-3 w-3 text-yellow-600 inline mr-1" />}
                          {notif.type === "emergency" && <ShieldAlert className="h-3 w-3 text-red-600 inline mr-1 animate-pulse" />}
                          <span>{notif.title}</span>
                        </span>
                        {!notif.read && (
                          <button
                            onClick={() => onMarkRead(notif.id)}
                            className="text-[10px] font-black text-[#005fb8] hover:underline shrink-0"
                          >
                            Leído
                          </button>
                        )}
                      </div>
                      <p className="text-[#5c6066] mt-1">{notif.body}</p>
                      <span className="text-[9px] text-gray-400 font-mono block mt-1">
                        {new Date(notif.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Settings button */}
        <button className="p-2 text-[#5c6066] hover:text-[#141414] hover:bg-[#f2f3f6] rounded-lg transition-all">
          <Settings className="h-5 w-5" />
        </button>

        {/* User avatar */}
        <div className="flex items-center space-x-2 border-l border-[#d9dadd] pl-3">
          <div className="h-8 w-8 rounded-full bg-[#005fb8] text-white font-extrabold text-xs flex items-center justify-center shadow-inner">
            {session.name[0]}
          </div>
          <span className="hidden lg:inline text-xs font-extrabold text-gray-800">{session.name.split(" ")[0]}</span>
        </div>

      </div>
    </header>
  );
}
