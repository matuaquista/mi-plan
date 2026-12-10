"use strict";

// ================= Guardado =================
const CLAVE = "miplan.v1";
const vacio = () => ({ perfiles: [], activo: null, dias: {}, cargas: {}, entrenos: {}, medidas: {} });
let S = cargar();
function cargar() {
  try { return Object.assign(vacio(), JSON.parse(localStorage.getItem(CLAVE)) || {}); }
  catch { return vacio(); }
}
function guardar() { localStorage.setItem(CLAVE, JSON.stringify(S)); }

// ================= Utilidades =================
const $ = (sel, el = document) => el.querySelector(sel);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const num = (n, d = 0) => Number(n).toLocaleString("es-AR", { maximumFractionDigits: d, minimumFractionDigits: 0 });
const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const DIAS_CORTOS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
function clave(d) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; }
function desdeClave(k) { const [a, m, d] = k.split("-").map(Number); return new Date(a, m - 1, d); }
function hoyClave() { return clave(new Date()); }
function sumarDias(k, n) { const d = desdeClave(k); d.setDate(d.getDate() + n); return clave(d); }
function fechaLarga(k) { const d = desdeClave(k); return `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}`; }
const mayus = (s) => s.charAt(0).toUpperCase() + s.slice(1);
function fechaCorta(k) { const d = desdeClave(k); return `${d.getDate()}/${d.getMonth() + 1}`; }
const kcalDe = (m) => 4 * m.p + 4 * m.c + 9 * m.g;
const perfil = () => S.perfiles.find((p) => p.id === S.activo) || null;
const uid = () => Math.random().toString(36).slice(2, 9);

// ================= Objetivos de cada persona =================
const ACTIVIDAD = { baja: 1.375, moderada: 1.55, alta: 1.725 };
const OBJETIVO = { bajar: 0.85, mantener: 1, subir: 1.1 };
function objetivos(pf) {
  const basal = 10 * pf.peso + 6.25 * pf.altura - 5 * pf.edad + (pf.sexo === "M" ? 5 : -161);
  const kcal = Math.round((basal * ACTIVIDAD[pf.actividad] * OBJETIVO[pf.objetivo]) / 50) * 50;
  const p = Math.round(pf.peso * (pf.objetivo === "mantener" ? 1.8 : 2));
  const g = Math.round(pf.peso * 0.9);
  const c = Math.max(100, Math.round((kcal - p * 4 - g * 9) / 4));
  return { kcal, p, g, c };
}

// ================= Comidas del día =================
const COMIDAS_CON_DESAYUNO = [["desayuno", "Desayuno", "desayuno", 0.25], ["almuerzo", "Almuerzo", "comida", 0.3], ["merienda", "Merienda", "merienda", 0.15], ["cena", "Cena", "comida", 0.3]];
const COMIDAS_AYUNO = [["almuerzo", "Almuerzo", "comida", 0.37], ["merienda", "Merienda o batido", "merienda", 0.23], ["cena", "Cena", "comida", 0.4]];
const PARTE_TIPICA = { desayuno: 0.25, comida: 0.33, merienda: 0.18 };
const TIPO_SINGULAR = { desayuno: "Desayuno", comida: "Almuerzo o cena", merienda: "Merienda o batido" };
const TIPOS = { desayuno: "Desayunos", comida: "Almuerzos y cenas", merienda: "Meriendas y batidos" };

function conDesayuno(pf, k) { return pf.desayuno[desdeClave(k).getDay()] !== false; }
function comidasDelDia(pf, k) { return conDesayuno(pf, k) ? COMIDAS_CON_DESAYUNO : COMIDAS_AYUNO; }
function diaDe(pf, k) {
  S.dias[pf.id] ??= {};
  return (S.dias[pf.id][k] ??= { elegidas: {}, hechas: {} });
}
function recetaSugerida(pf, k, slot, tipo) {
  const elegida = S.dias[pf.id]?.[k]?.elegidas?.[slot];
  if (elegida && RECETAS.some((r) => r.id === elegida)) return RECETAS.find((r) => r.id === elegida);
  const lista = RECETAS.filter((r) => r.tipo === tipo);
  const n = Math.floor(desdeClave(k).getTime() / 86400000);
  const i = slot === "cena" ? n * 3 + 5 : n * 3; // almuerzo y cena distintos
  return lista[((i % lista.length) + lista.length) % lista.length];
}
function kcalDeComida(pf, k, slot, tipo) {
  const ob = objetivos(pf);
  const c = comidasDelDia(pf, k).find((x) => x[0] === slot);
  return ob.kcal * (c ? c[3] : PARTE_TIPICA[tipo]);
}

// ================= Ajustar una receta a una persona =================
const REDONDEO_UNIDAD = { huevo: 1, clara: 1, pan: 1, rapidita: 1, whey: 0.5, banana: 0.5, manzana: 0.5, aceite: 0.5 };
function escalar(receta, kcalObjetivo) {
  let fijo = { p: 0, c: 0, g: 0 }, variable = { p: 0, c: 0, g: 0 };
  for (const [id, q, esFijo] of receta.ingredientes) {
    const a = ALIMENTOS[id], dest = esFijo ? fijo : variable;
    for (const m of ["p", "c", "g"]) dest[m] += (a[m] * q) / 100;
  }
  let f = (kcalObjetivo - kcalDe(fijo)) / kcalDe(variable);
  f = Math.min(2.5, Math.max(0.4, f));
  const items = receta.ingredientes.map(([id, q, esFijo]) => {
    const a = ALIMENTOS[id];
    let gramos = esFijo ? q : q * f;
    if (!esFijo) {
      if (a.unidad) {
        const paso = REDONDEO_UNIDAD[id] || 0.5;
        const u = Math.max(paso, Math.round(gramos / a.unidad / paso) * paso);
        gramos = u * a.unidad;
      } else {
        const paso = gramos >= 100 ? 10 : 5;
        gramos = Math.max(paso, Math.round(gramos / paso) * paso);
      }
    }
    return { id, gramos, fijo: !!esFijo };
  });
  const tot = { p: 0, c: 0, g: 0 };
  for (const it of items) { const a = ALIMENTOS[it.id]; for (const m of ["p", "c", "g"]) tot[m] += (a[m] * it.gramos) / 100; }
  return { items, tot, kcal: kcalDe(tot) };
}
function cantidad(id, gramos, corto = false) {
  const a = ALIMENTOS[id];
  if (a.unidad) {
    const u = gramos / a.unidad;
    const entero = Math.floor(u), medio = u - entero >= 0.5;
    const txt = (entero ? entero : "") + (medio ? "½" : "") || "0";
    let nombre = u > 1 ? a.uNombre[1] : a.uNombre[0];
    if (corto) nombre = nombre.split(" ")[0];
    const extra = ["pan", "whey", "rapidita"].includes(id) ? ` (${num(gramos)} g)` : "";
    return `${txt} ${nombre}${extra}`;
  }
  return `${num(gramos)} ${a.ml ? "ml" : "g"}`;
}
function lineaIngrediente(id, gramos) {
  const a = ALIMENTOS[id];
  if (a.unidad && id !== "aceite") return cantidad(id, gramos);
  return `${cantidad(id, gramos)} de ${a.nombre}`;
}

// ================= Navegación =================
let vista = "hoy";
let diaVisto = hoyClave();
let filtroRecetas = "todas";
let busqueda = "";
let rutinaVista = null;
let hojaAbierta = null; // función que dibuja la hoja (panel de abajo)

function ir(v) { vista = v; dibujar(); window.scrollTo(0, 0); }

function dibujar() {
  const pf = perfil();
  document.querySelectorAll(".tabs button").forEach((b) => b.classList.toggle("activa", b.dataset.vista === vista));
  $("#avatar").textContent = pf ? pf.nombre.trim().charAt(0).toUpperCase() : "+";
  $("#titulo").textContent = { hoy: "Hoy", recetas: "Recetas", entreno: "Entreno", progreso: "Progreso" }[vista];
  if (!pf) { $("#main").innerHTML = vistaBienvenida(); return; }
  $("#main").innerHTML = { hoy: vistaHoy, recetas: vistaRecetas, entreno: vistaEntreno, progreso: vistaProgreso }[vista](pf);
  if (vista === "progreso") dibujarGrafico(pf);
}

// ================= Vista: Bienvenida =================
function vistaBienvenida() {
  return `<section class="card bienvenida">
    <h2>¡Hola! 👋</h2>
    <p>Esta app te arma las comidas del día con recetas fáciles y las porciones justas para vos, te muestra qué entrenar y te deja anotar tu peso.</p>
    <p>Para empezar, cargá tus datos. Después podés sumar a otra persona (por ejemplo, tu pareja) y cada uno ve sus propias porciones.</p>
    <button class="btn primario grande" data-accion="nuevo-perfil">Crear mi perfil</button>
  </section>`;
}

// ================= Vista: Hoy =================
function vistaHoy(pf) {
  const k = diaVisto, ob = objetivos(pf), dia = diaDe(pf, k);
  const comidas = comidasDelDia(pf, k);
  let comido = { kcal: 0, p: 0 };
  const tarjetas = comidas.map(([slot, etiqueta, tipo]) => {
    const r = recetaSugerida(pf, k, slot, tipo);
    const e = escalar(r, kcalDeComida(pf, k, slot, tipo));
    const hecha = !!dia.hechas[slot];
    if (hecha) { comido.kcal += e.kcal; comido.p += e.tot.p; }
    return `<article class="card comida ${hecha ? "hecha" : ""}">
      <div class="comida-top">
        <span class="etiqueta">${etiqueta}</span>
        <label class="check"><input type="checkbox" data-accion="hecha" data-slot="${slot}" ${hecha ? "checked" : ""}><span>Listo</span></label>
      </div>
      <button class="comida-cuerpo" data-accion="ver-receta" data-id="${r.id}" data-slot="${slot}">
        <span class="emoji">${r.emoji}</span>
        <span><strong>${esc(r.nombre)}</strong><small>${num(e.kcal)} kcal · ${num(e.tot.p)} g de proteína · ${r.min} min</small></span>
      </button>
      <div class="comida-acciones">
        <button class="btn suave" data-accion="ver-receta" data-id="${r.id}" data-slot="${slot}">Ver receta</button>
        <button class="btn suave" data-accion="cambiar" data-slot="${slot}" data-tipo="${tipo}">Cambiar plato</button>
      </div>
    </article>`;
  }).join("");

  const d = desdeClave(k).getDay();
  const letra = CALENDARIO[pf.diasEntreno]?.[d];
  const entreno = letra
    ? `<button class="card entreno-hoy" data-accion="ir-entreno" data-letra="${letra}"><span class="emoji">🏋️</span><span><strong>Toca entrenar: ${esc(RUTINAS[letra].nombre)}</strong><small>Tocá para ver los ejercicios</small></span><span class="flecha">›</span></button>`
    : `<div class="card entreno-hoy descanso"><span class="emoji">😌</span><span><strong>Hoy descansás</strong><small>Caminá un rato: 8.000 a 10.000 pasos suman mucho</small></span></div>`;

  const pctK = Math.min(100, (comido.kcal / ob.kcal) * 100), pctP = Math.min(100, (comido.p / ob.p) * 100);
  const esHoy = k === hoyClave();
  return `
    <div class="dia-nav">
      <button class="btn icono" data-accion="dia" data-n="-1" aria-label="Día anterior">‹</button>
      <div><strong>${esHoy ? "Hoy, " + fechaLarga(k) : mayus(fechaLarga(k))}</strong><small>${conDesayuno(pf, k) ? "Día con desayuno" : "Día de ayuno: la primera comida es el almuerzo"}</small></div>
      <button class="btn icono" data-accion="dia" data-n="1" aria-label="Día siguiente">›</button>
    </div>
    ${esHoy ? "" : `<button class="btn link" data-accion="dia-hoy">Volver a hoy</button>`}
    <section class="card resumen">
      <div class="barra-fila"><span>Calorías</span><span><strong>${num(comido.kcal)}</strong> de ${num(ob.kcal)}</span></div>
      <div class="barra"><i style="width:${pctK}%"></i></div>
      <div class="barra-fila"><span>Proteína</span><span><strong>${num(comido.p)}</strong> de ${ob.p} g</span></div>
      <div class="barra prot"><i style="width:${pctP}%"></i></div>
      <small class="ayuda">Marcá "Listo" en cada comida que hagas.</small>
    </section>
    ${entreno}
    ${tarjetas}
    <p class="nota">No hace falta clavar los números todos los días. Si llegás a la proteína y comés más o menos lo del plan, vas bien.</p>`;
}

// ================= Vista: Recetas =================
function vistaRecetas(pf) {
  const q = busqueda.trim().toLowerCase();
  const lista = RECETAS.filter((r) => (filtroRecetas === "todas" || r.tipo === filtroRecetas) &&
    (!q || r.nombre.toLowerCase().includes(q) || r.ingredientes.some(([id]) => ALIMENTOS[id].nombre.toLowerCase().includes(q))));
  const chips = [["todas", "Todas"], ...Object.entries(TIPOS)].map(([v, t]) =>
    `<button class="chip ${filtroRecetas === v ? "activa" : ""}" data-accion="filtro" data-v="${v}">${t}</button>`).join("");
  const ob = objetivos(pf);
  const items = lista.map((r) => {
    const e = escalar(r, ob.kcal * PARTE_TIPICA[r.tipo]);
    return `<button class="card receta-item" data-accion="ver-receta" data-id="${r.id}">
      <span class="emoji">${r.emoji}</span>
      <span><strong>${esc(r.nombre)}</strong><small>${TIPO_SINGULAR[r.tipo]} · ${r.min} min · ${num(e.kcal)} kcal · ${num(e.tot.p)} g prot.</small></span>
      <span class="flecha">›</span></button>`;
  }).join("") || `<p class="nota">No encontré recetas con "${esc(busqueda)}".</p>`;
  return `
    <input class="buscar" type="search" placeholder="Buscar: pollo, avena, batido…" value="${esc(busqueda)}" data-accion="buscar" aria-label="Buscar receta">
    <div class="chips">${chips}</div>
    <p class="ayuda">Las porciones se ajustan solas a ${esc(pf.nombre)}. Dentro de cada receta podés sumar a otra persona para cocinar para los dos.</p>
    ${items}`;
}

function hojaReceta(id, slot) {
  const r = RECETAS.find((x) => x.id === id);
  const pf = perfil();
  let seleccion = new Set([pf.id]);
  const k = diaVisto;
  const kcalPara = (p) => slot ? kcalDeComida(p, k, slot, r.tipo) : objetivos(p).kcal * PARTE_TIPICA[r.tipo];
  const dibujarHoja = () => {
    const personas = S.perfiles.filter((p) => seleccion.has(p.id));
    const res = personas.map((p) => ({ p, e: escalar(r, kcalPara(p)) }));
    let ingredientes;
    if (res.length === 1) {
      const e = res[0].e;
      ingredientes = `<ul class="ingredientes">${e.items.map((it) => `<li>${lineaIngrediente(it.id, it.gramos)}${it.fijo ? ' <em>(a gusto)</em>' : ""}</li>`).join("")}</ul>
        <div class="macros"><span><b>${num(e.kcal)}</b> kcal</span><span><b>${num(e.tot.p)}</b> g prot.</span><span><b>${num(e.tot.c)}</b> g carbos</span><span><b>${num(e.tot.g)}</b> g grasas</span></div>`;
    } else {
      const filas = r.ingredientes.map(([iid], i) => {
        const tot = res.reduce((s, x) => s + x.e.items[i].gramos, 0);
        return `<tr><td>${esc(ALIMENTOS[iid].nombre)}</td>${res.map((x) => `<td>${cantidad(iid, x.e.items[i].gramos, true)}</td>`).join("")}<td class="total">${cantidad(iid, tot, true)}</td></tr>`;
      }).join("");
      ingredientes = `<p class="ayuda">Cociná el total y después serví a cada uno su parte.</p>
        <div class="tabla-scroll"><table class="tabla"><thead><tr><th></th>${res.map((x) => `<th>${esc(x.p.nombre)}</th>`).join("")}<th class="total">Total</th></tr></thead>
        <tbody>${filas}<tr class="pie"><td>Calorías</td>${res.map((x) => `<td>${num(x.e.kcal)}</td>`).join("")}<td></td></tr>
        <tr class="pie"><td>Proteína</td>${res.map((x) => `<td>${num(x.e.tot.p)} g</td>`).join("")}<td></td></tr></tbody></table></div>`;
    }
    const chips = S.perfiles.length > 1
      ? `<div class="chips"><span class="ayuda">Para:</span>${S.perfiles.map((p) => `<button class="chip ${seleccion.has(p.id) ? "activa" : ""}" data-hoja="persona" data-id="${p.id}">${esc(p.nombre)}</button>`).join("")}</div>`
      : "";
    return `<div class="hoja-cabeza"><span class="emoji grande">${r.emoji}</span><div><h2>${esc(r.nombre)}</h2><small>${r.min} minutos</small></div></div>
      ${chips}
      <h3>Ingredientes</h3>${ingredientes}
      <h3>Cómo se hace</h3><ol class="pasos">${r.pasos.map((p) => `<li>${esc(p)}</li>`).join("")}</ol>
      <p class="ayuda">Los pesos de carne, arroz, fideos y papa son ya cocidos. Las verduras marcadas "a gusto" podés comerlas libres.</p>`;
  };
  abrirHoja(dibujarHoja, (accion, el) => {
    if (accion === "persona") {
      const id = el.dataset.id;
      if (seleccion.has(id) && seleccion.size > 1) seleccion.delete(id); else seleccion.add(id);
      return true;
    }
  });
}

function hojaCambiar(slot, tipo) {
  const pf = perfil(), k = diaVisto;
  const actual = recetaSugerida(pf, k, slot, tipo);
  const kcal = kcalDeComida(pf, k, slot, tipo);
  abrirHoja(() => `<h2>Elegí otro plato</h2><p class="ayuda">Todas las opciones tienen más o menos las mismas calorías para vos.</p>
    ${RECETAS.filter((r) => r.tipo === tipo).map((r) => { const e = escalar(r, kcal); return `<button class="card receta-item ${r.id === actual.id ? "actual" : ""}" data-hoja="elegir" data-id="${r.id}">
      <span class="emoji">${r.emoji}</span><span><strong>${esc(r.nombre)}</strong><small>${r.min} min · ${num(e.kcal)} kcal · ${num(e.tot.p)} g prot.</small></span>${r.id === actual.id ? '<span class="flecha">✓</span>' : ""}</button>`; }).join("")}`,
  (accion, el) => {
    if (accion === "elegir") { diaDe(pf, k).elegidas[slot] = el.dataset.id; guardar(); cerrarHoja(); dibujar(); }
  });
}

// ================= Vista: Entreno =================
function vistaEntreno(pf) {
  const k = hoyClave(), d = new Date().getDay();
  const sugerida = CALENDARIO[pf.diasEntreno]?.[d];
  const letra = rutinaVista || sugerida || "A";
  const rut = RUTINAS[letra];
  S.entrenos[pf.id] ??= {}; S.cargas[pf.id] ??= {};
  const hechos = S.entrenos[pf.id][k]?.[letra] || {};
  const chips = Object.keys(RUTINAS).map((l) => `<button class="chip ${l === letra ? "activa" : ""}" data-accion="rutina" data-l="${l}">${l}${l === sugerida ? " · hoy" : ""}</button>`).join("");
  const semana = Object.entries(CALENDARIO[pf.diasEntreno]).map(([dd, l]) => `${DIAS_CORTOS[dd]} ${l}`).join(" · ");
  const ejercicios = rut.ejercicios.map(([nombre, series, desc], i) => {
    const hist = S.cargas[pf.id][nombre] || [];
    const deHoy = hist.find((h) => h.fecha === k);
    const anterior = [...hist].reverse().find((h) => h.fecha !== k);
    const conKilos = !/cardio|plancha|movilidad|dead bug|crunch/i.test(nombre);
    return `<article class="card ejercicio ${hechos[i] ? "hecha" : ""}">
      <label class="check grande"><input type="checkbox" data-accion="ej-hecho" data-l="${letra}" data-i="${i}" ${hechos[i] ? "checked" : ""}><span></span></label>
      <div class="ej-info"><strong>${esc(nombre)}</strong><small>${esc(series)}${desc !== "—" ? ` · descanso ${esc(desc)}` : ""}</small>
        ${anterior ? `<small class="anterior">La vez pasada: ${num(anterior.kg, 1)} kg</small>` : ""}</div>
      ${conKilos ? `<label class="kg"><input type="number" inputmode="decimal" step="0.5" min="0" placeholder="–" value="${deHoy ? deHoy.kg : ""}" data-accion="kg" data-nombre="${esc(nombre)}" aria-label="Kilos en ${esc(nombre)}"><span>kg</span></label>` : ""}
    </article>`;
  }).join("");
  return `
    <section class="card">
      <div class="barra-fila"><span>Entreno <strong>${pf.diasEntreno} días</strong> por semana</span><button class="btn link" data-accion="editar-perfil">Cambiar</button></div>
      <small class="ayuda">${semana}</small>
    </section>
    <div class="chips">${chips}</div>
    <h2 class="subtitulo">${esc(rut.nombre)}</h2>
    ${ejercicios}
    <p class="nota">Antes de empezar: 5 minutos de bici o cinta. Cuando te salgan todas las repeticiones del número más alto, la próxima vez subí un poco el peso (2,5 kg en brazos y torso, 5 kg en piernas).</p>`;
}

// ================= Vista: Progreso =================
function vistaProgreso(pf) {
  const med = (S.medidas[pf.id] ||= []).slice().sort((a, b) => a.fecha.localeCompare(b.fecha));
  const conPeso = med.filter((m) => m.peso), conCint = med.filter((m) => m.cintura);
  const dif = (arr, campo) => arr.length > 1 ? arr[arr.length - 1][campo] - arr[0][campo] : null;
  const fmt = (v, u) => v === null ? "—" : `${v > 0 ? "+" : ""}${num(v, 1)} ${u}`;
  const ob = objetivos(pf);
  const hoy = med.find((m) => m.fecha === hoyClave());
  return `
    <section class="card">
      <h2>Anotá hoy</h2>
      <form class="form-medida" data-form="medida">
        <label>Peso (kg)<input name="peso" type="number" inputmode="decimal" step="0.1" min="30" max="250" value="${hoy?.peso ?? ""}" placeholder="${pf.peso}"></label>
        <label>Cintura (cm)<input name="cintura" type="number" inputmode="decimal" step="0.5" min="40" max="200" value="${hoy?.cintura ?? ""}" placeholder="opcional"></label>
        <button class="btn primario" type="submit">Guardar</button>
      </form>
      <small class="ayuda">Pesate en ayunas, después de ir al baño. La cintura, a la altura del ombligo, una vez por semana.</small>
    </section>
    <div class="stats">
      <div class="card stat"><small>Peso</small><strong>${conPeso.length ? num(conPeso[conPeso.length - 1].peso, 1) + " kg" : "—"}</strong><span>${fmt(dif(conPeso, "peso"), "kg")} desde el inicio</span></div>
      <div class="card stat"><small>Cintura</small><strong>${conCint.length ? num(conCint[conCint.length - 1].cintura, 1) + " cm" : "—"}</strong><span>${fmt(dif(conCint, "cintura"), "cm")} desde el inicio</span></div>
    </div>
    <section class="card"><h2>Peso</h2><div id="grafico" class="grafico"></div></section>
    <section class="card">
      <h2>Tu objetivo diario</h2>
      <div class="macros"><span><b>${num(ob.kcal)}</b> kcal</span><span><b>${ob.p}</b> g prot.</span><span><b>${ob.c}</b> g carbos</span><span><b>${ob.g}</b> g grasas</span></div>
      <p class="ayuda">Decidí cada 2 semanas, nunca por un día. Si el peso y la cintura no bajan en 2 semanas, comé un poco menos de arroz, papa o pan, o caminá más. Si bajás más de 0,7 kg por semana, comé un poco más.</p>
    </section>
    ${med.length ? `<section class="card"><h2>Historial</h2><ul class="historial">${med.slice().reverse().map((m) => `<li><span>${fechaCorta(m.fecha)}</span><span>${m.peso ? num(m.peso, 1) + " kg" : ""}</span><span>${m.cintura ? num(m.cintura, 1) + " cm" : ""}</span><button class="btn icono chico" data-accion="borrar-medida" data-fecha="${m.fecha}" aria-label="Borrar registro del ${fechaCorta(m.fecha)}">×</button></li>`).join("")}</ul></section>` : ""}`;
}

function dibujarGrafico(pf) {
  const cont = $("#grafico"); if (!cont) return;
  const datos = (S.medidas[pf.id] || []).filter((m) => m.peso).sort((a, b) => a.fecha.localeCompare(b.fecha)).slice(-60);
  if (datos.length < 2) { cont.innerHTML = `<p class="ayuda">Cuando anotes tu peso dos días, acá vas a ver cómo va.</p>`; return; }
  const W = 320, H = 160, pad = { l: 34, r: 10, t: 10, b: 22 };
  const t0 = desdeClave(datos[0].fecha).getTime(), t1 = desdeClave(datos[datos.length - 1].fecha).getTime() || t0 + 1;
  const pesos = datos.map((d) => d.peso);
  let min = Math.min(...pesos), max = Math.max(...pesos);
  if (max - min < 2) { const m = (max + min) / 2; min = m - 1; max = m + 1; }
  const x = (f) => pad.l + ((desdeClave(f).getTime() - t0) / Math.max(1, t1 - t0)) * (W - pad.l - pad.r);
  const y = (v) => pad.t + (1 - (v - min) / (max - min)) * (H - pad.t - pad.b);
  // promedio de 7 días
  const prom = datos.map((d) => { const t = desdeClave(d.fecha).getTime(); const v = datos.filter((e) => { const te = desdeClave(e.fecha).getTime(); return te <= t && te > t - 7 * 86400000; }); return { fecha: d.fecha, v: v.reduce((s, e) => s + e.peso, 0) / v.length }; });
  const linea = prom.map((p, i) => `${i ? "L" : "M"}${x(p.fecha).toFixed(1)},${y(p.v).toFixed(1)}`).join(" ");
  const puntos = datos.map((d) => `<circle cx="${x(d.fecha).toFixed(1)}" cy="${y(d.peso).toFixed(1)}" r="2.5"/>`).join("");
  const marcas = [min, (min + max) / 2, max].map((v) => `<text x="${pad.l - 6}" y="${y(v) + 4}" text-anchor="end">${num(v, 1)}</text><line x1="${pad.l}" x2="${W - pad.r}" y1="${y(v)}" y2="${y(v)}"/>`).join("");
  cont.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfico de peso">
    <g class="ejes">${marcas}<text x="${pad.l}" y="${H - 4}">${fechaCorta(datos[0].fecha)}</text><text x="${W - pad.r}" y="${H - 4}" text-anchor="end">${fechaCorta(datos[datos.length - 1].fecha)}</text></g>
    <g class="puntos">${puntos}</g><path class="linea" d="${linea}"/></svg>
    <small class="ayuda">Los puntos son cada día; la línea es el promedio de la semana, que es el que importa.</small>`;
}

// ================= Perfiles =================
function hojaPerfiles() {
  abrirHoja(() => `<h2>Personas</h2>
    <p class="ayuda">Cada persona tiene sus porciones, su entreno y su progreso.</p>
    ${S.perfiles.map((p) => { const ob = objetivos(p); return `<div class="card persona ${p.id === S.activo ? "actual" : ""}">
      <button class="persona-cuerpo" data-hoja="usar" data-id="${p.id}"><span class="avatar">${esc(p.nombre.charAt(0).toUpperCase())}</span><span><strong>${esc(p.nombre)}</strong><small>${num(ob.kcal)} kcal · ${ob.p} g de proteína</small></span>${p.id === S.activo ? '<span class="flecha">✓</span>' : ""}</button>
      <button class="btn suave" data-hoja="editar" data-id="${p.id}">Editar</button></div>`; }).join("")}
    <button class="btn primario grande" data-hoja="nuevo">Agregar persona</button>
    <h3>Copia de seguridad</h3>
    <p class="ayuda">Los datos quedan guardados solo en este teléfono. Bajá una copia cada tanto por si cambiás de celular.</p>
    <div class="fila-botones"><button class="btn suave" data-hoja="exportar">Descargar copia</button><button class="btn suave" data-hoja="importar">Restaurar copia</button></div>`,
  (accion, el) => {
    if (accion === "usar") { S.activo = el.dataset.id; rutinaVista = null; guardar(); cerrarHoja(); dibujar(); }
    if (accion === "editar") hojaEditarPerfil(el.dataset.id);
    if (accion === "nuevo") hojaEditarPerfil(null);
    if (accion === "exportar") exportar();
    if (accion === "importar") $("#archivo").click();
  });
}

function hojaEditarPerfil(id) {
  const pf = S.perfiles.find((p) => p.id === id) || { id: null, nombre: "", sexo: "M", edad: "", peso: "", altura: "", actividad: "moderada", objetivo: "bajar", desayuno: [true, true, true, true, true, true, true], diasEntreno: 3 };
  const opt = (v, actual, t) => `<option value="${v}" ${v === actual ? "selected" : ""}>${t}</option>`;
  abrirHoja(() => `<h2>${id ? "Editar datos" : "Nueva persona"}</h2>
    <form class="form-perfil" data-form="perfil" data-id="${id || ""}">
      <label>Nombre<input name="nombre" required maxlength="20" value="${esc(pf.nombre)}" autocomplete="given-name"></label>
      <div class="fila">
        <label>Sexo<select name="sexo">${opt("M", pf.sexo, "Hombre")}${opt("F", pf.sexo, "Mujer")}</select></label>
        <label>Edad<input name="edad" type="number" inputmode="numeric" min="14" max="90" required value="${pf.edad}"></label>
      </div>
      <div class="fila">
        <label>Peso (kg)<input name="peso" type="number" inputmode="decimal" step="0.1" min="35" max="250" required value="${pf.peso}"></label>
        <label>Altura (cm)<input name="altura" type="number" inputmode="numeric" min="130" max="220" required value="${pf.altura}"></label>
      </div>
      <label>¿Cuánto te movés fuera del gimnasio?<select name="actividad">${opt("baja", pf.actividad, "Poco (trabajo sentado, pocos pasos)")}${opt("moderada", pf.actividad, "Normal (7.000 a 8.000 pasos)")}${opt("alta", pf.actividad, "Mucho (trabajo de pie o muy activo)")}</select></label>
      <label>Objetivo<select name="objetivo">${opt("bajar", pf.objetivo, "Bajar grasa y ganar músculo")}${opt("mantener", pf.objetivo, "Mantener el peso")}${opt("subir", pf.objetivo, "Subir de peso y ganar músculo")}</select></label>
      <label>¿Cuántos días entrenás por semana?<select name="diasEntreno">${[3, 4, 5, 6].map((n) => opt(String(n), String(pf.diasEntreno), `${n} días`)).join("")}</select></label>
      <fieldset><legend>¿Qué días desayunás?</legend><small class="ayuda">Los días sin marcar son de ayuno: la app reparte la comida en almuerzo, merienda y cena.</small>
        <div class="dias-check">${[1, 2, 3, 4, 5, 6, 0].map((d) => `<label class="chip-check"><input type="checkbox" name="d${d}" ${pf.desayuno[d] !== false ? "checked" : ""}><span>${DIAS_CORTOS[d]}</span></label>`).join("")}</div>
      </fieldset>
      <button class="btn primario grande" type="submit">Guardar</button>
      ${id && S.perfiles.length > 1 ? `<button class="btn peligro" type="button" data-hoja="borrar" data-id="${id}">Borrar a ${esc(pf.nombre)}</button>` : ""}
    </form>`,
  (accion, el) => {
    if (accion === "borrar" && confirm(`¿Borrar a ${pf.nombre} y todos sus registros?`)) {
      S.perfiles = S.perfiles.filter((p) => p.id !== id);
      for (const t of ["dias", "cargas", "entrenos", "medidas"]) delete S[t][id];
      if (S.activo === id) S.activo = S.perfiles[0]?.id || null;
      guardar(); cerrarHoja(); dibujar();
    }
  });
}

function guardarPerfil(form) {
  const f = new FormData(form), id = form.dataset.id;
  const datos = {
    nombre: f.get("nombre").trim(), sexo: f.get("sexo"), edad: +f.get("edad"), peso: +f.get("peso"), altura: +f.get("altura"),
    actividad: f.get("actividad"), objetivo: f.get("objetivo"), diasEntreno: +f.get("diasEntreno"),
    desayuno: [0, 1, 2, 3, 4, 5, 6].map((d) => f.get("d" + d) === "on"),
  };
  if (id) Object.assign(S.perfiles.find((p) => p.id === id), datos);
  else { const nuevo = { id: uid(), ...datos }; S.perfiles.push(nuevo); S.activo = nuevo.id; }
  guardar(); cerrarHoja(); dibujar();
}

function exportar() {
  const blob = new Blob([JSON.stringify(S, null, 1)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = `mi-plan-${hoyClave()}.json`; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
$("#archivo").addEventListener("change", async (e) => {
  const file = e.target.files[0]; if (!file) return;
  try {
    const datos = JSON.parse(await file.text());
    if (!Array.isArray(datos.perfiles)) throw new Error();
    if (confirm("Esto reemplaza los datos de este teléfono por los de la copia. ¿Seguir?")) { S = Object.assign(vacio(), datos); guardar(); cerrarHoja(); dibujar(); }
  } catch { alert("Ese archivo no es una copia de esta app."); }
  e.target.value = "";
});

// ================= Hoja (panel que sube desde abajo) =================
let manejadorHoja = null, dibujanteHoja = null;
function abrirHoja(dibujante, manejador) {
  dibujanteHoja = dibujante; manejadorHoja = manejador;
  $("#hoja-contenido").innerHTML = dibujante();
  const h = $("#hoja");
  if (!h.open) h.showModal();
  $("#hoja-contenido").scrollTop = 0;
}
function cerrarHoja() { const h = $("#hoja"); if (h.open) h.close(); }
$("#hoja").addEventListener("click", (e) => {
  if (e.target.id === "hoja" || e.target.closest("[data-cerrar]")) return cerrarHoja();
  const el = e.target.closest("[data-hoja]");
  if (el && manejadorHoja) {
    const redibujar = manejadorHoja(el.dataset.hoja, el);
    if (redibujar) $("#hoja-contenido").innerHTML = dibujanteHoja();
  }
});
$("#hoja").addEventListener("submit", (e) => {
  e.preventDefault();
  if (e.target.dataset.form === "perfil") guardarPerfil(e.target);
});

// ================= Eventos de la pantalla principal =================
document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-accion], [data-vista]");
  if (!el || el.closest("#hoja")) return;
  if (el.dataset.vista) return ir(el.dataset.vista);
  const pf = perfil();
  switch (el.dataset.accion) {
    case "nuevo-perfil": hojaEditarPerfil(null); break;
    case "perfiles": S.perfiles.length ? hojaPerfiles() : hojaEditarPerfil(null); break;
    case "editar-perfil": hojaEditarPerfil(pf.id); break;
    case "dia": diaVisto = sumarDias(diaVisto, +el.dataset.n); dibujar(); break;
    case "dia-hoy": diaVisto = hoyClave(); dibujar(); break;
    case "ver-receta": hojaReceta(el.dataset.id, el.dataset.slot); break;
    case "cambiar": hojaCambiar(el.dataset.slot, el.dataset.tipo); break;
    case "ir-entreno": rutinaVista = el.dataset.letra; ir("entreno"); break;
    case "filtro": filtroRecetas = el.dataset.v; dibujar(); break;
    case "rutina": rutinaVista = el.dataset.l; dibujar(); break;
    case "borrar-medida":
      if (confirm("¿Borrar este registro?")) { S.medidas[pf.id] = S.medidas[pf.id].filter((m) => m.fecha !== el.dataset.fecha); guardar(); dibujar(); }
      break;
  }
});
document.addEventListener("change", (e) => {
  const el = e.target; if (el.closest("#hoja")) return;
  const pf = perfil();
  if (el.dataset.accion === "hecha") { diaDe(pf, diaVisto).hechas[el.dataset.slot] = el.checked; guardar(); dibujar(); }
  if (el.dataset.accion === "ej-hecho") {
    const k = hoyClave(); S.entrenos[pf.id][k] ??= {}; S.entrenos[pf.id][k][el.dataset.l] ??= {};
    S.entrenos[pf.id][k][el.dataset.l][el.dataset.i] = el.checked; guardar(); dibujar();
  }
  if (el.dataset.accion === "kg") {
    const k = hoyClave(), lista = (S.cargas[pf.id][el.dataset.nombre] ||= []);
    const i = lista.findIndex((h) => h.fecha === k);
    const v = parseFloat(String(el.value).replace(",", "."));
    if (i >= 0) lista.splice(i, 1);
    if (v > 0) lista.push({ fecha: k, kg: v });
    guardar();
  }
});
document.addEventListener("input", (e) => {
  if (e.target.dataset.accion === "buscar") {
    busqueda = e.target.value;
    const pos = e.target.selectionStart; dibujar();
    const nuevo = $(".buscar"); nuevo.focus(); nuevo.setSelectionRange(pos, pos);
  }
});
document.addEventListener("submit", (e) => {
  if (e.target.dataset.form !== "medida") return;
  e.preventDefault();
  const pf = perfil(), f = new FormData(e.target);
  const peso = parseFloat(f.get("peso")), cintura = parseFloat(f.get("cintura"));
  if (!(peso > 0) && !(cintura > 0)) return;
  const lista = (S.medidas[pf.id] ||= []), k = hoyClave();
  const reg = lista.find((m) => m.fecha === k) || (lista.push({ fecha: k }), lista[lista.length - 1]);
  if (peso > 0) { reg.peso = peso; pf.peso = peso; } // las porciones siguen al peso actual
  if (cintura > 0) reg.cintura = cintura;
  guardar(); dibujar();
});

// ================= Arranque =================
dibujar();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
// Si la app queda abierta y cambia el día, volver a "hoy".
let ultimoDia = hoyClave();
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && hoyClave() !== ultimoDia) { ultimoDia = diaVisto = hoyClave(); dibujar(); }
});
