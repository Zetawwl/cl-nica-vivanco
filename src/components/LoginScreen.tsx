import React, { useState } from "react";
import { UserSession } from "../types";
import { Heart, AlertCircle, Loader2 } from "lucide-react";

interface LoginScreenProps {
  onLoginSuccess: (session: UserSession) => void;
}

export default function LoginScreen({ onLoginSuccess }: LoginScreenProps) {
  // Login Form
  const [loginDni, setLoginDni] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Quick Access Demos
  const demos = [
    { name: "Admin General", dni: "00000001", pass: "123", role: "Administrador", desc: "Sedes, analíticas y retrasos" },
    { name: "Dr. Mateo Vivanco", dni: "10000001", pass: "123", role: "Cardiología", desc: "Triaje y fichas clínicas" },
    { name: "María E. Castro (78 años)", dni: "70000002", pass: "123", role: "Adulto Mayor", desc: "Modo de alta accesibilidad" },
    { name: "Juan Carlos Pérez (32 años)", dni: "70000001", pass: "123", role: "Paciente Regular", desc: "Espera activa y chat médico" },
  ];

  const handleDemoClick = (dni: string, pass: string) => {
    setLoginDni(dni);
    setLoginPassword(pass);
    handleLoginDirect(dni, pass);
  };

  const handleLoginDirect = async (dni: string, pass: string) => {
    setIsLoggingIn(true);
    setLoginError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dni, password: pass }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Error de inicio de sesión.");
      }
      onLoginSuccess(data.session);
    } catch (err: any) {
      setLoginError(err.message);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginDni || !loginPassword) {
      setLoginError("Por favor complete todos los campos.");
      return;
    }
    handleLoginDirect(loginDni, loginPassword);
  };

  return (
    <div id="login-screen-root" className="min-h-screen bg-[#f8f9fc] flex flex-col md:flex-row">
      
      {/* Left Column: Brand, Taglines and Dynamic Value Proposition */}
      <div className="hidden md:flex w-full md:w-1/2 bg-[#005fb8] text-white p-8 md:p-16 flex flex-col justify-between relative overflow-hidden">
        
        {/* Subtle decorative grid/circles */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500 rounded-full filter blur-3xl opacity-20 -mr-20 -mt-20"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-700 rounded-full filter blur-3xl opacity-20 -ml-20 -mb-20"></div>

        {/* Brand Header */}
        <div className="relative z-10 flex items-center space-x-3">
          <div className="bg-white text-[#005fb8] p-2.5 rounded-xl shadow-md flex items-center justify-center">
            <Heart className="h-7 w-7 stroke-[2.5]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Clínica Vivanco</h1>
            <p className="text-xs text-blue-200 uppercase tracking-widest font-semibold">Smart Systems</p>
          </div>
        </div>

        {/* Hero Concept Content */}
        <div className="relative z-10 my-12 md:my-auto max-w-lg">
          <span className="bg-blue-500/30 text-blue-100 text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider mb-4 inline-block">
            Predicción y Control en Tiempo Real
          </span>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight mt-3">
            Gestión Inteligente de Esperas y Consultas
          </h2>
          <p className="text-blue-100 text-base md:text-lg mt-4 leading-relaxed font-normal">
            Sincronización en tiempo real con inteligencia predictiva para mitigar retrasos en salas de espera, telemedicina prioritaria y validación inmediata de identidad.
          </p>

          {/* Quick Stats in Hero */}
          <div className="grid grid-cols-3 gap-4 mt-8 pt-8 border-t border-blue-400/30">
            <div>
              <p className="text-2xl font-black text-white">98.4%</p>
              <p className="text-xs text-blue-200">Precisión Predictiva</p>
            </div>
            <div>
              <p className="text-2xl font-black text-white">-35 min</p>
              <p className="text-xs text-blue-200">Espera Promedio</p>
            </div>
            <div>
              <p className="text-2xl font-black text-white">Reniec</p>
              <p className="text-xs text-blue-200">Consulta en Tiempo Real</p>
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="relative z-10 text-xs text-blue-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
          <span>© 2026 Clínica Vivanco. Todos los derechos reservados.</span>
          <span className="flex items-center space-x-1">
            <span className="h-2 w-2 rounded-full bg-green-400 animate-pulse"></span>
            <span className="text-green-300 font-medium">Servidor del CRM en Línea</span>
          </span>
        </div>
      </div>

      {/* Right Column: Form */}
      <div className="w-full md:w-1/2 p-6 md:p-16 flex flex-col justify-center bg-white">
        <div className="max-w-md mx-auto w-full">
          
          {/* Mobile Brand Header */}
          <div className="flex items-center space-x-3 mb-8 md:hidden">
            <div className="bg-[#005fb8] text-white p-2 rounded-xl flex items-center justify-center shadow-md">
              <Heart className="h-6 w-6 stroke-[2.5]" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 leading-none">Clínica Vivanco</h1>
              <p className="text-[10px] text-blue-600 uppercase tracking-wider font-bold mt-1">Smart Systems</p>
            </div>
          </div>

          <div id="login-form-container">
            <div className="mb-6">
              <h3 className="text-2xl font-bold text-gray-900">Ingreso al Sistema</h3>
              <p className="text-sm text-gray-500 mt-1">
                Ingrese su número de DNI y contraseña de acceso de Vivanco Smart Systems.
              </p>
            </div>

            {loginError && (
              <div className="mb-4 p-3.5 bg-red-50 text-red-700 text-xs rounded-lg border border-red-200 flex items-start space-x-2">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{loginError}</span>
              </div>
            )}

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Número de DNI
                </label>
                <div className="relative">
                  <input
                    type="text"
                    maxLength={8}
                    placeholder="DNI de 8 dígitos (Ej: 70000001)"
                    value={loginDni}
                    onChange={(e) => setLoginDni(e.target.value.replace(/\D/g, ""))}
                    className="w-full px-3.5 py-2.5 bg-white border border-[#d9dadd] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#005fb8] focus:bg-white font-mono"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Contraseña
                  </label>
                  <a href="#forgot" className="text-xs font-semibold text-[#005fb8] hover:underline">
                    ¿Olvidó su contraseña?
                  </a>
                </div>
                <input
                  type="password"
                  placeholder="Ingrese su contraseña"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-[#d9dadd] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#005fb8] focus:bg-white"
                />
              </div>

              <button
                type="submit"
                disabled={isLoggingIn}
                className="w-full py-3 px-4 bg-[#005fb8] hover:bg-blue-700 active:scale-[0.98] text-white rounded-lg text-sm font-semibold shadow-md transition-all flex items-center justify-center space-x-2"
              >
                {isLoggingIn ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Verificando Identidad...</span>
                  </>
                ) : (
                  <span>Iniciar Sesión</span>
                )}
              </button>
            </form>

            {/* Quick Access Demo Accounts section */}
            <div className="mt-8 pt-6 border-t border-gray-200">
              <span className="text-xs font-bold text-[#5c6066] uppercase tracking-wider block mb-3">
                Accesos Directos para Pruebas (Un-click)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {demos.map((demo, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleDemoClick(demo.dni, demo.pass)}
                    className="text-left p-3 bg-[#f8f9fc] hover:bg-[#e1f0ff] border border-[#d9dadd] hover:border-blue-300 rounded-xl transition-all cursor-pointer flex flex-col justify-between"
                  >
                    <div className="flex justify-between items-center w-full">
                      <span className="text-xs font-bold text-gray-900">{demo.name}</span>
                      <span className="text-[10px] bg-blue-100 text-[#005fb8] font-bold px-1.5 py-0.5 rounded">
                        {demo.role}
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-500 mt-1 line-clamp-1">{demo.desc}</p>
                    <p className="text-[10px] text-gray-400 mt-1 font-mono">DNI: {demo.dni} · Clave: {demo.pass}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
