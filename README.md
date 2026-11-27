# 🏟️ SportMatch — Plataforma Web de Partidos y Pizarra Táctica

Aplicación web interactiva para organizar partidos deportivos, unirse a encuentros en curso, elegir posición en una pizarra táctica y consultar estadísticas y ranking de jugadores.

🔗 **Demo en vivo:** `https://danielvenezuela.github.io/sportmatch/`

---

## ✨ Características principales

* **Autenticación con Google (OAuth):** Flujo de inicio y cierre de sesión gestionado con Supabase Auth y escucha reactiva del estado de sesión (`onAuthStateChange`).
* **Sincronización de perfil:** Crea automáticamente el perfil del usuario en la base de datos al iniciar sesión por primera vez y muestra su nombre y avatar.
* **Gestión de partidos (CRUD):** Creación de nuevos partidos con deporte, nivel, ubicación, fecha, hora, cupo máximo y precio, además de inscripción y baja en tiempo real.
* **Pizarra táctica interactiva:** Selección visual de puestos sobre el campo según el deporte (**Fútbol**, **Básquet** y **Vóley**) mediante coordenadas porcentuales, bloqueando posiciones ya ocupadas.
* **Filtros, estadísticas y ranking:** Filtrado por deporte, panel de métricas personales y tabla de ranking de jugadores.
* **Base PWA:** Incluye etiquetas meta para instalación y comportamiento tipo aplicación en dispositivos móviles.

---

## 🛠️ Stack tecnológico

* **Frontend:** HTML5 semántico, CSS3 (Grid, Flexbox, variables CSS, animaciones y diseño *responsive*) y JavaScript Vanilla (ES6+, `async/await`, `Promise.all` y manipulación del DOM).
* **Backend as a Service (BaaS):** Supabase (Auth y base de datos PostgreSQL a través del SDK oficial).

---

## 📂 Estructura del proyecto

```text
sportmatch/
├── index.html   # Estructura de vistas, formularios y modal táctico
├── styles.css   # Estilos generales, diseño adaptable y pizarra táctica
├── app.js       # Lógica de autenticación, consultas a Supabase y renderizado
└── README.md    # Documentación técnica del proyecto
