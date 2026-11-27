const SUPABASE_URL = "https://mhfkbovksauyggjfkibz.supabase.co";
const SUPABASE_KEY = "sb_publishable_iSO_lXc_qsOJw4bL8xCY_g_u256YzrJ";
const _supabase = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

let currentUser = null;
let matches = [];
let profiles = [];
let matchPlayers = [];
let activeSport = "Todos";
let activeMatchForTactics = null;

// Coordenadas de posiciones por deporte (% x, % y)
const POSITIONS_CONFIG = {
  "Fútbol": [
    { id: "POR", label: "Arquero", x: 50, y: 90 },
    { id: "DFC_I", label: "Central Izq", x: 32, y: 76 },
    { id: "DFC_D", label: "Central Der", x: 68, y: 76 },
    { id: "LI", label: "Lat. Izquierdo", x: 15, y: 68 },
    { id: "LD", label: "Lat. Derecho", x: 85, y: 68 },
    { id: "MCD", label: "Pivote", x: 50, y: 58 },
    { id: "MC_I", label: "Volante Izq", x: 30, y: 44 },
    { id: "MC_D", label: "Volante Der", x: 70, y: 44 },
    { id: "MCO", label: "Mediapunta", x: 50, y: 32 },
    { id: "DC", label: "Delantero", x: 50, y: 14 }
  ],
  "Básquet": [
    { id: "PG", label: "Base", x: 50, y: 82 },
    { id: "SG", label: "Escolta", x: 22, y: 62 },
    { id: "SF", label: "Alero", x: 78, y: 62 },
    { id: "PF", label: "Ala-Pívot", x: 32, y: 32 },
    { id: "C", label: "Pívot", x: 68, y: 32 }
  ],
  "Vóley": [
    { id: "P1", label: "Armador (Z1)", x: 75, y: 80 },
    { id: "P6", label: "Líbero/Z6", x: 50, y: 80 },
    { id: "P5", label: "Zaguero (Z5)", x: 25, y: 80 },
    { id: "P4", label: "Punta (Z4)", x: 25, y: 30 },
    { id: "P3", label: "Central (Z3)", x: 50, y: 30 },
    { id: "P2", label: "Opuesto (Z2)", x: 75, y: 30 }
  ]
};

// Autenticación con Google (compatible con subcarpetas de GitHub Pages)
async function loginWithGoogle() {
  const redirectUrl = window.location.href.split("#")[0];
  const { error } = await _supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: redirectUrl }
  });
  if (error) toast("Error de acceso: " + error.message);
}

async function logout() {
  await _supabase.auth.signOut();
  location.reload();
}

_supabase.auth.onAuthStateChange(async (_event, session) => {
  if (session) {
    currentUser = session.user;
    await syncUserProfile();
    document.getElementById("authScreen").classList.add("hidden");
    document.getElementById("appScreen").classList.remove("hidden");
    loadData();
  } else {
    document.getElementById("authScreen").classList.remove("hidden");
    document.getElementById("appScreen").classList.add("hidden");
  }
});

async function syncUserProfile() {
  const meta = currentUser.user_metadata || {};
  const name = meta.full_name || meta.name || currentUser.email.split("@")[0];
  const avatar = meta.avatar_url || "";

  const { data, error } = await _supabase
    .from("profiles")
    .select("*")
    .eq("id", currentUser.id)
    .maybeSingle();

  if (error) {
    toast("No se pudo conectar con Supabase. Revisa si el proyecto está activo.");
    return;
  }

  if (!data) {
    await _supabase.from("profiles").insert([{
      id: currentUser.id,
      name,
      email: currentUser.email,
      avatar_url: avatar,
      fair_play: 5.0,
      goals: 0,
      punctuality: 100
    }]);
  }

  document.getElementById("headerUser").textContent = name;
  document.getElementById("profileName").textContent = name;
  document.getElementById("welcomeTitle").textContent = `¡Hola, ${name}! 👋`;
  if (avatar) {
    document.getElementById("profileAvatar").innerHTML = `<img src="${avatar}" alt="Avatar">`;
  }
}

async function loadData() {
  const [mRes, pRes, mpRes] = await Promise.all([
    _supabase.from("matches").select("*").order("date", { ascending: true }),
    _supabase.from("profiles").select("*").order("fair_play", { ascending: false }),
    _supabase.from("match_players").select("*")
  ]);

  if (mRes.error || pRes.error || mpRes.error) {
    toast("Error cargando datos desde Supabase.");
    return;
  }

  matches = mRes.data || [];
  profiles = pRes.data || [];
  matchPlayers = mpRes.data || [];
  render();
}

function sportIcon(sport) {
  return sport === "Fútbol" ? "⚽" : sport === "Básquet" ? "🏀" : "🏐";
}

function matchCard(match) {
  const joinedUsers = matchPlayers.filter((mp) => mp.match_id === match.id);
  const count = joinedUsers.length;
  const myRegistration = joinedUsers.find((mp) => mp.user_id === currentUser?.id);
  const isJoined = Boolean(myRegistration);
  const pct = Math.min(Math.round((count / match.max_players) * 100), 100);

  const playersListHtml = joinedUsers
    .map((mp) => {
      const prof = profiles.find((p) => p.id === mp.user_id);
      const pName = prof ? prof.name.split(" ")[0] : "Jugador";
      const posTag = mp.position ? ` (${mp.position})` : "";
      const isMe = mp.user_id === currentUser?.id;
      return `<span class="player ${isMe ? "me" : ""}">${pName}${posTag}</span>`;
    })
    .join("");

  return `
    <div class="card match-card">
      <div class="match-top">
        <div class="sport">${sportIcon(match.sport)}</div>
        <span class="badge">${match.level}</span>
      </div>
      <h3>${match.sport} - ${match.place}</h3>
      <div class="meta">
        <div>📅 ${match.date} · ${match.time}</div>
        <div>💶 ${match.price > 0 ? match.price + " €" : "Gratis"}</div>
      </div>
      <div class="small">👥 ${count}/${match.max_players} jugadores</div>
      <div class="progress"><div style="width:${pct}%"></div></div>
      <div class="players">${playersListHtml}</div>
      <div class="actions">
        <button class="${isJoined ? "danger" : "primary"}" onclick="handleMatchAction(${match.id})">
          ${isJoined ? "Salir del partido" : "⚽ Unirme / Seleccionar Posición"}
        </button>
      </div>
    </div>
  `;
}

function render() {
  const filtered = activeSport === "Todos" ? matches : matches.filter((m) => m.sport === activeSport);

  document.getElementById("homeMatches").innerHTML =
    matches.slice(0, 4).map(matchCard).join("") || `<div class="card empty">No hay partidos.</div>`;

  document.getElementById("matchesList").innerHTML =
    filtered.map(matchCard).join("") || `<div class="card empty">No hay partidos de este deporte.</div>`;

  const myGames = matchPlayers.filter((mp) => mp.user_id === currentUser?.id).length;

  document.getElementById("homeStats").innerHTML = `
    <div class="stat"><div class="num">${matches.length}</div><div class="label">Partidos totales</div></div>
    <div class="stat"><div class="num">${myGames}</div><div class="label">Mis partidos</div></div>
    <div class="stat"><div class="num">100%</div><div class="label">Puntualidad</div></div>
    <div class="stat"><div class="num">5.0</div><div class="label">Fair Play</div></div>
  `;

  document.getElementById("pGames").textContent = myGames;
  renderRanking();
}

function renderRanking() {
  document.getElementById("rankingTable").innerHTML = profiles
    .map(
      (p, i) => `
      <tr>
        <td><b>${i + 1}</b></td>
        <td>${p.name || "Anónimo"}</td>
        <td>⭐ ${p.fair_play ?? 5.0}</td>
        <td>${p.goals ?? 0}</td>
        <td>${p.punctuality ?? 100}%</td>
      </tr>
    `
    )
    .join("");
}

async function handleMatchAction(matchId) {
  const existing = matchPlayers.find(
    (mp) => mp.match_id === matchId && mp.user_id === currentUser.id
  );

  if (existing) {
    await _supabase.from("match_players").delete().eq("id", existing.id);
    toast("Inscripción cancelada.");
    loadData();
    return;
  }

  const match = matches.find((m) => m.id === matchId);
  const joinedCount = matchPlayers.filter((mp) => mp.match_id === matchId).length;

  if (joinedCount >= match.max_players) {
    toast("El partido ya está lleno.");
    return;
  }

  openTacticalModal(match);
}

function openTacticalModal(match) {
  activeMatchForTactics = match;
  document.getElementById("modalTitle").textContent = `${match.sport} - Selecciona tu Puesto`;

  const sportPositions = POSITIONS_CONFIG[match.sport] || POSITIONS_CONFIG["Fútbol"];
  const currentMatchPlayers = matchPlayers.filter((mp) => mp.match_id === match.id);

  const nodesContainer = document.getElementById("tacticalNodes");
  nodesContainer.innerHTML = sportPositions
    .map((pos) => {
      const occupant = currentMatchPlayers.find((mp) => mp.position === pos.id);
      const isOccupied = Boolean(occupant);
      let occupantName = "";

      if (isOccupied) {
        const prof = profiles.find((p) => p.id === occupant.user_id);
        occupantName = prof ? prof.name.split(" ")[0] : "Ocupado";
      }

      return `
        <div class="tactical-node" style="left:${pos.x}%; top:${pos.y}%;">
          <button class="node-btn ${isOccupied ? "occupied" : "free"}"
                  ${isOccupied ? "disabled" : `onclick="confirmPosition('${pos.id}')"`}>
            ${isOccupied ? "✕" : "┼"}
          </button>
          <span class="node-label">${pos.label} ${isOccupied ? `(${occupantName})` : ""}</span>
        </div>
      `;
    })
    .join("");

  document.getElementById("tacticalModal").classList.remove("hidden");
}

function closeTacticalModal() {
  document.getElementById("tacticalModal").classList.add("hidden");
  activeMatchForTactics = null;
}

async function confirmPosition(positionId) {
  if (!activeMatchForTactics) return;

  const { error } = await _supabase.from("match_players").insert([{
    match_id: activeMatchForTactics.id,
    user_id: currentUser.id,
    position: positionId
  }]);

  if (error) {
    toast("Error al reservar la posición.");
  } else {
    toast(`¡Inscrito correctamente como ${positionId}!`);
    closeTacticalModal();
    loadData();
  }
}

document.getElementById("createForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const newMatch = {
    creator_id: currentUser.id,
    sport: document.getElementById("sport").value,
    place: document.getElementById("place").value,
    date: document.getElementById("date").value,
    time: document.getElementById("time").value,
    max_players: Number(document.getElementById("maxPlayers").value),
    level: document.getElementById("level").value,
    price: Number(document.getElementById("price").value) || 0
  };

  const { error } = await _supabase.from("matches").insert([newMatch]);
  if (error) {
    toast("Error al crear partido.");
  } else {
    toast("¡Partido guardado!");
    e.target.reset();
    showPage("matches");
    loadData();
  }
});

function showPage(id) {
  document.querySelectorAll(".page").forEach((p) => p.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  document.querySelectorAll(".nav-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.page === id);
  });
}

// Eventos generales
document.getElementById("googleLoginBtn").addEventListener("click", loginWithGoogle);
document.getElementById("logoutBtn").addEventListener("click", logout);
document.getElementById("viewAllBtn").addEventListener("click", () => showPage("matches"));
document.getElementById("closeModalX").addEventListener("click", closeTacticalModal);
document.getElementById("cancelModalBtn").addEventListener("click", closeTacticalModal);

document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => showPage(btn.dataset.page));
});

document.querySelectorAll(".filter").forEach((btn) => {
  btn.addEventListener("click", (e) => {
    document.querySelectorAll(".filter").forEach((x) => x.classList.remove("active"));
    e.target.classList.add("active");
    activeSport = e.target.dataset.sport;
    render();
  });
});

function toast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2500);
}