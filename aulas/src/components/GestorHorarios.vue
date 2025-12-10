<script setup lang="ts">
import { ref, computed } from 'vue';
import type { HorariosData, HorarioAula, IAsignatura } from '@/types/schedule';
import HorarioModal from './HorarioModal.vue';

// --- DATOS INICIALES ---
// Helper para crear matriz vacía
const generarHorarioVacio = (): HorarioAula => Array(5).fill(null).map(() => Array(6).fill(null));

// Creamos datos iniciales
const horarios = ref<HorariosData>({
  'Aula 101': generarHorarioVacio(),
  'Laboratorio 1': generarHorarioVacio()
});

// Precarga de datos (usando verificaciones para que TS no se queje)
const aula101 = horarios.value['Aula 101'];
if (aula101 && aula101[0]) {
    aula101[0][0] = { nombre: 'DWECL', profesor: 'Juan', grupo: '2DAW' };
}

// --- ESTADO ---
const aulas = computed(() => Object.keys(horarios.value));
// Iniciamos con la primera aula disponible o cadena vacía si no hay
const aulaSeleccionada = ref<string>(aulas.value.length > 0 ? aulas.value[0] : '');

// Computed seguro: Si no encuentra el aula, devuelve undefined
const horarioVisible = computed<HorarioAula | undefined>(() => {
    return horarios.value[aulaSeleccionada.value];
});

// Etiquetas
const dias = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];
const horas = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00'];

// --- MODAL ---
const modalVisible = ref(false);
const datosModal = ref<{ dia: number; hora: number; asignatura: IAsignatura | null } | null>(null);

const abrirModal = (diaIndex: number, horaIndex: number) => {
  // Verificación de seguridad: si no hay horario visible, no hacemos nada
  if (!horarioVisible.value) return;

  const fila = horarioVisible.value[diaIndex];
  // Verificamos que la fila existe
  if (!fila) return;

  const asignaturaActual = fila[horaIndex];
  datosModal.value = { dia: diaIndex, hora: horaIndex, asignatura: asignaturaActual };
  modalVisible.value = true;
};

// --- CRUD ---
const guardarReserva = (payload: { dia: number; hora: number; asignatura: IAsignatura }) => {
  const horarioAula = horarios.value[aulaSeleccionada.value];
  
  // Verificaciones de seguridad antes de asignar
  if (horarioAula && horarioAula[payload.dia]) {
      horarioAula[payload.dia][payload.hora] = payload.asignatura;
  }
  
  modalVisible.value = false;
};

const eliminarReserva = (payload: { dia: number; hora: number }) => {
  const horarioAula = horarios.value[aulaSeleccionada.value];
  
  // Verificaciones de seguridad antes de borrar
  if (horarioAula && horarioAula[payload.dia]) {
      horarioAula[payload.dia][payload.hora] = null;
  }
  
  modalVisible.value = false;
};
</script>

<template>
  <div class="gestor-container">
    <header class="header">
      <h1>Gestor de Aulas</h1>
      <div class="selector">
        <label>Aula:</label>
        <select v-model="aulaSeleccionada">
          <option v-for="aula in aulas" :key="aula" :value="aula">{{ aula }}</option>
        </select>
      </div>
    </header>

    <div class="tabla-scroll">
      <table v-if="horarioVisible">
        <thead>
          <tr>
            <th></th>
            <th v-for="hora in horas" :key="hora">{{ hora }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(fila, diaIndex) in horarioVisible" :key="diaIndex">
            <td class="dia-label">{{ dias[diaIndex] }}</td>
            
            <td 
              v-for="(bloque, horaIndex) in fila" 
              :key="horaIndex"
              class="celda-horario"
              :class="{ 'ocupada': bloque, 'libre': !bloque }"
              @click="abrirModal(diaIndex, horaIndex)"
            >
              <div v-if="bloque" class="info-bloque">
                <strong>{{ bloque.nombre }}</strong>
                <span>{{ bloque.profesor }}</span>
                <small>{{ bloque.grupo }}</small>
              </div>
              <div v-else class="texto-libre">Libre</div>
            </td>
          </tr>
        </tbody>
      </table>
      
      <div v-else class="no-data">
        <p>No hay datos para el aula seleccionada.</p>
      </div>
    </div>

    <HorarioModal
      v-if="modalVisible"
      :datos="datosModal"
      @close="modalVisible = false"
      @save="guardarReserva"
      @delete="eliminarReserva"
    />
  </div>
</template>

<style scoped>
.gestor-container { font-family: 'Segoe UI', sans-serif; padding: 20px; background: #f0f2f5; min-height: 100vh; }
.header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; background: white; padding: 15px 25px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.05); }
.selector select { padding: 8px 15px; font-size: 1rem; border-radius: 5px; border: 1px solid #ccc; }

.tabla-scroll { overflow-x: auto; background: white; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.05); padding: 10px; }
table { width: 100%; border-collapse: collapse; min-width: 800px; }
th { background: #f8f9fa; padding: 15px; color: #666; font-weight: 600; text-align: center; border-bottom: 2px solid #eee; }

.dia-label { font-weight: bold; color: #444; background: #f8f9fa; border-right: 2px solid #eee; padding: 10px; text-align: center; width: 100px; }

.celda-horario { border: 1px solid #eee; height: 100px; vertical-align: top; cursor: pointer; transition: background 0.2s; padding: 8px; }
.celda-horario:hover { filter: brightness(0.95); }

.celda-horario.libre { background-color: #ffffff; color: #ccc; text-align: center; vertical-align: middle; }
.celda-horario.ocupada { background-color: #e3f2fd; border-left: 4px solid #2196f3; color: #1565c0; }

.info-bloque { display: flex; flex-direction: column; gap: 2px; }
.texto-libre { font-size: 0.9rem; font-style: italic; opacity: 0.6; }
.no-data { padding: 20px; text-align: center; color: #666; }
</style>