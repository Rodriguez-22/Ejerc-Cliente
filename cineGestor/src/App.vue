<script setup lang="ts">
import SalaCine from './components/SalaCine.vue';
</script>

<template>
  <SalaCine :filas="8" :columnas="10" :precioPorButaca="9" />
</template>

<style>
/* Reset básico */
body, html {
  margin: 0;
  padding: 0;
  background-color: #1a1a2e; /* Coincide con el fondo del cine */
}
</style>