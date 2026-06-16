export const storageKey = "kinetix-web-state";
export const sessionKey = "kinetix-web-session";

export const seedState = {
  users: [{ email: "fisio@kinetix.com", password: "123456", name: "Dra. Marina Costa", role: "Fisioterapeuta" }],
  patients: [
    { id: 1, name: "Joao Lima", age: 29, focus: "Lombar", status: "Em tratamento", pain: 3 },
    { id: 2, name: "Ana Souza", age: 41, focus: "Joelho", status: "Atencao", pain: 7 },
  ],
  exercises: [
    { id: 1, name: "Ponte de gluteo", level: "Basico", duration: "12 min", status: "Liberado" },
    { id: 2, name: "Agachamento assistido", level: "Intermediario", duration: "10 min", status: "Atencao" },
    { id: 3, name: "Alongamento de posterior", level: "Basico", duration: "8 min", status: "Liberado" },
  ],
  prescriptions: [
    { id: 1, patientId: 1, title: "Reforco lombar", frequency: "3x semana", note: "Executar sem dor acima de 4.", exerciseIds: [1, 3] },
  ],
  schedules: [{ id: 1, patient: "Joao Lima", date: "18/06/2026", time: "14:30", status: "Confirmado" }],
};
