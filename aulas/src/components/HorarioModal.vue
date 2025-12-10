<script setup lang="ts">
import { ref, watch } from 'vue';
import type { IAsignatura } from '@/types/schedule';

// Props: Recibimos los datos actuales (si es edición) o null (si es nuevo)
const props = defineProps<{
  datos: { dia: number; hora: number; asignatura: IAsignatura | null } | null
}>();

const emit = defineEmits(['close', 'save', 'delete']);

// Estado local del formulario
const form = ref<IAsignatura>({ nombre: '', profesor: '', grupo: '' });

// Cuando se abren los datos, rellenamos el formulario
watch(() => props.datos, (nuevoDato) => {
  if (nuevoDato && nuevoDato.asignatura) {
    // Es edición: Copiamos los datos
    form.value = { ...nuevoDato.asignatura };
  } else {
    // Es nuevo: Limpiamos
    form.value = { nombre: '', profesor: '', grupo: '' };
  }
}, { immediate: true });

const guardar = () => {
  if (!props.datos) return;
  // Emitimos el evento 'save' con la ubicación (dia, hora) y el objeto asignatura
  emit('save', {
    dia: props.datos.dia,
    hora: props.datos.hora,
    asignatura: { ...form.value }
  });
};

const eliminar = () => {
  if (!props.datos) return;
  if (confirm('¿Seguro que quieres borrar esta clase?')) {
    emit('delete', { dia: props.datos.dia, hora: props.datos.hora });
  }
};
</script>

<template>
  <div class="modal-backdrop" @click="$emit('close')">
    <div class="modal-content" @click.stop>
      <h2>{{ datos?.asignatura ? 'Editar Reserva' : 'Nueva Reserva' }}</h2>
      
      <div class="form-group">
        <label>Asignatura</label>
        <select v-model="form.nombre">
          <option disabled value="">Selecciona...</option>
          <option>Desarrollo Web (DWECL)</option>
          <option>Interfaces (DIW)</option>
          <option>Servidor (DWES)</option>
          <option>Despliegue (DAW)</option>
        </select>
      </div>

      <div class="form-group">
        <label>Profesor</label>
        <input v-model="form.profesor" type="text" placeholder="Ej: Dr. Pérez" />
      </div>

      <div class="form-group">
        <label>Grupo</label>
        <input v-model="form.grupo" type="text" placeholder="Ej: 2º DAW" />
      </div>

      <div class="acciones">
        <button v-if="datos?.asignatura" class="btn-delete" @click="eliminar">Eliminar</button>
        <div class="spacer"></div>
        <button class="btn-cancel" @click="$emit('close')">Cancelar</button>
        <button class="btn-save" @click="guardar">Guardar</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.modal-backdrop {
  position: fixed; top: 0; left: 0; width: 100%; height: 100%;
  background: rgba(0,0,0,0.6); display: flex; justify-content: center; align-items: center; z-index: 100;
}
.modal-content {
  background: white; padding: 25px; border-radius: 12px; width: 350px; color: #333;
  box-shadow: 0 10px 25px rgba(0,0,0,0.2);
}
.form-group { margin-bottom: 15px; }
label { display: block; margin-bottom: 5px; font-weight: bold; font-size: 0.9rem; }
input, select { width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px; box-sizing: border-box; }
.acciones { display: flex; gap: 10px; margin-top: 20px; }
.spacer { flex: 1; }
button { padding: 8px 12px; border: none; border-radius: 4px; cursor: pointer; font-weight: bold; }
.btn-save { background: #4caf50; color: white; }
.btn-cancel { background: #ccc; color: #333; }
.btn-delete { background: #f44336; color: white; }
</style>