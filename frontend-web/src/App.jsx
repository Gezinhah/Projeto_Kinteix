import { useEffect, useMemo, useState } from "react";
import { getPatientsApi, loginApi, pingApi } from "./api";
import { seedState, sessionKey, storageKey } from "./data";

const navItems = [
  { id: "dashboard", label: "Dashboard" },
  { id: "patients", label: "Pacientes" },
  { id: "exercises", label: "Exercicios" },
  { id: "prescriptions", label: "Prescricoes" },
  { id: "schedule", label: "Agenda" },
];

const pillClass = {
  Liberado: "ok",
  "Em tratamento": "ok",
  Atencao: "warn",
  Bloqueado: "bad",
  Solicitado: "warn",
  Confirmado: "ok",
  Cancelado: "bad",
};

const humanStatus = {
  Atencao: "Atenção",
};

function loadJSON(key, fallback) {
  const raw = localStorage.getItem(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function saveJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function Pill({ children, tone = "ok" }) {
  return <span className={`pill ${tone}`}>{children}</span>;
}

function StatCard({ label, value, hint }) {
  return (
    <article className="card stat">
      <label>{label}</label>
      <strong>{value}</strong>
      <small>{hint}</small>
    </article>
  );
}

function Table({ columns, rows, emptyText }) {
  return (
    <div className="tableWrap">
      <table className="table">
        <thead>
          <tr>
            {columns.map((column) => <th key={column}>{column}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.length ? rows : <tr><td colSpan={columns.length}><div className="empty">{emptyText}</div></td></tr>}
        </tbody>
      </table>
    </div>
  );
}

function labelForStatus(status) {
  return humanStatus[status] || status;
}

function App() {
  const [state, setState] = useState(() => loadJSON(storageKey, seedState));
  const [session, setSession] = useState(() => loadJSON(sessionKey, null));
  const [activeView, setActiveView] = useState("dashboard");
  const [showPatientForm, setShowPatientForm] = useState(false);
  const [showExerciseForm, setShowExerciseForm] = useState(false);
  const [patientSearch, setPatientSearch] = useState("");
  const [apiStatus, setApiStatus] = useState("checking");

  useEffect(() => {
    saveJSON(storageKey, state);
  }, [state]);

  useEffect(() => {
    if (session) saveJSON(sessionKey, session);
    else localStorage.removeItem(sessionKey);
  }, [session]);

  useEffect(() => {
    let active = true;
    pingApi()
      .then(() => active && setApiStatus("online"))
      .catch(() => active && setApiStatus("offline"));
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!session || apiStatus !== "online") return;
    getPatientsApi(session.token)
      .then((patients) => {
        if (Array.isArray(patients) && patients.length) {
          setState((current) => ({ ...current, patients }));
        }
      })
      .catch(() => {});
  }, [session, apiStatus]);

  const stats = useMemo(
    () => ({
      patients: state.patients.length,
      exercises: state.exercises.length,
      prescriptions: state.prescriptions.length,
      schedules: state.schedules.length,
    }),
    [state]
  );

  const currentTitle = navItems.find((item) => item.id === activeView)?.label ?? "Dashboard";
  const patientInAttention = state.patients.find((patient) => patient.status === "Atencao");
  const recentPrescriptions = state.prescriptions.slice(0, 2);
  const recentSchedules = state.schedules.slice(0, 3);
  const lastPatient = state.patients[0];
  const lastExercise = state.exercises[0];

  function resetData() {
    setState(structuredClone(seedState));
  }

  async function handleLogin(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email"));
    const password = String(form.get("password"));

    try {
      const payload = await loginApi(email, password);
      setSession({
        name: payload?.name || "Fisioterapeuta",
        email,
        token: payload?.token || payload?.accessToken || "demo-token",
      });
      return;
    } catch {
      const user = state.users.find((item) => item.email === email && item.password === password);
      if (!user) {
        window.alert("Login invalido. Use fisio@kinetix.com / 123456");
        return;
      }
      setSession({ name: user.name, email: user.email, token: "local-demo-token" });
    }
  }

  function handleAddPatient(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const next = {
      id: Date.now(),
      name: String(form.get("name")),
      age: Number(form.get("age")),
      focus: String(form.get("focus")),
      status: String(form.get("status")),
      pain: Number(form.get("pain")),
    };
    setState((current) => ({ ...current, patients: [next, ...current.patients] }));
    event.currentTarget.reset();
    setShowPatientForm(false);
  }

  function handleAddExercise(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const next = {
      id: Date.now(),
      name: String(form.get("name")),
      level: String(form.get("level")),
      duration: String(form.get("duration")),
      status: String(form.get("status")),
    };
    setState((current) => ({ ...current, exercises: [next, ...current.exercises] }));
    event.currentTarget.reset();
    setShowExerciseForm(false);
  }

  function handleAddPrescription(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const next = {
      id: Date.now(),
      patientId: Number(form.get("patientId")),
      title: String(form.get("title")),
      frequency: String(form.get("frequency")),
      note: String(form.get("note")),
      exerciseIds: form.getAll("exerciseIds").map(Number),
    };
    setState((current) => ({ ...current, prescriptions: [next, ...current.prescriptions] }));
    window.alert("Prescricao salva com sucesso.");
    event.currentTarget.reset();
  }

  function handleAddSchedule(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const next = {
      id: Date.now(),
      patient: String(form.get("patient")),
      date: String(form.get("date")),
      time: String(form.get("time")),
      status: String(form.get("status")),
    };
    setState((current) => ({ ...current, schedules: [next, ...current.schedules] }));
    event.currentTarget.reset();
  }

  const filteredPatients = state.patients.filter((patient) =>
    `${patient.name} ${patient.focus}`.toLowerCase().includes(patientSearch.toLowerCase())
  );

  if (!session) {
    return (
      <div className="loginWrap">
        <section className="loginCard">
          <div className="loginHero">
            <Pill tone="ok">HealthTech ODS 3</Pill>
            <h1>KINETIX</h1>
            <p>O painel do fisioterapeuta com login, pacientes, exercicios, prescricao e agenda.</p>
            <div className="loginList">
              <div><strong>Login demo:</strong> fisio@kinetix.com</div>
              <div><strong>Senha demo:</strong> 123456</div>
              <div><strong>Fluxo pronto:</strong> dashboard, cadastro, prescricao e agenda local</div>
            </div>
          </div>
          <form className="loginForm" onSubmit={handleLogin}>
            <div>
              <h2>Entrar no painel</h2>
              <p>Use a conta demo para abrir o site e ver o andamento.</p>
            </div>
            <label className="field">
              <span>E-mail</span>
              <input name="email" type="email" defaultValue="fisio@kinetix.com" required />
            </label>
            <label className="field">
              <span>Senha</span>
              <input name="password" type="password" defaultValue="123456" required />
            </label>
            <button className="btn primary" type="submit">Acessar painel</button>
            <div className="notice">
              API: {apiStatus === "online" ? "conectada" : apiStatus === "offline" ? "offline, usando dados locais" : "testando conexao..."}
            </div>
          </form>
        </section>
      </div>
    );
  }

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <Pill tone="ok">Kinetix Web</Pill>
          <h1>KINETIX</h1>
          <p>Painel do fisioterapeuta para cadastros, prescricao e agenda.</p>
        </div>
        <nav className="nav">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={activeView === item.id ? "active" : ""}
              onClick={() => setActiveView(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>
        <div className="footerNote">
          Sprint atual: base funcional do painel.
          <br />
          API: {apiStatus === "online" ? "online" : "aguardando backend"}
        </div>
      </aside>

      <main className="main">
        <div className="topbar">
          <div>
            <h2>{currentTitle}</h2>
            <div className="meta">Bem-vindo, {session.name}</div>
          </div>
          <div className="actions">
            <button className="btn ghost" onClick={resetData}>Resetar dados</button>
            <button className="btn danger" type="button" onClick={() => setSession(null)}>Sair</button>
          </div>
        </div>

        {activeView === "dashboard" && (
          <>
            <section className="hero card">
              <div>
                <Pill tone={apiStatus === "online" ? "ok" : "warn"}>
                  API {apiStatus === "online" ? "online" : "local"}
                </Pill>
                <h3>Fluxo clinico preparado para evoluir com a API</h3>
                <p>
                  O painel ja entrega uma base visual forte para cadastro, prescricao e agenda, enquanto a
                  integracao real com o backend amadurece.
                </p>
              </div>
              <div className="heroStats">
                <div>
                  <span>Fisioterapeuta logado</span>
                  <strong>{session.name}</strong>
                </div>
                <div>
                  <span>Estado do site</span>
                  <strong>{apiStatus === "online" ? "Integrado" : "Demo local"}</strong>
                </div>
              </div>
            </section>

            <section className="stats">
              <StatCard label="Pacientes ativos" value={stats.patients} hint="Cadastros locais prontos para evoluir para API." />
              <StatCard label="Exercicios" value={stats.exercises} hint="Base inicial para prescricao e ficha." />
              <StatCard label="Prescricoes" value={stats.prescriptions} hint="Fluxo de acompanhamento ja iniciado." />
              <StatCard label="Agendamentos" value={stats.schedules} hint="Agenda basica para validacao da experiencia." />
            </section>

            <section className="split">
              <article className="card panel">
                <h3>Visao geral</h3>
                <div className="miniGrid">
                  <div className="miniStat">
                    <label>Paciente em atencao</label>
                    <strong>{patientInAttention?.name ?? "Nenhum"}</strong>
                  </div>
                  <div className="miniStat">
                    <label>Ultimo agendamento</label>
                    <strong>{state.schedules[0]?.time ?? "--:--"}</strong>
                  </div>
                  <div className="miniStat">
                    <label>Ultimo paciente</label>
                    <strong>{lastPatient?.name ?? "Sem cadastro"}</strong>
                  </div>
                  <div className="miniStat">
                    <label>Ultimo exercicio</label>
                    <strong>{lastExercise?.name ?? "Sem item"}</strong>
                  </div>
                </div>
              </article>
              <article className="card panel">
                <h3>Atalhos</h3>
                <div className="actions">
                  <button className="btn primary" type="button" onClick={() => setActiveView("patients")}>Novo paciente</button>
                  <button className="btn ghost" type="button" onClick={() => setActiveView("exercises")}>Novo exercicio</button>
                  <button className="btn ghost" type="button" onClick={() => setActiveView("prescriptions")}>Criar prescricao</button>
                  <button className="btn ghost" type="button" onClick={() => setActiveView("schedule")}>Abrir agenda</button>
                </div>
                <div className="notice" style={{ marginTop: 16 }}>
                  Login demo: <strong>fisio@kinetix.com</strong> / <strong>123456</strong>
                </div>
              </article>
            </section>
          </>
        )}

        {activeView === "patients" && (
          <section className="card panel">
            <div className="sectionHeader">
              <div>
                <h3>Pacientes</h3>
                <p>Cadastre e acompanhe os pacientes com foco, dor e status clinico.</p>
              </div>
              <Pill tone="ok">{filteredPatients.length} visiveis</Pill>
            </div>
            <div className="toolbar">
              <input
                className="search"
                placeholder="Buscar paciente por nome ou foco"
                value={patientSearch}
                onChange={(event) => setPatientSearch(event.target.value)}
              />
              <button className="btn primary" type="button" onClick={() => setShowPatientForm((value) => !value)}>
                {showPatientForm ? "Fechar formulario" : "Adicionar paciente"}
              </button>
            </div>

            {showPatientForm && (
              <form className="formGrid formCard" onSubmit={handleAddPatient}>
                <label className="field">
                  <span>Nome</span>
                  <input name="name" required />
                </label>
                <label className="field">
                  <span>Idade</span>
                  <input name="age" type="number" min="1" required />
                </label>
                <label className="field full">
                  <span>Foco</span>
                  <input name="focus" placeholder="Lombar, joelho, ombro..." required />
                </label>
                <label className="field">
                  <span>Status</span>
                  <select name="status" defaultValue="Em tratamento">
                    <option>Em tratamento</option>
                    <option>Atencao</option>
                    <option>Liberado</option>
                  </select>
                </label>
                <label className="field">
                  <span>Dor atual</span>
                  <input name="pain" type="number" min="0" max="10" defaultValue="0" required />
                </label>
                <div className="full">
                  <button className="btn primary" type="submit">Salvar paciente</button>
                </div>
              </form>
            )}

            <Table
              columns={["Nome", "Idade", "Foco", "Status", "Dor"]}
              rows={filteredPatients.map((patient) => (
                <tr key={patient.id}>
                  <td>{patient.name}</td>
                  <td>{patient.age}</td>
                  <td>{patient.focus}</td>
                  <td><Pill tone={pillClass[patient.status] ?? "ok"}>{labelForStatus(patient.status)}</Pill></td>
                  <td>{patient.pain}/10</td>
                </tr>
              ))}
              emptyText="Nenhum paciente encontrado."
            />
          </section>
        )}

        {activeView === "exercises" && (
          <section className="card panel">
            <div className="sectionHeader">
              <div>
                <h3>Exercicios</h3>
                <p>Base para prescricao, bloqueio por dor e ficha do paciente.</p>
              </div>
              <Pill tone="warn">Atenção clinica</Pill>
            </div>
            <div className="toolbar">
              <button className="btn primary" type="button" onClick={() => setShowExerciseForm((value) => !value)}>
                {showExerciseForm ? "Fechar formulario" : "Adicionar exercicio"}
              </button>
            </div>

            {showExerciseForm && (
              <form className="formGrid formCard" onSubmit={handleAddExercise}>
                <label className="field">
                  <span>Nome</span>
                  <input name="name" required />
                </label>
                <label className="field">
                  <span>Nivel</span>
                  <select name="level" defaultValue="Basico">
                    <option>Basico</option>
                    <option>Intermediario</option>
                    <option>Avancado</option>
                  </select>
                </label>
                <label className="field full">
                  <span>Duracao</span>
                  <input name="duration" placeholder="10 min" required />
                </label>
                <label className="field">
                  <span>Status</span>
                  <select name="status" defaultValue="Liberado">
                    <option>Liberado</option>
                    <option>Atencao</option>
                    <option>Bloqueado</option>
                  </select>
                </label>
                <div className="full">
                  <button className="btn primary" type="submit">Salvar exercicio</button>
                </div>
              </form>
            )}

            <Table
              columns={["Exercicio", "Nivel", "Duracao", "Status"]}
              rows={state.exercises.map((exercise) => (
                <tr key={exercise.id}>
                  <td>{exercise.name}</td>
                  <td>{exercise.level}</td>
                  <td>{exercise.duration}</td>
                  <td><Pill tone={pillClass[exercise.status] ?? "ok"}>{labelForStatus(exercise.status)}</Pill></td>
                </tr>
              ))}
              emptyText="Nenhum exercicio cadastrado."
            />
          </section>
        )}

        {activeView === "prescriptions" && (
          <section className="card panel">
            <div className="sectionHeader">
              <div>
                <h3>Prescricao digital</h3>
                <p>Monte a ficha do paciente com exercicios selecionados e orientacoes clinicas.</p>
              </div>
              <Pill tone="ok">{recentPrescriptions.length} recentes</Pill>
            </div>
            <form className="formGrid formCard" onSubmit={handleAddPrescription}>
              <label className="field">
                <span>Paciente</span>
                <select name="patientId" defaultValue={state.patients[0]?.id}>
                  {state.patients.map((patient) => (
                    <option key={patient.id} value={patient.id}>{patient.name}</option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Titulo</span>
                <input name="title" defaultValue="Reabilitacao funcional" required />
              </label>
              <label className="field">
                <span>Frequencia</span>
                <input name="frequency" defaultValue="3x semana" required />
              </label>
              <label className="field full">
                <span>Observacao</span>
                <textarea name="note" defaultValue="Executar com supervisao e interromper se a dor subir acima de 6." />
              </label>
              <div className="field full">
                <span>Exercicios incluidos</span>
                <div className="checkGrid">
                  {state.exercises.map((exercise) => (
                    <label className="checkCard" key={exercise.id}>
                      <input type="checkbox" name="exerciseIds" value={exercise.id} defaultChecked={exercise.id === 1} />
                      <span>{exercise.name}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="full">
                <button className="btn primary" type="submit">Salvar prescricao</button>
              </div>
            </form>

            <div className="stack">
              {recentPrescriptions.length ? (
                recentPrescriptions.map((prescription) => {
                  const patient = state.patients.find((candidate) => candidate.id === prescription.patientId);
                  return (
                    <article className="prescriptionCard" key={prescription.id}>
                      <div className="prescriptionHeader">
                        <strong>{prescription.title}</strong>
                        <Pill tone="ok">{prescription.frequency}</Pill>
                      </div>
                      <div className="muted">Paciente: {patient?.name ?? "Desconhecido"}</div>
                      <p>{prescription.note}</p>
                      <div className="exerciseChips">
                        {prescription.exerciseIds.map((exerciseId) => {
                          const exercise = state.exercises.find((candidate) => candidate.id === exerciseId);
                          return exercise ? <span key={exerciseId} className="chip">{exercise.name}</span> : null;
                        })}
                      </div>
                    </article>
                  );
                })
              ) : (
                <div className="empty">Nenhuma prescricao criada.</div>
              )}
            </div>
          </section>
        )}

        {activeView === "schedule" && (
          <section className="card panel">
            <div className="sectionHeader">
              <div>
                <h3>Agenda</h3>
                <p>Controle pedidos, confirmações e proximos atendimentos.</p>
              </div>
              <Pill tone="ok">{recentSchedules.length} proximos</Pill>
            </div>
            <form className="formGrid formCard" onSubmit={handleAddSchedule}>
              <label className="field">
                <span>Paciente</span>
                <select name="patient" defaultValue={state.patients[0]?.name}>
                  {state.patients.map((patient) => (
                    <option key={patient.id}>{patient.name}</option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Data</span>
                <input name="date" defaultValue="20/06/2026" required />
              </label>
              <label className="field">
                <span>Horario</span>
                <input name="time" defaultValue="15:00" required />
              </label>
              <label className="field">
                <span>Status</span>
                <select name="status" defaultValue="Solicitado">
                  <option>Solicitado</option>
                  <option>Confirmado</option>
                  <option>Cancelado</option>
                </select>
              </label>
              <div className="full">
                <button className="btn primary" type="submit">Adicionar agendamento</button>
              </div>
            </form>

            <Table
              columns={["Paciente", "Data", "Horario", "Status"]}
              rows={state.schedules.map((schedule) => (
                <tr key={schedule.id}>
                  <td>{schedule.patient}</td>
                  <td>{schedule.date}</td>
                  <td>{schedule.time}</td>
                  <td><Pill tone={pillClass[schedule.status] ?? "ok"}>{labelForStatus(schedule.status)}</Pill></td>
                </tr>
              ))}
              emptyText="Nenhum agendamento ainda."
            />
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
