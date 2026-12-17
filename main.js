const gridCasos = document.getElementById('gridCasos');
const filtroNombre = document.getElementById('filtroNombre');
const btnBuscar = document.getElementById('btnBuscar');
const filtroEstado = document.getElementById('filtroEstado');
const checksEdad = document.querySelectorAll('.filtro-edad');
const filtroLugar = document.getElementById('filtroLugar');
const btnLimpiarFiltros = document.getElementById('btnLimpiarFiltros');
const contadorVisibles = document.getElementById('contadorVisibles');

const formReporte = document.getElementById('formReporte');
const mensajeFormulario = document.getElementById('mensajeFormulario');

const modal = document.getElementById('modalDetalle');
const btnCerrarModal = document.getElementById('btnCerrarModal');
const btnImprimirFicha = document.getElementById('btnImprimirFicha');
const btnMarcarModal = document.getElementById('btnMarcarModal');
let tarjetaActual = null;

function clasificarEdad(edad) {
  if (edad <= 17) return 'menor';
  if (edad <= 59) return 'adulto';
  return 'mayor';
}

function actualizarContadores() {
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

  document.getElementById('totalCasos').textContent = tarjetas.length;
  document.getElementById('casosActivos').textContent = activos;
  document.getElementById('casosEncontrados').textContent = encontrados;
  contadorVisibles.textContent = `Mostrando ${visibles} de ${tarjetas.length} caso(s)`;
}

function aplicarFiltros() {
  const textoNombre = filtroNombre.value.trim().toLowerCase();
  const estadoSel = filtroEstado.value.toUpperCase();
  const textoLugar = filtroLugar.value.trim().toLowerCase();
  const edadesMarcadas = Array.from(checksEdad)
    .filter((chk) => chk.checked)
    .map((chk) => chk.value);

  const tarjetas = document.querySelectorAll('.tarjeta-caso');

  tarjetas.forEach((tarjeta) => {
    const nombre = (tarjeta.dataset.nombre || '').toLowerCase();
    const estado = (tarjeta.dataset.estado || '').toUpperCase();
    const edad = parseInt(tarjeta.dataset.edad, 10) || 0;
    const catEdad = tarjeta.dataset.categoriaEdad || clasificarEdad(edad);
    const lugar = (tarjeta.dataset.lugar || '').toLowerCase();

    const okNombre = !textoNombre || nombre.includes(textoNombre);
    const okEstado = !estadoSel || estado === estadoSel;
    const okLugar = !textoLugar || lugar.includes(textoLugar);
    const okEdad = edadesMarcadas.length === 0 || edadesMarcadas.includes(catEdad);

    tarjeta.style.display = okNombre && okEstado && okLugar && okEdad ? '' : 'none';
  });

  actualizarContadores();
}

[filtroNombre, filtroLugar].forEach((el) => el.addEventListener('input', aplicarFiltros));
btnBuscar.addEventListener('click', aplicarFiltros);
filtroEstado.addEventListener('change', aplicarFiltros);
checksEdad.forEach((chk) => chk.addEventListener('change', aplicarFiltros));

btnLimpiarFiltros.addEventListener('click', () => {
  filtroNombre.value = '';
  filtroEstado.value = '';
  filtroLugar.value = '';
  checksEdad.forEach((chk) => (chk.checked = false));
  aplicarFiltros();
});

function marcarComoEncontrado(tarjeta) {
  tarjeta.dataset.estado = 'ENCONTRADO';
  tarjeta.classList.add('es-encontrado');

  const badge = tarjeta.querySelector('.badge-estado');
  if (badge) {
    badge.textContent = 'ENCONTRADO';
    badge.classList.remove('badge-activo');
    badge.classList.add('badge-encontrado');
  }

  const btn = tarjeta.querySelector('.btn-marcar-encontrado');
  if (btn) {
    btn.textContent = 'Encontrado';
    btn.disabled = true;
  }

  aplicarFiltros();
}

function abrirDetalle(tarjeta) {
  tarjetaActual = tarjeta;
  const esEncontrado = (tarjeta.dataset.estado || '').toUpperCase() === 'ENCONTRADO';

  document.getElementById('modalNombre').textContent = tarjeta.dataset.nombre || '';
  document.getElementById('modalEdad').textContent = tarjeta.dataset.edad || '';
  document.getElementById('modalLugar').textContent = tarjeta.dataset.lugar || '';
  document.getElementById('modalContacto').textContent = tarjeta.dataset.contacto || '';
  document.getElementById('modalDescripcion').textContent = tarjeta.dataset.descripcion || '';

  const modalEstado = document.getElementById('modalEstado');
  modalEstado.textContent = esEncontrado ? 'ENCONTRADO' : 'BÚSQUEDA ACTIVA';
  modalEstado.classList.toggle('badge-encontrado', esEncontrado);
  modalEstado.classList.toggle('badge-activo', !esEncontrado);

  btnMarcarModal.disabled = esEncontrado;
  btnMarcarModal.textContent = esEncontrado ? 'Ya encontrado' : 'Marcar como encontrado';

  modal.hidden = false;
}

gridCasos.addEventListener('click', (e) => {
  const tarjeta = e.target.closest('.tarjeta-caso');
  if (!tarjeta) return;

  if (e.target.classList.contains('btn-ver-detalle')) abrirDetalle(tarjeta);
  if (e.target.classList.contains('btn-marcar-encontrado')) marcarComoEncontrado(tarjeta);
});

btnCerrarModal.addEventListener('click', () => (modal.hidden = true));
modal.addEventListener('click', (e) => {
  if (e.target === modal) modal.hidden = true;
});
btnImprimirFicha.addEventListener('click', () => window.print());
btnMarcarModal.addEventListener('click', () => {
  if (!tarjetaActual) return;
  marcarComoEncontrado(tarjetaActual);
  abrirDetalle(tarjetaActual);
});

formReporte.addEventListener('submit', (e) => {
  e.preventDefault();

  const nombre = document.getElementById('repNombre').value.trim().toUpperCase();
  const edad = parseInt(document.getElementById('repEdad').value, 10);
  const lugar = document.getElementById('repLugar').value.trim();
  const contacto = document.getElementById('repContacto').value.trim();
  const descripcion =
    document.getElementById('repDescripcion').value.trim() ||
    `${nombre}, ${edad} años · ${lugar}. Contacto: ${contacto}.`;

  mensajeFormulario.hidden = false;
  mensajeFormulario.classList.remove('error', 'exito');

  if (nombre.length < 3 || lugar.length < 3 || contacto.length < 3 || isNaN(edad) || edad < 1 || edad > 120) {
    mensajeFormulario.classList.add('error');
    mensajeFormulario.textContent =
      'Completa nombre, ciudad/zona, contacto válidos y una edad entre 1 y 120 años.';
    return;
  }

  const catEdad = clasificarEdad(edad);
  const nueva = document.createElement('article');
  nueva.className = 'tarjeta-caso';
  nueva.dataset.nombre = nombre;
  nueva.dataset.estado = 'BÚSQUEDA ACTIVA';
  nueva.dataset.edad = String(edad);
  nueva.dataset.categoriaEdad = catEdad;
  nueva.dataset.lugar = lugar;
  nueva.dataset.contacto = contacto;
  nueva.dataset.descripcion = descripcion;

  nueva.innerHTML = `
    <img
      class="foto-caso"
      alt="${nombre}"
      src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='90' height='105' viewBox='0 0 90 105'><rect width='90' height='105' fill='%23dbeafe'/><circle cx='45' cy='38' r='16' fill='%231e3a8a'/><path d='M18 92c3-20 15-30 27-30s24 10 27 30' fill='%231e3a8a'/></svg>"
    />
    <div class="info-caso">
      <h3>${nombre}</h3>
      <span class="badge-estado badge-activo">BÚSQUEDA ACTIVA</span>
      <p><strong>Edad:</strong> ${edad} años · ${lugar}</p>
      <p><strong>Contacto:</strong> ${contacto}</p>
      <div class="acciones-caso">
        <button type="button" class="btn-mini btn-azul btn-ver-detalle">Ver detalles</button>
        <button type="button" class="btn-mini btn-verde btn-marcar-encontrado">Marcar encontrado</button>
      </div>
    </div>
  `;

  gridCasos.prepend(nueva);
  formReporte.reset();
  aplicarFiltros();

  mensajeFormulario.classList.add('exito');
  mensajeFormulario.textContent = `Alerta registrada para ${nombre}.`;
});

aplicarFiltros();