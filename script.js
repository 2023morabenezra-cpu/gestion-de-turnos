// Elementos del DOM
const form = document.getElementById('turno-form');
const inputNombre = document.getElementById('nombre');
const inputDia = document.getElementById('dia');
const selectHorario = document.getElementById('horario');
const selectMotivo = document.getElementById('motivo');
const mensajeAlerta = document.getElementById('mensaje-alerta');
const listaTurnos = document.getElementById('lista-turnos');
const contadorTurnos = document.getElementById('contador-turnos');

// Elementos del Modal Comprobante
const modal = document.getElementById('modal-comprobante');
const btnCerrarModal = document.getElementById('btn-cerrar-modal');
const btnImprimir = document.getElementById('btn-imprimir');

// Estado de la aplicación (recupera de localStorage si existe)
let turnos = JSON.parse(localStorage.getItem('turnos_app')) || [];

// Configurar fecha mínima al día de hoy
const hoy = new Date().toISOString().split('T')[0];
inputDia.setAttribute('min', hoy);

// Función para mostrar alertas visuales
function mostrarAlerta(texto, tipo) {
  mensajeAlerta.textContent = texto;
  mensajeAlerta.className = `alerta ${tipo}`;
  setTimeout(() => {
    mensajeAlerta.className = 'alerta oculto';
  }, 4000);
}

// Validación real: verifica si ya existe un turno en el mismo día y horario
function existeChoqueHorario(dia, horario) {
  return turnos.some(turno => turno.dia === dia && turno.horario === horario);
}

// Guardar en localStorage y actualizar interfaz
function guardarYRenderizar() {
  localStorage.setItem('turnos_app', JSON.stringify(turnos));
  renderizarTurnos();
}

// Formatear fecha YYYY-MM-DD a DD/MM/YYYY
function formatearFecha(fechaISO) {
  const [anio, mes, dia] = fechaISO.split('-');
  return `${dia}/${mes}/${anio}`;
}

// Renderizar listado de turnos
function renderizarTurnos() {
  contadorTurnos.textContent = `${turnos.length} ${turnos.length === 1 ? 'turno' : 'turnos'}`;

  if (turnos.length === 0) {
    listaTurnos.innerHTML = '<p class="empty-state">No hay turnos registrados todavía.</p>';
    return;
  }

  // Ordenar por fecha y hora más próxima
  const turnosOrdenados = [...turnos].sort((a, b) => {
    return `${a.dia} ${a.horario}`.localeCompare(`${b.dia} ${b.horario}`);
  });

  listaTurnos.innerHTML = turnosOrdenados.map(turno => `
    <div class="turno-item">
      <div class="turno-info">
        <h3>${turno.nombre}</h3>
        <p>📅 ${formatearFecha(turno.dia)} | ⏰ ${turno.horario} hs | 🩺 ${turno.motivo}</p>
      </div>
      <div class="turno-acciones">
        <button class="btn-secondary" onclick="verComprobante('${turno.id}')">Comprobante</button>
        <button class="btn-danger" onclick="eliminarTurno('${turno.id}')">Cancelar</button>
      </div>
    </div>
  `).join('');
}

// Evento de envío del formulario
form.addEventListener('submit', (e) => {
  e.preventDefault();

  const nombre = inputNombre.value.trim();
  const dia = inputDia.value;
  const horario = selectHorario.value;
  const motivo = selectMotivo.value;

  if (!nombre || !dia || !horario || !motivo) {
    mostrarAlerta('Por favor, completa todos los campos.', 'error');
    return;
  }

  // Validación de choque de horario
  if (existeChoqueHorario(dia, horario)) {
    mostrarAlerta(`⚠️ El horario de las ${horario} hs del día ${formatearFecha(dia)} ya está ocupado. Elige otro horario.`, 'error');
    return;
  }

  // Crear objeto turno
  const nuevoTurno = {
    id: Math.floor(1000 + Math.random() * 9000).toString(),
    nombre,
    dia,
    horario,
    motivo
  };

  turnos.push(nuevoTurno);
  guardarYRenderizar();
  form.reset();
  mostrarAlerta('✅ Turno agendado correctamente.', 'exito');
});

// Generar y abrir el comprobante
window.verComprobante = function(id) {
  const turno = turnos.find(t => t.id === id);
  if (!turno) return;

  document.getElementById('comp-codigo').textContent = `#${turno.id}`;
  document.getElementById('comp-nombre').textContent = turno.nombre;
  document.getElementById('comp-dia').textContent = formatearFecha(turno.dia);
  document.getElementById('comp-horario').textContent = turno.horario;
  document.getElementById('comp-motivo').textContent = turno.motivo;

  modal.classList.remove('oculto');
};

// Eliminar turno
window.eliminarTurno = function(id) {
  turnos = turnos.filter(t => t.id !== id);
  guardarYRenderizar();
  mostrarAlerta('Turno cancelado.', 'exito');
};

// Eventos del modal
btnCerrarModal.addEventListener('click', () => {
  modal.classList.add('oculto');
});

btnImprimir.addEventListener('click', () => {
  window.print();
});

// Inicializar vista al cargar la página
renderizarTurnos();
