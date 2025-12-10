<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { type IButaca, EstadoButaca } from '@/types/cinema';

const props = defineProps({
  filas: { type: Number, required: true },
  columnas: { type: Number, required: true },
  precioPorButaca: { type: Number, default: 8 }
});

const sala = ref<IButaca[][]>([]);
// NUEVO: Variable para controlar la notificación
const mensajeConfirmacion = ref('');

const inicializarSala = () => {
  const nuevaSala: IButaca[][] = [];
  for (let f = 0; f < props.filas; f++) {
    const filaButacas: IButaca[] = [];
    for (let c = 0; c < props.columnas; c++) {
      const id = `F${f + 1}-C${c + 1}`;
      let estadoInicial = EstadoButaca.DISPONIBLE;
      const random = Math.random();
      if (random > 0.85) estadoInicial = EstadoButaca.OCUPADO;
      else if (random > 0.95) estadoInicial = EstadoButaca.DAÑADO;

      filaButacas.push({ id, fila: f + 1, columna: c + 1, estado: estadoInicial });
    }
    nuevaSala.push(filaButacas);
  }
  sala.value = nuevaSala;
};

onMounted(() => {
  inicializarSala();
});

const toggleButaca = (butaca: IButaca) => {
  if (butaca.estado === EstadoButaca.OCUPADO || butaca.estado === EstadoButaca.DAÑADO) return;
  butaca.estado = (butaca.estado === EstadoButaca.DISPONIBLE) 
    ? EstadoButaca.SELECCIONADO 
    : EstadoButaca.DISPONIBLE;
};

const butacasSeleccionadas = computed(() => {
  return sala.value.flat().filter(b => b.estado === EstadoButaca.SELECCIONADO);
});

const totalAPagar = computed(() => {
  return butacasSeleccionadas.value.length * props.precioPorButaca;
});

// MODIFICADO: Lógica de confirmación con mensaje temporal
const confirmarReserva = () => {
  if (butacasSeleccionadas.value.length === 0) return;
  
  const total = totalAPagar.value;
  const numButacas = butacasSeleccionadas.value.length;

  // Cambiar estado a ocupado
  sala.value.flat().forEach(b => {
    if (b.estado === EstadoButaca.SELECCIONADO) {
      b.estado = EstadoButaca.OCUPADO;
    }
  });
  
  // Mostrar notificación
  mensajeConfirmacion.value = `¡Éxito! Has reservado ${numButacas} butacas por ${total}€`;
  
  // Ocultar notificación a los 3 segundos
  setTimeout(() => {
    mensajeConfirmacion.value = '';
  }, 3000);
};
</script>

<template>
  <div class="cine-container">
    
    <transition name="fade">
      <div v-if="mensajeConfirmacion" class="notificacion-float">
        ✅ {{ mensajeConfirmacion }}
      </div>
    </transition>

    <div class="pantalla-container">
      <div class="pantalla">PANTALLA</div>
    </div>

    <div class="sala-grid">
      <div v-for="(fila, i) in sala" :key="i" class="fila">
        <span class="fila-label">F{{ i + 1 }}</span>
        <div 
          v-for="butaca in fila" 
          :key="butaca.id"
          class="butaca"
          :class="butaca.estado"
          @click="toggleButaca(butaca)"
          :title="butaca.id"
        >
          <span class="icono-butaca">💺</span>
        </div>
      </div>
    </div>

    <div class="leyenda">
      <div class="item"><span class="muestra disponible"></span> Disponible</div>
      <div class="item"><span class="muestra seleccionado"></span> Seleccionada</div>
      <div class="item"><span class="muestra ocupado"></span> Ocupada</div>
      <div class="item"><span class="muestra dañado"></span> No Disp.</div>
    </div>

    <div class="resumen-panel">
      <h3>Tu Selección</h3>
      <div v-if="butacasSeleccionadas.length > 0">
        <p>Butacas: 
          <span v-for="(b, index) in butacasSeleccionadas" :key="b.id">
            {{ b.id }}<span v-if="index < butacasSeleccionadas.length - 1">, </span>
          </span>
        </p>
        <p class="precio-total">Total: {{ totalAPagar }}€</p>
        <button class="btn-confirmar" @click="confirmarReserva">Confirmar Reserva</button>
      </div>
      <p v-else>Selecciona butacas para comenzar.</p>
    </div>
  </div>
</template>

<style scoped>
/* Estilos anteriores se mantienen... */
.cine-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  font-family: 'Segoe UI', sans-serif;
  color: #fff;
  background-color: #1a1a2e;
  min-height: 100vh;
  padding: 20px;
  position: relative; /* Necesario para posicionar la notificación */
}

/* ... (resto de estilos de pantalla, sala-grid, etc. igual que antes) ... */

/* NUEVO: Estilos de la notificación */
.notificacion-float {
  position: fixed;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  background-color: #0f0e3b; /* Verde éxito */
  color: white;
  padding: 15px 30px;
  border-radius: 50px;
  box-shadow: 0 5px 15px rgba(0,0,0,0.3);
  font-weight: bold;
  z-index: 1000;
  display: flex;
  align-items: center;
  gap: 10px;
}

/* Animación de entrada/salida suave */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.5s, transform 0.5s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translate(-50%, -20px); /* Sube un poco al desaparecer */
}

/* Copia aquí el resto de tus estilos (pantalla, butaca, leyenda, resumen-panel...) */
.pantalla-container { margin-bottom: 40px; width: 80%; perspective: 500px; }
.pantalla { background: linear-gradient(to bottom, #fff, rgba(255,255,255,0)); height: 40px; width: 100%; transform: rotateX(-10deg); box-shadow: 0 20px 30px rgba(255,255,255,0.2); border-radius: 10px; text-align: center; color: #333; font-weight: bold; letter-spacing: 5px; line-height: 40px; }
.sala-grid { display: flex; flex-direction: column; gap: 10px; margin-bottom: 30px; }
.fila { display: flex; justify-content: center; gap: 8px; align-items: center; }
.fila-label { width: 30px; text-align: right; margin-right: 10px; color: #888; }
.butaca { width: 35px; height: 35px; border-radius: 6px 6px 10px 10px; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: all 0.2s; font-size: 1.2rem; }
.butaca.disponible { background-color: #444456; color: #aaa; }
.butaca.disponible:hover { background-color: #666; transform: scale(1.1); }
.butaca.seleccionado { background-color: #e91e63; color: white; box-shadow: 0 0 10px #e91e63; }
.butaca.ocupado { background-color: #ffffff; color: #333; cursor: not-allowed; opacity: 0.5; }
.butaca.dañado { background-color: #333; color: transparent; cursor: not-allowed; border: 1px solid #555; }
.leyenda { display: flex; gap: 20px; margin-bottom: 30px; background: rgba(0,0,0,0.3); padding: 10px 20px; border-radius: 20px; }
.item { display: flex; align-items: center; gap: 8px; font-size: 0.9rem; }
.muestra { width: 15px; height: 15px; border-radius: 3px; display: inline-block; }
.muestra.disponible { background-color: #444456; }
.muestra.seleccionado { background-color: #e91e63; }
.muestra.ocupado { background-color: #fff; }
.muestra.dañado { background-color: #333; border: 1px solid #555; }
.resumen-panel { background-color: #16213e; padding: 20px; border-radius: 10px; width: 100%; max-width: 400px; text-align: center; box-shadow: 0 5px 15px rgba(0,0,0,0.3); }
.precio-total { font-size: 1.5rem; font-weight: bold; color: #4cc9f0; margin: 15px 0; }
.btn-confirmar { background-color: #4cc9f0; border: none; padding: 10px 20px; font-size: 1rem; border-radius: 5px; cursor: pointer; font-weight: bold; color: #1a1a2e; transition: background 0.2s; }
.btn-confirmar:hover { background-color: #3db5d8; }
</style>