import { useState } from "react";
import { featuredProviders, searchSuggestions } from "./data";
import "./styles.css";

function Pill({ children, tone = "ok" }) {
  return <span className={`pill ${tone}`}>{children}</span>;
}

function ProviderCard({ item }) {
  const tags = Array.isArray(item.tags) ? item.tags : [];

  return (
    <article className="providerCard">
      <div className="providerHeader">
        <div>
          <Pill tone={item.kind === "clinica" ? "ok" : "warn"}>
            {item.kind === "clinica" ? "Clinica" : "Fisioterapeuta"}
          </Pill>
          <h3>{item.name}</h3>
          <p>{item.specialty}</p>
        </div>
        <strong className="rating">{item.rating}</strong>
      </div>

      <div className="providerMeta">
        <span>{item.location}</span>
        <span>{item.distance}</span>
        <span>{item.availability}</span>
      </div>

      <p className="providerDescription">{item.description}</p>

      <div className="providerFooter">
        <div className="chips">
          {tags.map((tag) => (
            <span className="chip" key={tag}>
              {tag}
            </span>
          ))}
        </div>
        <button className="btn ghost" type="button">
          Ver perfil
        </button>
      </div>
    </article>
  );
}

function App() {
  const [query, setQuery] = useState("");

  const normalizedQuery = query.trim().toLowerCase();
  const visibleProviders = featuredProviders.filter((provider) => {
    if (!normalizedQuery) return true;

    const haystack = [
      provider.name,
      provider.specialty,
      provider.location,
      provider.description,
      provider.kind,
      ...(provider.tags || []),
    ]
      .join(" ")
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });

  return (
    <div className="home">
      <header className="topbarLanding">
        <div className="brandBlock">
          <Pill tone="ok">Kinetix</Pill>
          <div>
            <strong>Saude perto de voce</strong>
            <p>Busque clinicas e fisioterapeutas por nome, palavra-chave, regiao ou proximidade.</p>
          </div>
        </div>

        <div className="topbarActions">
          <button className="btn ghost" type="button">
            Login
          </button>
          <button className="btn primary" type="button">
            Cadastro
          </button>
        </div>
      </header>

      <main className="landing">
        <section className="heroLanding">
          <div className="heroCopy">
            <Pill tone="warn">Encontre atendimento certo</Pill>
            <h1>Procure clinicas e fisioterapeutas de um jeito rapido e direto.</h1>
            <p>
              Pesquise por nome, palavra-chave, perto de mim ou regiao e descubra opcoes com avaliacao,
              disponibilidade e distancia estimada.
            </p>

            <div className="searchBox">
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Pesquisar por nome, palavra-chave, perto de mim ou regiao"
                aria-label="Pesquisar clinicas e fisioterapeutas"
              />
              <button className="btn primary" type="button">
                Pesquisar
              </button>
            </div>

            <div className="searchHints">
              {searchSuggestions.map((item) => (
                <button key={item} className="hintChip" type="button" onClick={() => setQuery(item)}>
                  {item}
                </button>
              ))}
            </div>
          </div>

          <aside className="heroPanel">
            <div>
              <span>Busca ativa</span>
              <strong>{query || "Sem filtro"}</strong>
            </div>
            <div>
              <span>Resultados</span>
              <strong>{visibleProviders.length}</strong>
            </div>
            <div>
              <span>Perfis prontos</span>
              <strong>Clinica, fisioterapeuta e paciente</strong>
            </div>
          </aside>
        </section>

        <section className="resultsSection">
          <div className="sectionHeader landingHeader">
            <div>
              <h2>Clinicas e fisioterapeutas em destaque</h2>
              <p>Cards iniciais para a home, ja prontos para crescer com novos cadastros.</p>
            </div>
            <Pill tone="ok">{visibleProviders.length} encontrados</Pill>
          </div>

          <div className="providerGrid">
            {visibleProviders.map((item) => (
              <ProviderCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
