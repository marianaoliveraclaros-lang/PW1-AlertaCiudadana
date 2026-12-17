// Elementos principales
const gridCasos = document.getElementById('gridCasos');
const filtroNombre = document.getElementById('filtroNombre');
const filtroEstado = document.getElementById('filtroEstado');
const filtroEdad = document.getElementById('filtroEdad');
const filtroLugar = document.getElementById('filtroLugar');
const btnLimpiarFiltros = document.getElementById('btnLimpiarFiltros');
const contadorVisibles = document.getElementById('contadorVisibles');

const formReporte = document.getElementById('formReporte');
const mensajeFormulario = document.getElementById('mensajeFormulario');

// Modal
const modal = document.getElementById('modalDetalle');
const btnCerrarModal = document.getElementById('btnCerrarModal');
const btnImprimirFicha = document.getElementById('btnImprimirFicha');
const btnMarcarModal = document.getElementById('btnMarcarModal');
let tarjetaActual = null;

// --- 1. Actualizar contadores en vivo ---
function actualizarContadores() {
  const tarjetas = document.querySelectorAll('.tarjeta-caso');
  let activos = 0;
  let encontrados = 0;
  let visibles = 0;

  tarjetas.forEach((tarjeta) => {
    const estado = (tarjeta.dataset.estado || '').toLowerCase();
    if (estado.includes('encontrado')) {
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

// --- 2. Filtrado dinámico ---
function aplicarFiltros() {
  const textoNombre = filtroNombre.value.trim().toLowerCase();
  const estadoSel = filtroEstado.value;
  const edadSel = filtroEdad.value;
  const textoLugar = filtroLugar.value.trim().toLowerCase();

  const tarjetas = document.querySelectorAll('.tarjeta-caso');

  tarjetas.forEach((tarjeta) => {
    const nombre = (tarjeta.dataset.nombre || '').toLowerCase();
    const estado = tarjeta.dataset.estado || '';
    const edad = parseInt(tarjeta.dataset.edad, 10) || 0;
    const lugar = (tarjeta.dataset.lugar || '').toLowerCase();

    const coincideNombre = !textoNombre || nombre.includes(textoNombre);
    const coincideEstado = !estadoSel || estado === estadoSel;
    const coincideLugar = !textoLugar || lugar.includes(textoLugar);

    let coincideEdad = true;
    if (edadSel === 'nino') coincideEdad = edad <= 12;
    if (edadSel === 'joven') coincideEdad = edad >= 13 && edad <= 25;
    if (edadSel === 'adulto') coincideEdad = edad >= 26;

    if (coincideNombre && coincideEstado && coincideLugar && coincideEdad) {
      tarjeta.style.display = '';
    } else {
      tarjeta.style.display = 'none';
    }
  });

  actualizarContadores();
}

[filtroNombre, filtroLugar].forEach((input) =>
  input.addEventListener('input', aplicarFiltros)
);
[filtroEstado, filtroEdad].forEach((select) =>
  select.addEventListener('change', aplicarFiltros)
);

btnLimpiarFiltros.addEventListener('click', () => {
  filtroNombre.value = '';
  filtroEstado.value = '';
  filtroEdad.value = '';
  filtroLugar.value = '';
  aplicarFiltros();
});

// --- 3. Marcar como encontrado ---
function marcarComoEncontrado(tarjeta) {
  tarjeta.dataset.estado = 'Encontrado';
  tarjeta.classList.add('es-encontrado');

  const etiqueta = tarjeta.querySelector('.etiqueta');
  if (etiqueta) {
    etiqueta.textContent = 'Encontrado';
    etiqueta.classList.remove('estado-activo');
    etiqueta.classList.add('estado-encontrado');
  }

  const btnTarjeta = tarjeta.querySelector('.btn-marcar-encontrado');
  if (btnTarjeta) {
    btnTarjeta.textContent = 'Encontrado';
    btnTarjeta.disabled = true;
  }

  aplicarFiltros();
}

// --- 4. Abrir modal de vista previa / ficha imprimible ---
function abrirDetalle(tarjeta) {
  tarjetaActual = tarjeta;
  const esEncontrado = tarjeta.dataset.estado === 'Encontrado';

  document.getElementById('modalNombre').textContent = tarjeta.dataset.nombre || 'Sin nombre';
  document.getElementById('modalEdad').textContent = tarjeta.dataset.edad || '-';
  document.getElementById('modalLugar').textContent = tarjeta.dataset.lugar || '-';
  document.getElementById('modalContacto').textContent = tarjeta.dataset.contacto || 'Línea 110';
  document.getElementById('modalDescripcion').textContent =
    tarjeta.dataset.descripcion || 'Si tienes información sobre este caso, comunícate de inmediato.';

  const badgeModal = document.getElementById('modalEstado');
  badgeModal.textContent = esEncontrado ? 'ENCONTRADO' : 'BÚSQUEDA ACTIVA';
  badgeModal.classList.toggle('encontrado', esEncontrado);

  btnMarcarModal.disabled = esEncontrado;
  btnMarcarModal.textContent = esEncontrado ? 'Ya está encontrado' : 'Marcar como encontrado';

  modal.hidden = false;
}

// Delegación de eventos para botones dentro de tarjetas (incluye nuevas)
gridCasos.addEventListener('click', (e) => {
  const tarjeta = e.target.closest('.tarjeta-caso');
  if (!tarjeta) return;

  if (e.target.classList.contains('btn-ver-detalle')) {
    abrirDetalle(tarjeta);
  }
  if (e.target.classList.contains('btn-marcar-encontrado')) {
    marcarComoEncontrado(tarjeta);
  }
});

// Acciones del modal
btnCerrarModal.addEventListener('click', () => {
  modal.hidden = true;
});

modal.addEventListener('click', (e) => {
  if (e.target === modal) modal.hidden = true;
});

btnImprimirFicha.addEventListener('click', () => {
  window.print();
});

btnMarcarModal.addEventListener('click', () => {
  if (!tarjetaActual) return;
  marcarComoEncontrado(tarjetaActual);
  abrirDetalle(tarjetaActual);
});

// --- 5. Validación y alta de nuevo reporte ---
formReporte.addEventListener('submit', (e) => {
  e.preventDefault();

  const nombre = document.getElementById('repNombre').value.trim();
  const edad = parseInt(document.getElementById('repEdad').value, 10);
  const lugar = document.getElementById('repLugar').value.trim();
  const contacto = document.getElementById('repContacto').value.trim();
  const descripcion =
    document.getElementById('repDescripcion').value.trim() ||
    'Reporte ciudadano pendiente de más detalles.';

  mensajeFormulario.hidden = false;
  mensajeFormulario.classList.remove('error', 'exito');

  if (nombre.length < 3 || lugar.length < 3 || contacto.length < 6 || isNaN(edad) || edad < 1 || edad > 120) {
    mensajeFormulario.classList.add('error');
    mensajeFormulario.textContent =
      'Revisa los datos: ingresa nombre y lugar válidos (mín. 3 letras), contacto (mín. 6 caracteres) y edad entre 1 y 120.';
    return;
  }

  const nuevaTarjeta = document.createElement('article');
  nuevaTarjeta.className = 'tarjeta-caso';
  nuevaTarjeta.dataset.nombre = nombre;
  nuevaTarjeta.dataset.estado = 'Búsqueda Activa';
  nuevaTarjeta.dataset.edad = String(edad);
  nuevaTarjeta.dataset.lugar = lugar;
  nuevaTarjeta.dataset.contacto = contacto;
  nuevaTarjeta.dataset.descripcion = descripcion;

  nuevaTarjeta.innerHTML = `
    <div class="tarjeta-cabecera">
      <span class="etiqueta estado-activo">Búsqueda Activa</span>
      <span class="edad-tag">${edad} años</span>
    </div>
    <h3>${nombre}</h3>
    <p class="dato"><strong>Última ubicación:</strong> ${lugar}</p>
    <p class="dato"><strong>Contacto:</strong> ${contacto}</p>
    <p class="descripcion-corta">${descripcion}</p>
    <div class="tarjeta-acciones">
      <button type="button" class="btn btn-primario btn-sm btn-ver-detalle">Ver detalles</button>
      <button type="button" class="btn btn-encontrado btn-sm btn-marcar-encontrado">Marcar encontrado</button>
    </div>
  `;

  gridCasos.prepend(nuevaTarjeta);
  formReporte.reset();
  aplicarFiltros();

  mensajeFormulario.classList.add('exito');
  mensajeFormulario.textContent = `¡Alerta publicada correctamente para ${nombre}! Ya aparece en Casos activos.`;
});

// Inicializar contadores al cargar
aplicarFiltros();