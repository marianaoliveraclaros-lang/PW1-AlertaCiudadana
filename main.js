// T04: Funcionalidad 1 — Filtrado dinámico de casos activos
const formFiltro = document.getElementById("form-filtro");
const inputNombre = document.getElementById("filtro-nombre");
const selectEstado = document.getElementById("filtro-estado");
const inputLugar = document.getElementById("filtro-lugar");
const btnLimpiar = document.getElementById("btn-limpiar");
const gridCasos = document.getElementById("grid-casos");
const contadorCasos = document.getElementById("contador-casos");
const mensajeFiltro = document.getElementById("mensaje-filtro");

function obtenerEdadesSeleccionadas() {
  const marcados = document.querySelectorAll('input[name="edad"]:checked');
  return Array.from(marcados).map((chk) => chk.value);
}

function aplicarFiltrosCasos() {
  const textoNombre = inputNombre.value.trim().toLowerCase();
  const estadoSeleccionado = selectEstado.value;
  const edadesSeleccionadas = obtenerEdadesSeleccionadas();
  const textoLugar = inputLugar.value.trim().toLowerCase();

  const tarjetas = gridCasos.querySelectorAll(".tarjeta-caso");
  let visibles = 0;

  tarjetas.forEach((tarjeta) => {
    const nombre = (tarjeta.dataset.nombre || "").toLowerCase();
    const estado = tarjeta.dataset.estado || "";
    const grupoEdad = tarjeta.dataset.grupoEdad || "";
    const lugar = (tarjeta.dataset.lugar || "").toLowerCase();

    const coincideNombre = !textoNombre || nombre.includes(textoNombre);
    const coincideEstado = estadoSeleccionado === "todos" || estado === estadoSeleccionado;
    const coincideEdad = edadesSeleccionadas.length === 0 || edadesSeleccionadas.includes(grupoEdad);
    const coincideLugar = !textoLugar || lugar.includes(textoLugar);

    const mostrar = coincideNombre && coincideEstado && coincideEdad && coincideLugar;
    tarjeta.style.display = mostrar ? "flex" : "none";
    if (mostrar) {
      visibles++;
    }
  });

  contadorCasos.textContent = `Mostrando ${visibles} caso(s) • Alertas recientes`;

  if (visibles === 0) {
    mensajeFiltro.textContent = "No se encontraron casos con esos criterios de búsqueda.";
    mensajeFiltro.className = "mensaje-estado msg-error";
  } else {
    mensajeFiltro.textContent = `Filtro aplicado: ${visibles} resultado(s) visible(s).`;
    mensajeFiltro.className = "mensaje-estado";
  }
}

if (formFiltro) {
  formFiltro.addEventListener("submit", (evento) => {
    evento.preventDefault();
    aplicarFiltrosCasos();
  });
}

if (btnLimpiar) {
  btnLimpiar.addEventListener("click", () => {
    formFiltro.reset();
    aplicarFiltrosCasos();
    mensajeFiltro.textContent = "Filtros restablecidos.";
    mensajeFiltro.className = "mensaje-estado";
  });
}

// T05: Funcionalidad 2 — Registro con validación de datos en "Reportar Caso"
const formReporte = document.getElementById("form-reporte");
const mensajeValidacion = document.getElementById("mensaje-validacion");

function determinarGrupoEdad(edadNumero) {
  return edadNumero < 18 ? "menor" : "adulto";
}

function crearTarjetaReporte({ nombre, edad, lugar, contacto }) {
  const grupoEdad = determinarGrupoEdad(edad);
  const iniciales = nombre
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0].toUpperCase())
    .join("");

  const articulo = document.createElement("article");
  articulo.className = "tarjeta-caso";
  articulo.dataset.nombre = nombre.toLowerCase();
  articulo.dataset.estado = "BÚSQUEDA ACTIVA";
  articulo.dataset.grupoEdad = grupoEdad;
  articulo.dataset.lugar = lugar.toLowerCase();

  articulo.innerHTML = `
    <div class="foto-caso foto-1" aria-hidden="true">${iniciales || "AC"}</div>
    <div class="datos-caso">
      <h3>${nombre.toUpperCase()}</h3>
      <span class="badge badge-activa">BÚSQUEDA ACTIVA</span>
      <p>Edad: ${edad} años • ${lugar}</p>
      <p class="contacto-caso">Contacto: ${contacto}</p>
    </div>
  `;

  return articulo;
}

if (formReporte) {
  formReporte.addEventListener("submit", (evento) => {
    evento.preventDefault();

    const nombre = document.getElementById("rep-nombre").value.trim();
    const edadValor = document.getElementById("rep-edad").value.trim();
    const lugar = document.getElementById("rep-lugar").value.trim();
    const contacto = document.getElementById("rep-contacto").value.trim();
    const edadNumero = Number(edadValor);

    if (nombre.length < 3 || Number.isNaN(edadNumero) || edadNumero <= 0 || edadNumero > 120 || lugar.length < 2 || contacto.length < 3) {
      mensajeValidacion.textContent = "Error de validación: ingrese nombre válido, edad entre 1 y 120, lugar y contacto.";
      mensajeValidacion.className = "mensaje-validacion msg-error";
      return;
    }

    const nuevaTarjeta = crearTarjetaReporte({
      nombre,
      edad: edadNumero,
      lugar,
      contacto,
    });
    gridCasos.prepend(nuevaTarjeta);

    mensajeValidacion.textContent = `Alerta registrada para ${nombre.toUpperCase()} (${edadNumero} años, ${lugar}).`;
    mensajeValidacion.className = "mensaje-validacion msg-exito";
    formReporte.reset();
    aplicarFiltrosCasos();
  });
}