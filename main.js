const formFiltro = document.getElementById('form-filtro');
const filtroNombre = document.getElementById('filtro-nombre');
const filtroEstado = document.getElementById('filtro-estado');
const checksEdad = document.querySelectorAll('input[name="edad"]');
const filtroLugar = document.getElementById('filtro-lugar');
const btnLimpiar = document.getElementById('btn-limpiar');

const gridCasos = document.getElementById('grid-casos');
const contadorCasos = document.getElementById('contador-casos');
const mensajeFiltro = document.getElementById('mensaje-filtro');

const elTotal = document.getElementById('total-casos');
const elActivos = document.getElementById('casos-activos');
const elEncontrados = document.getElementById('casos-encontrados');

const formReporte = document.getElementById('form-reporte');
const mensajeValidacion = document.getElementById('mensaje-validacion');

const modal = document.getElementById('modalDetalle');
const btnCerrarModal = document.getElementById('btnCerrarModal');
const btnImprimirFicha = document.getElementById('btnImprimirFicha');
const btnMarcarModal = document.getElementById('btnMarcarModal');
let tarjetaSeleccionada = null;

function obtenerGrupoEdad(edad) {
  if (edad <= 17) return 'menor';
  if (edad <= 59) return 'adulto';
  return 'mayor';
}

function actualizarContadorVivo() {
  const tarjetas = document.querySelectorAll('.tarjeta-caso');
  let activos = 0;
  let encontrados = 0;
  let visibles = 0;

  tarjetas.forEach((tarjeta) => {
    const estado = (tarjeta.dataset.estado || '').toUpperCase();
    if (estado.includes('ENCONTRADO')) {
      encontrados++;
    } else {
      activos++;
    }
    if (tarjeta.style.display !== 'none') {
      visibles++;
    }
  });

  if (elTotal) elTotal.textContent = tarjetas.length;
  if (elActivos) elActivos.textContent = activos;
  if (elEncontrados) elEncontrados.textContent = encontrados;
  if (contadorCasos) {
    contadorCasos.textContent = `Mostrando ${visibles} de ${tarjetas.length} casos • Alertas recientes`;
  }
}

function aplicarFiltros() {
  const nombreBuscado = (filtroNombre?.value || '').trim().toLowerCase();
  const estadoSeleccionado = (filtroEstado?.value || 'todos').toUpperCase();
  const lugarBuscado = (filtroLugar?.value || '').trim().toLowerCase();
  const edadesMarcadas = Array.from(checksEdad)
    .filter((chk) => chk.checked)
    .map((chk) => chk.value);

  const tarjetas = document.querySelectorAll('.tarjeta-caso');
  let coinciden = 0;

  tarjetas.forEach((tarjeta) => {
    const nombre = (tarjeta.dataset.nombre || '').toLowerCase();
    const estado = (tarjeta.dataset.estado || '').toUpperCase();
    const grupoEdad = tarjeta.dataset.grupoEdad || obtenerGrupoEdad(parseInt(tarjeta.dataset.edad, 10) || 0);
    const lugar = (tarjeta.dataset.lugar || '').toLowerCase();

    const cumpleNombre = !nombreBuscado || nombre.includes(nombreBuscado);
    const cumpleEstado = estadoSeleccionado === 'TODOS' || estado === estadoSeleccionado;
    const cumpleLugar = !lugarBuscado || lugar.includes(lugarBuscado);
    const cumpleEdad = edadesMarcadas.length === 0 || edadesMarcadas.includes(grupoEdad);

    const visible = cumpleNombre && cumpleEstado && cumpleLugar && cumpleEdad;
    tarjeta.style.display = visible ? '' : 'none';
    if (visible) coinciden++;
  });

  if (mensajeFiltro) {
    mensajeFiltro.textContent =
      coinciden === 0 ? 'No se encontraron casos con los filtros seleccionados.' : '';
  }

  actualizarContadorVivo();
}

formFiltro?.addEventListener('submit', (e) => {
  e.preventDefault();
  aplicarFiltros();
});

filtroNombre?.addEventListener('input', aplicarFiltros);
filtroEstado?.addEventListener('change', aplicarFiltros);
filtroLugar?.addEventListener('input', aplicarFiltros);
checksEdad.forEach((chk) => chk.addEventListener('change', aplicarFiltros));

btnLimpiar?.addEventListener('click', () => {
  if (filtroNombre) filtroNombre.value = '';
  if (filtroEstado) filtroEstado.value = 'todos';
  if (filtroLugar) filtroLugar.value = '';
  checksEdad.forEach((chk) => (chk.checked = false));
  aplicarFiltros();
});

function marcarComoEncontrado(tarjeta) {
  tarjeta.dataset.estado = 'ENCONTRADO';

  const badge = tarjeta.querySelector('.badge');
  if (badge) {
    badge.textContent = 'ENCONTRADO';
    badge.classList.remove('badge-activa');
    badge.classList.add('badge-encontrado');
  }

  const btnEncontrado = tarjeta.querySelector('.btn-encontrado');
  if (btnEncontrado) {
    btnEncontrado.textContent = 'Encontrado';
    btnEncontrado.disabled = true;
  }

  aplicarFiltros();
}

function abrirModalDetalle(tarjeta) {
  tarjetaSeleccionada = tarjeta;
  const esEncontrado = (tarjeta.dataset.estado || '').toUpperCase() === 'ENCONTRADO';

  document.getElementById('modalNombre').textContent =
    tarjeta.dataset.titulo || (tarjeta.dataset.nombre || '').toUpperCase();
  document.getElementById('modalEdad').textContent = tarjeta.dataset.edad || '-';
  document.getElementById('modalLugar').textContent = tarjeta.dataset.lugar || '-';
  document.getElementById('modalContacto').textContent = tarjeta.dataset.contacto || '110 / 122';
  document.getElementById('modalDescripcion').textContent =
    tarjeta.dataset.descripcion || '';

  const estadoBadge = document.getElementById('modalEstado');
  estadoBadge.textContent = esEncontrado ? 'ENCONTRADO' : 'BÚSQUEDA ACTIVA';
  estadoBadge.classList.toggle('badge-encontrado', esEncontrado);
  estadoBadge.classList.toggle('badge-activa', !esEncontrado);

  btnMarcarModal.disabled = esEncontrado;
  btnMarcarModal.textContent = esEncontrado ? 'Ya encontrado' : 'Marcar encontrado';

  modal.hidden = false;
}

gridCasos?.addEventListener('click', (e) => {
  const tarjeta = e.target.closest('.tarjeta-caso');
  if (!tarjeta) return;

  if (e.target.classList.contains('btn-detalle')) {
    abrirModalDetalle(tarjeta);
  }
  if (e.target.classList.contains('btn-encontrado')) {
    marcarComoEncontrado(tarjeta);
  }
});

btnCerrarModal?.addEventListener('click', () => {
  modal.hidden = true;
});

modal?.addEventListener('click', (e) => {
  if (e.target === modal) modal.hidden = true;
});

btnImprimirFicha?.addEventListener('click', () => {
  window.print();
});

btnMarcarModal?.addEventListener('click', () => {
  if (!tarjetaSeleccionada) return;
  marcarComoEncontrado(tarjetaSeleccionada);
  abrirModalDetalle(tarjetaSeleccionada);
});

formReporte?.addEventListener('submit', (e) => {
  e.preventDefault();

  const nombreInput = document.getElementById('rep-nombre').value.trim();
  const edad = parseInt(document.getElementById('rep-edad').value, 10);
  const lugar = document.getElementById('rep-lugar').value.trim();
  const contacto = document.getElementById('rep-contacto').value.trim();

  if (!mensajeValidacion) return;
  mensajeValidacion.classList.remove('error', 'exito');

  if (nombreInput.length < 3 || lugar.length < 2 || contacto.length < 3 || isNaN(edad) || edad < 1 || edad > 120) {
    mensajeValidacion.classList.add('error');
    mensajeValidacion.textContent =
      'Completa nombre, ciudad/zona, contacto válidos y una edad entre 1 y 120.';
    return;
  }

  const tituloMayus = nombreInput.toUpperCase();
  const grupoEdad = obtenerGrupoEdad(edad);
  const descripcion = `Edad: ${edad} años • ${lugar}. Contacto: ${contacto}.`;

  const nuevaTarjeta = document.createElement('article');
  nuevaTarjeta.className = 'tarjeta-caso';
  nuevaTarjeta.dataset.nombre = nombreInput.toLowerCase();
  nuevaTarjeta.dataset.titulo = tituloMayus;
  nuevaTarjeta.dataset.estado = 'BÚSQUEDA ACTIVA';
  nuevaTarjeta.dataset.edad = String(edad);
  nuevaTarjeta.dataset.grupoEdad = grupoEdad;
  nuevaTarjeta.dataset.lugar = lugar;
  nuevaTarjeta.dataset.contacto = contacto;
  nuevaTarjeta.dataset.descripcion = descripcion;

  nuevaTarjeta.innerHTML = `
    <div class="contenedor-foto">
      <img src="img/icono.png" alt="Foto de ${tituloMayus}" class="foto-caso-img" />
    </div>
    <div class="datos-caso">
      <h3>${tituloMayus}</h3>
      <span class="badge badge-activa">BÚSQUEDA ACTIVA</span>
      <p>Edad: ${edad} años • ${lugar}</p>
      <p class="contacto-caso">Contacto: ${contacto}</p>
      <div class="acciones-caso">
        <button type="button" class="btn-accion btn-detalle">Ver detalles</button>
        <button type="button" class="btn-accion btn-encontrado">Marcar encontrado</button>
      </div>
    </div>
  `;

  gridCasos.prepend(nuevaTarjeta);
  formReporte.reset();
  aplicarFiltros();

  mensajeValidacion.classList.add('exito');
  mensajeValidacion.textContent = `Alerta registrada para ${tituloMayus}.`;
});

aplicarFiltros();