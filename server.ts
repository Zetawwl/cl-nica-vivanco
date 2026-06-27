import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import * as dotenv from "dotenv";

dotenv.config();

// Initialize Gemini API
const geminiApiKey = process.env.GEMINI_API_KEY || "";
const ai = new GoogleGenAI({
  apiKey: geminiApiKey,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

const app = express();
app.use(express.json());

const PORT = 3000;

// ==========================================
// HIGH-FIDELITY IN-MEMORY CLINICAL DATABASE
// ==========================================

const DECOLECTA_DNI_DB: Record<string, { name: string; email: string; phone: string; birthDate: string; gender: "M" | "F" }> = {
  "70000001": { name: "Juan Carlos Pérez Luna", email: "juan.perez@gmail.com", phone: "+51 987654321", birthDate: "1994-04-12", gender: "M" },
  "70000002": { name: "María Elena Castro Valdivia", email: "maria.castro@gmail.com", phone: "+51 912345678", birthDate: "1948-11-20", gender: "F" },
  "70000003": { name: "Ricardo Alarcón Ríos", email: "ricardo.alarcon@gmail.com", phone: "+51 999888777", birthDate: "1981-08-05", gender: "M" },
  "70000004": { name: "Ana Torres Rojas", email: "ana.torres@gmail.com", phone: "+51 955666777", birthDate: "1990-01-15", gender: "F" },
  "10000001": { name: "Dr. Mateo Vivanco", email: "mateo.vivanco@clinica.com", phone: "+51 944333222", birthDate: "1978-06-15", gender: "M" },
  "10000002": { name: "Dra. Sofía Valenzuela", email: "sofia.valenzuela@clinica.com", phone: "+51 933222111", birthDate: "1985-10-22", gender: "F" },
  "10000003": { name: "Dr. Carlos Mendoza", email: "carlos.mendoza@clinica.com", phone: "+51 922111000", birthDate: "1980-03-04", gender: "M" },
};

const DNI_PASSWORDS: Record<string, string> = {
  "00000001": "123", // Admin
  "10000001": "123", // Doctor Mateo
  "10000002": "123", // Doctor Sofia
  "10000003": "123", // Doctor Carlos
  "70000001": "123", // Patient Juan
  "70000002": "123", // Patient Maria
  "70000003": "123", // Patient Ricardo
};

const CLINIC_STATE = {
  users: [
    { dni: "00000001", name: "Administrador General Vivanco", role: "admin", email: "admin@clinicavivanco.com", phone: "+51 900100200" },
    { dni: "10000001", name: "Dr. Mateo Vivanco", role: "doctor", email: "mateo.vivanco@clinica.com", phone: "+51 944333222", speciality: "Cardiología", branchId: "b1", status: "active" },
    { dni: "10000002", name: "Dra. Sofía Valenzuela", role: "doctor", email: "sofia.valenzuela@clinica.com", phone: "+51 933222111", speciality: "Pediatría", branchId: "b2", status: "active" },
    { dni: "10000003", name: "Dr. Carlos Mendoza", role: "doctor", email: "carlos.mendoza@clinica.com", phone: "+51 922111000", speciality: "Traumatología", branchId: "b1", status: "emergency" },
    { dni: "70000001", name: "Juan Carlos Pérez Luna", role: "patient", email: "juan.perez@gmail.com", phone: "+51 987654321", birthDate: "1994-04-12", gender: "M" },
    { dni: "70000002", name: "María Elena Castro Valdivia", role: "patient", email: "maria.castro@gmail.com", phone: "+51 912345678", birthDate: "1948-11-20", gender: "F" },
    { dni: "70000003", name: "Ricardo Alarcón Ríos", role: "patient", email: "ricardo.alarcon@gmail.com", phone: "+51 999888777", birthDate: "1981-08-05", gender: "M" },
  ],
  branches: [
    { id: "b1", name: "Sede San Isidro", address: "Av. Javier Prado Este 1105", phone: "+51 1 5002010", mapCoords: { lat: -12.0886, lng: -77.0268 }, status: "normal", patientCount: 24, delayMinutes: 0 },
    { id: "b2", name: "Sede Miraflores", address: "Av. Larco 740, Miraflores", phone: "+51 1 5002020", mapCoords: { lat: -12.1221, lng: -77.0305 }, status: "warning", patientCount: 41, delayMinutes: 25 },
    { id: "b3", name: "Sede Surco", address: "Av. Primavera 1280, Surco", phone: "+51 1 5002030", mapCoords: { lat: -12.1124, lng: -76.9856 }, status: "danger", patientCount: 18, delayMinutes: 45 },
  ],
  appointments: [
    {
      id: "a1",
      patientDni: "70000001",
      patientName: "Juan Carlos Pérez Luna",
      doctorDni: "10000001",
      doctorName: "Dr. Mateo Vivanco",
      branchId: "b1",
      date: "2026-06-26",
      originalTime: "09:00",
      scheduledTime: "09:00",
      status: "completed",
      delayMinutes: 0,
      priority: "normal",
      reason: "Chequeo rutinario de presión arterial.",
      vitalsRegistered: true,
    },
    {
      id: "a2",
      patientDni: "70000002",
      patientName: "María Elena Castro Valdivia",
      doctorDni: "10000001",
      doctorName: "Dr. Mateo Vivanco",
      branchId: "b1",
      date: "2026-06-26",
      originalTime: "11:00",
      scheduledTime: "11:45",
      status: "waiting",
      delayMinutes: 45,
      priority: "urgent",
      reason: "Taquicardia leve y dolor de cabeza.",
      vitalsRegistered: true,
    },
    {
      id: "a3",
      patientDni: "70000003",
      patientName: "Ricardo Alarcón Ríos",
      doctorDni: "10000003",
      doctorName: "Dr. Carlos Mendoza",
      branchId: "b1",
      date: "2026-06-26",
      originalTime: "12:00",
      scheduledTime: "12:00",
      status: "checked-in",
      delayMinutes: 0,
      priority: "normal",
      reason: "Control post-operatorio de rodilla izquierda.",
      vitalsRegistered: false,
    },
  ],
  clinicalRecords: [
    {
      id: "cr1",
      date: "2026-03-10",
      patientDni: "70000001",
      doctorDni: "10000001",
      doctorName: "Dr. Mateo Vivanco",
      diagnosis: "Hipertensión controlada",
      treatment: "Losartán 50mg diario, reducción de sodio y ejercicio moderado.",
      notes: "Paciente refiere sentirse bien. Presión registrada en consulta: 122/81 mmHg. Continuar misma dosis.",
      vitals: { bp: "122/81", hr: "74", temp: "36.4", weight: "78" },
    },
    {
      id: "cr2",
      date: "2026-05-15",
      patientDni: "70000002",
      doctorDni: "10000001",
      doctorName: "Dr. Mateo Vivanco",
      diagnosis: "Arritmia sinusal leve",
      treatment: "Seguimiento cardiológico, electrocardiograma de control y Propranolol 10mg condicional.",
      notes: "Paciente de la tercera edad con episodios ocasionales de agitación. Se recomienda evitar cafeína.",
      vitals: { bp: "135/85", hr: "88", temp: "36.2", weight: "62" },
    },
  ],
  notifications: [
    { id: "n1", type: "alert", title: "Retraso en Cardiología", body: "Sede San Isidro reporta retraso de +45 minutos por emergencia en quirófano.", timestamp: new Date().toISOString(), read: false },
    { id: "n2", type: "emergency", title: "Código Rojo en Traumatología", body: "Paciente Ricardo Alarcón requiere asistencia urgente por dolor severo.", timestamp: new Date().toISOString(), read: false },
  ] as any[],
  chatMessages: [
    { id: "m1", fromDni: "10000001", toDni: "70000002", text: "Hola Sra. María, ¿cómo se ha sentido hoy con el nuevo horario?", timestamp: new Date(Date.now() - 3600000).toISOString() },
    { id: "m2", fromDni: "70000002", toDni: "10000001", text: "Buenas tardes doctor Mateo, todavía me canso un poquito al caminar pero la presión está bien.", timestamp: new Date(Date.now() - 1800000).toISOString() },
  ],
};

// Generar nombres aleatorios realistas de Perú para DNI no registrados
const NOMBRES_MASCULINOS = ["Carlos", "Luis", "Jorge", "Mateo", "Ricardo", "Alejandro", "Jose", "Diego", "Hugo", "Gustavo"];
const NOMBRES_FEMENINOS = ["Sofía", "María", "Ana", "Lucía", "Elena", "Rosa", "Gabriela", "Camila", "Carmen", "Isabel"];
const APELLIDOS = ["Vivanco", "Mendoza", "Castro", "Valenzuela", "Pérez", "Luna", "Ríos", "Torres", "Alarcón", "Quispe", "Flores", "Sánchez", "Guerrero"];

function generateRandomPeruvianIdentity(dni: string) {
  const isFemale = parseInt(dni.charAt(dni.length - 1)) % 2 === 0;
  const firstName = isFemale 
    ? NOMBRES_FEMENINOS[Math.floor(Math.random() * NOMBRES_FEMENINOS.length)]
    : NOMBRES_MASCULINOS[Math.floor(Math.random() * NOMBRES_MASCULINOS.length)];
  const secondName = isFemale
    ? NOMBRES_FEMENINOS[(Math.floor(Math.random() * NOMBRES_FEMENINOS.length) + 3) % NOMBRES_FEMENINOS.length]
    : NOMBRES_MASCULINOS[(Math.floor(Math.random() * NOMBRES_MASCULINOS.length) + 3) % NOMBRES_MASCULINOS.length];
  const firstLastName = APELLIDOS[Math.floor(Math.random() * APELLIDOS.length)];
  const secondLastName = APELLIDOS[(Math.floor(Math.random() * APELLIDOS.length) + 2) % APELLIDOS.length];

  const name = `${firstName} ${secondName} ${firstLastName} ${secondLastName}`;
  const username = `${firstName.toLowerCase()}.${firstLastName.toLowerCase()}`;
  return {
    name,
    email: `${username}@gmail.com`,
    phone: `+51 9${Math.floor(10000000 + Math.random() * 90000000)}`,
    birthDate: `19${Math.floor(50 + Math.random() * 50)}-${String(Math.floor(1 + Math.random() * 12)).padStart(2, '0')}-${String(Math.floor(1 + Math.random() * 28)).padStart(2, '0')}`,
    gender: isFemale ? "F" : "M" as "M" | "F"
  };
}

// ==========================================
// REST API ENDPOINTS
// ==========================================

// 1. DNI Lookup (Decolecta Mock API)
app.get("/api/dni/lookup/:dni", (req, res) => {
  const { dni } = req.params;
  if (!dni || dni.length !== 8) {
    return res.status(400).json({ error: "El DNI debe tener exactamente 8 caracteres numéricos." });
  }

  const existing = DECOLECTA_DNI_DB[dni];
  if (existing) {
    return res.json({ success: true, dni, ...existing, source: "decolecta_api" });
  }

  // Generar datos aleatorios realistas si no existe pero el DNI es válido
  const randomIdentity = generateRandomPeruvianIdentity(dni);
  return res.json({ success: true, dni, ...randomIdentity, source: "decolecta_api_generated" });
});

// 2. Auth: Login (Using DNI and Password)
app.post("/api/auth/login", (req, res) => {
  const { dni, password } = req.body;
  if (!dni || !password) {
    return res.status(400).json({ error: "DNI y contraseña requeridos." });
  }

  const storedPassword = DNI_PASSWORDS[dni] || "123"; // fallback simple para cuentas nuevas
  if (password !== storedPassword) {
    return res.status(401).json({ error: "Contraseña incorrecta." });
  }

  const user = CLINIC_STATE.users.find(u => u.dni === dni);
  if (!user) {
    // Si no está en CLINIC_STATE pero está en DECOLECTA, creamos su perfil por defecto
    const lookup = DECOLECTA_DNI_DB[dni] || generateRandomPeruvianIdentity(dni);
    const newUser = {
      dni,
      name: lookup.name,
      role: "patient" as const,
      email: lookup.email,
      phone: lookup.phone,
    };
    CLINIC_STATE.users.push(newUser);
    return res.json({ success: true, session: newUser });
  }

  return res.json({ success: true, session: user });
});

// 3. Auth: Register (DNI based with Decolecta validation)
app.post("/api/auth/register", (req, res) => {
  const { dni, password, name, email, phone, role, speciality, branchId } = req.body;
  if (!dni || !password) {
    return res.status(400).json({ error: "DNI y contraseña requeridos." });
  }

  const existingUser = CLINIC_STATE.users.find(u => u.dni === dni);
  if (existingUser) {
    return res.status(400).json({ error: "Este DNI ya está registrado en el sistema." });
  }

  const newUser = {
    dni,
    name,
    role: role || "patient",
    email,
    phone,
    speciality,
    branchId,
  };

  CLINIC_STATE.users.push(newUser);
  DNI_PASSWORDS[dni] = password;

  return res.json({ success: true, session: newUser });
});

// 4. Get complete database (for real-time synchronization in UI)
app.get("/api/db", (req, res) => {
  res.json(CLINIC_STATE);
});

// 5. Create appointment
app.post("/api/appointments/create", (req, res) => {
  const { patientDni, patientName, doctorDni, originalTime, date, reason, priority, branchId } = req.body;

  const doctor = CLINIC_STATE.users.find(u => u.dni === doctorDni);
  const doctorName = doctor ? doctor.name : "Médico Vivanco";

  const newAppointment = {
    id: `a${Date.now()}`,
    patientDni,
    patientName,
    doctorDni,
    doctorName,
    branchId: branchId || "b1",
    date: date || "2026-06-26",
    originalTime,
    scheduledTime: originalTime,
    status: "scheduled" as const,
    delayMinutes: 0,
    priority: priority || "normal",
    reason: reason || "Consulta General",
    vitalsRegistered: false,
  };

  CLINIC_STATE.appointments.push(newAppointment);

  // Auto notification
  CLINIC_STATE.notifications.push({
    id: `n${Date.now()}`,
    type: "general",
    title: "Nueva Cita Agendada",
    body: `Cita registrada para ${patientName} con el ${doctorName} a las ${originalTime}.`,
    timestamp: new Date().toISOString(),
    read: false,
  });

  res.json({ success: true, appointment: newAppointment });
});

// 5b. Update appointment (Edit)
app.post("/api/appointments/update", (req, res) => {
  const { id, patientDni, patientName, doctorDni, originalTime, date, reason, priority, branchId, status } = req.body;
  const appt = CLINIC_STATE.appointments.find(a => a.id === id);
  if (!appt) {
    return res.status(404).json({ error: "Cita no encontrada." });
  }

  const doctor = CLINIC_STATE.users.find(u => u.dni === doctorDni);
  const doctorName = doctor ? doctor.name : "Médico Vivanco";

  appt.patientDni = patientDni || appt.patientDni;
  appt.patientName = patientName || appt.patientName;
  appt.doctorDni = doctorDni || appt.doctorDni;
  appt.doctorName = doctorName;
  appt.originalTime = originalTime || appt.originalTime;
  appt.scheduledTime = originalTime || appt.scheduledTime;
  appt.date = date || appt.date;
  appt.reason = reason || appt.reason;
  appt.priority = priority || appt.priority;
  appt.branchId = branchId || appt.branchId;
  appt.status = status || appt.status;

  res.json({ success: true, appointment: appt });
});

// 5c. Delete appointment
app.post("/api/appointments/delete", (req, res) => {
  const { id } = req.body;
  const initialLength = CLINIC_STATE.appointments.length;
  CLINIC_STATE.appointments = CLINIC_STATE.appointments.filter(a => a.id !== id);

  if (CLINIC_STATE.appointments.length === initialLength) {
    return res.status(404).json({ error: "Cita no encontrada." });
  }

  res.json({ success: true });
});

// 6. Postpone appointment
app.post("/api/appointments/postpone", (req, res) => {
  const { appointmentId, minutes } = req.body;
  const appt = CLINIC_STATE.appointments.find(a => a.id === appointmentId);
  if (!appt) {
    return res.status(404).json({ error: "Cita no encontrada." });
  }

  appt.delayMinutes = (appt.delayMinutes || 0) + minutes;
  appt.status = "delayed";

  // Calcular nueva hora programada
  const [hours, mins] = appt.originalTime.split(":").map(Number);
  let totalMins = hours * 60 + mins + appt.delayMinutes;
  const newHours = Math.floor(totalMins / 60) % 24;
  const newMins = totalMins % 60;
  appt.scheduledTime = `${String(newHours).padStart(2, '0')}:${String(newMins).padStart(2, '0')}`;

  // Notify real-time SMS trigger
  CLINIC_STATE.notifications.push({
    id: `n${Date.now()}`,
    type: "delay",
    title: "Cita Reprogramada",
    body: `La cita de ${appt.patientName} se ha pospuesto +${minutes} min. Nueva hora: ${appt.scheduledTime}.`,
    timestamp: new Date().toISOString(),
    targetDni: appt.patientDni,
    read: false,
  });

  res.json({ success: true, appointment: appt });
});

// 7. Update status of appointment (Checked-in, In-Consultation, Completed, etc.)
app.post("/api/appointments/update-status", (req, res) => {
  const { appointmentId, status } = req.body;
  const appt = CLINIC_STATE.appointments.find(a => a.id === appointmentId);
  if (!appt) {
    return res.status(404).json({ error: "Cita no encontrada." });
  }

  appt.status = status;

  // Si pasa a consulta, el médico está activo
  if (status === "in-consultation") {
    const doc = CLINIC_STATE.users.find(u => u.dni === appt.doctorDni);
    if (doc) doc.status = "active";
  }

  res.json({ success: true, appointment: appt });
});

// 8. Register patient vitals
app.post("/api/appointments/add-vitals", (req, res) => {
  const { appointmentId, bp, hr, temp, weight } = req.body;
  const appt = CLINIC_STATE.appointments.find(a => a.id === appointmentId);
  if (!appt) {
    return res.status(404).json({ error: "Cita no encontrada." });
  }

  appt.vitalsRegistered = true;

  // Add clinical entry outline or save directly
  const recordIndex = CLINIC_STATE.clinicalRecords.findIndex(r => r.patientDni === appt.patientDni && r.date === appt.date);
  if (recordIndex >= 0) {
    CLINIC_STATE.clinicalRecords[recordIndex].vitals = { bp, hr, temp, weight };
  } else {
    CLINIC_STATE.clinicalRecords.push({
      id: `cr${Date.now()}`,
      date: appt.date,
      patientDni: appt.patientDni,
      doctorDni: appt.doctorDni,
      doctorName: appt.doctorName,
      diagnosis: "En espera / Triaje completado",
      treatment: "Sintomático",
      notes: "Triaje realizado por recepción.",
      vitals: { bp, hr, temp, weight }
    });
  }

  res.json({ success: true, appointment: appt });
});

// 9. Add Clinical Record (Ficha Clínica Digital)
app.post("/api/clinical-records/add", (req, res) => {
  const { patientDni, doctorDni, diagnosis, treatment, notes, bp, hr, temp, weight } = req.body;

  const doctor = CLINIC_STATE.users.find(u => u.dni === doctorDni);
  const doctorName = doctor ? doctor.name : "Médico Vivanco";

  const newRecord = {
    id: `cr${Date.now()}`,
    date: new Date().toISOString().split("T")[0],
    patientDni,
    doctorDni,
    doctorName,
    diagnosis,
    treatment,
    notes,
    vitals: bp ? { bp, hr, temp, weight } : undefined,
  };

  CLINIC_STATE.clinicalRecords.push(newRecord);

  // Complete active appointments
  CLINIC_STATE.appointments.forEach(a => {
    if (a.patientDni === patientDni && a.doctorDni === doctorDni && a.status !== "completed") {
      a.status = "completed";
    }
  });

  res.json({ success: true, record: newRecord });
});

// 10. AI Predictive Action: Notify affected patients
app.post("/api/notifications/notify-patients", (req, res) => {
  const { messageText, reason } = req.body;

  // Marcar citas retrasadas
  CLINIC_STATE.appointments.forEach(appt => {
    if (appt.status === "waiting" || appt.status === "scheduled") {
      appt.status = "delayed";
      appt.delayMinutes = (appt.delayMinutes || 0) + 15;
    }
  });

  // Agregar alertas masivas en las notificaciones
  const emergencyNotification = {
    id: `n${Date.now()}`,
    type: "alert" as const,
    title: "AI Delay Alert: Notificaciones Enviadas",
    body: `Alerta masiva enviada a pacientes por: ${reason || "Conflicto de agendas"}. Mensaje: "${messageText}"`,
    timestamp: new Date().toISOString(),
    read: false,
  };

  CLINIC_STATE.notifications.unshift(emergencyNotification);

  res.json({ success: true, notification: emergencyNotification });
});

// 11. Read notification
app.post("/api/notifications/read", (req, res) => {
  const { notificationId } = req.body;
  const notif = CLINIC_STATE.notifications.find(n => n.id === notificationId);
  if (notif) {
    notif.read = true;
  }
  res.json({ success: true });
});

// 12. Send Doctor-Patient Message
app.post("/api/chat/send", (req, res) => {
  const { fromDni, toDni, text } = req.body;

  const newMsg = {
    id: `m${Date.now()}`,
    fromDni,
    toDni,
    text,
    timestamp: new Date().toISOString(),
  };

  CLINIC_STATE.chatMessages.push(newMsg);

  res.json({ success: true, message: newMsg });
});

// ==========================================
// SECURE SERVER-SIDE GEMINI AI COPILOT
// ==========================================
app.post("/api/copilot/chat", async (req, res) => {
  const { message, userContext, history } = req.body;

  if (!geminiApiKey) {
    return res.json({
      text: "Hola, soy el Copiloto Inteligente de Clínica Vivanco. Para respuestas inteligentes detalladas, por favor configura tu GEMINI_API_KEY en la sección Secrets de AI Studio. Actualmente funcionando en modo asistente simplificado.\n\n[Sugerencia técnica: Veo que estás analizando el retraso de turnos en Cardiología. Dr. Mateo tiene un impacto de +45 mins. ¿Deseas que notifique automáticamente a los pacientes afectados?]"
    });
  }

  try {
    const formattedHistory = history ? history.map((h: any) => ({
      role: h.role === "user" ? "user" : "model",
      parts: [{ text: h.text }]
    })) : [];

    const promptText = `
    Eres "Vivanco AI Copilot", el asistente inteligente y predictivo de Clínica Vivanco.
    La clínica tiene sedes en San Isidro, Miraflores y Surco. Ofrecemos especialidades como Cardiología, Pediatría y Traumatología.
    
    Contexto de usuario actual:
    - Nombre: ${userContext?.name || "Usuario de la Clínica"}
    - Rol: ${userContext?.role || "Desconocido"}
    - DNI: ${userContext?.dni || "Desconocido"}
    ${userContext?.speciality ? `- Especialidad: ${userContext.speciality}` : ""}

    Instrucciones de comportamiento:
    1. Si eres consultado por el médico o administrador, ayúdalos a gestionar la clínica, predecir retrasos en turnos, y sugerir estrategias de optimización para mitigar los tiempos de espera de los pacientes.
    2. Si el usuario es un paciente, habla con mucha empatía, calidez y un tono que tranquilice su espera. Responde preguntas médicas generales (aclarando siempre que debe consultar formalmente a su médico de cabecera) y explícale por qué hay variaciones en los horarios de atención (emergencias imprevistas de código rojo, etc.).
    3. Brinda recomendaciones claras, concisas y profesionales. Habla en español de manera natural.

    Mensaje del usuario: "${message}"
    `;

    const chatSession = ai.chats.create({
      model: "gemini-3.5-flash",
      config: {
        systemInstruction: "Eres Vivanco AI Copilot, el asistente inteligente líder del CRM y sistemas de la Clínica Vivanco. Eres proactivo, empático, preciso y profesional.",
      }
    });

    // We can run general generateContent for simplicity
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
    });

    res.json({ text: response.text });
  } catch (err: any) {
    console.error("Gemini Copilot Error:", err);
    res.json({
      text: "Disculpa, hubo un problema al procesar tu solicitud con el motor de IA. Sin embargo, nuestro sistema inteligente de Clínica Vivanco sugiere reprogramar las citas de triaje de la tarde para aliviar la carga de la Sede Miraflores."
    });
  }
});

// ==========================================
// VITE DEV SERVER OR STATIC SERVING MIDDLEWARE
// ==========================================
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
