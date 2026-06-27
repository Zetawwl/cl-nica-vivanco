import React from "react";
import { UserSession } from "../types";
import { 
  LayoutDashboard, 
  Clock, 
  Users, 
  BrainCircuit, 
  BarChart3, 
  MapPin, 
  Settings, 
  LogOut, 
  ShieldAlert, 
  FileText,
  UserPlus,
  X
} from "lucide-react";

interface SidebarProps {
  session: UserSession;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
  emergencyCount: number;
  onClose?: () => void;
  isMobileView?: boolean;
}

export default function Sidebar({ session, activeTab, setActiveTab, onLogout, emergencyCount, onClose, isMobileView }: SidebarProps) {
  
  // Custom navigation items depending on role
  const isAdmin = session.role === "admin";
  
  const menuItems = [
    { id: "dashboard", label: "Panel Principal", icon: LayoutDashboard },
    { id: "appointments", label: "Citas y Turnos", icon: Clock },
    { id: "patients", label: "Fichas y CRM", icon: Users },
    ...(isAdmin ? [{ id: "register-users", label: "Registro de Usuarios", icon: UserPlus }] : []),
    { id: "ai-delay", label: "Análisis IA", icon: BrainCircuit, badge: "AI" },
    ...(isAdmin ? [
      { id: "analytics", label: "Métricas Ejecutivas", icon: BarChart3 },
      { id: "branches", label: "Multisede & Mapa", icon: MapPin },
    ] : []),
  ];

  return (
    <aside id="sidebar-aside" className={`w-[260px] bg-white border-r border-[#d9dadd] flex flex-col justify-between shrink-0 h-screen sticky top-0 ${isMobileView ? "flex" : "hidden lg:flex"}`}>
      
      {/* Top Profile & Brand Header */}
      <div>
        <div className="p-6 border-b border-[#d9dadd] flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 rounded-xl bg-[#005fb8] text-white flex items-center justify-center font-black shadow-md shadow-blue-200">
              CV
            </div>
            <div>
              <h2 className="text-sm font-black text-[#005fb8] tracking-tight leading-tight">Clínica Vivanco</h2>
              <span className="text-[10px] uppercase font-bold text-[#5c6066] tracking-widest block mt-0.5">
                Sistema CRM v2.0
              </span>
            </div>
          </div>
          {onClose && (
            <button 
              onClick={onClose} 
              className="p-1.5 text-gray-500 hover:bg-gray-100 rounded-lg lg:hidden cursor-pointer"
              title="Cerrar menú"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Current User Card */}
        <div className="px-4 py-4 m-3 bg-[#f8f9fc] rounded-xl border border-[#d9dadd]">
          <div className="flex items-center space-x-3">
            <div className="h-9 w-9 rounded-lg bg-blue-100 text-[#005fb8] font-bold text-xs flex items-center justify-center">
              {session.name.split(" ").slice(0, 2).map(n => n[0]).join("")}
            </div>
            <div className="overflow-hidden">
              <h4 className="text-xs font-bold text-[#141414] truncate">{session.name}</h4>
              <p className="text-[10px] text-[#5c6066] font-semibold uppercase tracking-wider mt-0.5">
                {session.role === "admin" ? "Administrador" : `Dr. - ${session.speciality || "Especialista"}`}
              </p>
            </div>
          </div>
        </div>

        {/* Navigation List Items */}
        <nav className="px-3 mt-4 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-3 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                  isActive
                    ? "bg-[#e1f0ff] text-[#005fb8] border-l-4 border-[#005fb8] pl-2.5"
                    : "text-[#5c6066] hover:bg-[#f2f3f6] hover:text-[#141414]"
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Icon className={`h-4.5 w-4.5 ${isActive ? "text-[#005fb8]" : "text-gray-400"}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className="bg-[#005fb8] text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                    {item.badge}
                  </span>
                )}
                {item.id === "patients" && emergencyCount > 0 && (
                  <span className="bg-red-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full animate-pulse">
                    {emergencyCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Sidebar Footer Info */}
      <div className="p-4 border-t border-[#d9dadd]">
        <div className="text-[11px] text-[#5c6066] font-mono text-center mb-3">
          Ref: DNI {session.dni}
        </div>
        <button
          onClick={onLogout}
          className="w-full flex items-center justify-center space-x-2 py-2.5 px-3 border border-red-200 text-red-600 hover:bg-red-50 text-xs font-bold rounded-lg transition-all"
        >
          <LogOut className="h-4 w-4" />
          <span>Cerrar Sesión</span>
        </button>
      </div>
    </aside>
  );
}
