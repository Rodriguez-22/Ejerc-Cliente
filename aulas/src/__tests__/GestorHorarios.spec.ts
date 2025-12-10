// src/components/__tests__/GestorHorarios.spec.ts
import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import GestorHorarios from '@/components/GestorHorarios.vue';
import HorarioModal from '@/components/HorarioModal.vue';
import { nextTick } from 'vue';

describe('GestorHorarios.vue', () => {

  // Test 1: Estado Inicial
  it('Muestra el horario del Aula 101 por defecto con datos precargados', () => {
    const wrapper = mount(GestorHorarios);
    
    // Verificamos que el select tenga el valor inicial
    const select = wrapper.find('select');
    expect(select.element.value).toBe('Aula 101');

    // Verificamos que se muestre el dato precargado (DWECL en Lunes 08:00)
    // Buscamos en la tabla algún texto que diga 'DWECL'
    expect(wrapper.text()).toContain('DWECL');
  });

  // Test 2: Cambio de Aula
  it('Actualiza la tabla al cambiar de aula', async () => {
    const wrapper = mount(GestorHorarios);

    // 1. Confirmamos que estamos en Aula 101 (tiene DWECL)
    expect(wrapper.text()).toContain('DWECL');

    // 2. Cambiamos el select a 'Laboratorio 1'
    const select = wrapper.find('select');
    await select.setValue('Laboratorio 1');
    
    // 3. Verificamos que el dato de Aula 101 YA NO está
    expect(wrapper.text()).not.toContain('DWECL');
    // Y que aparece "Libre" en su lugar (o tabla vacía de ocupadas)
  });

  // Test 3: Añadir Reserva (Simulando el evento del Modal)
  it('Añade una reserva correctamente al guardar desde el modal', async () => {
    const wrapper = mount(GestorHorarios);
    
    // 1. Buscamos una celda libre (ej: Martes 09:00 -> fila 1, columna 1)
    // Nota: findAll('tr') devuelve cabecera + 5 filas. Fila 1 (Martes) es index 2 del array visual.
    // Para simplificar, forzamos el evento save directamente sin hacer clic, 
    // simulando que el modal le devolvió datos al padre.
    
    // Abrimos el modal haciendo clic en la primera celda libre (Lunes 09:00 -> Fila 0, celda 1)
    // Fila 0 de datos = primera fila de tbody
    const filas = wrapper.findAll('tbody tr');
    const celdaLibre = filas[0].findAll('td.celda-horario')[1]; // 09:00
    await celdaLibre.trigger('click');

    // 2. Localizamos el componente Modal
    const modalComponent = wrapper.findComponent(HorarioModal);
    expect(modalComponent.exists()).toBe(true);

    // 3. Emitimos el evento 'save' manualmente con los datos de la nueva reserva
    await modalComponent.vm.$emit('save', {
      dia: 0,
      hora: 1,
      asignatura: { nombre: 'Nueva Asignatura', profesor: 'Profe Test', grupo: '1A' }
    });

    // 4. Verificamos que la tabla ahora muestra el texto
    expect(wrapper.text()).toContain('Nueva Asignatura');
    expect(wrapper.text()).toContain('Profe Test');
  });

  // Test 4: Modificar Reserva
  it('Modifica una reserva existente', async () => {
    const wrapper = mount(GestorHorarios);
    
    // 1. Hacemos clic en la celda ocupada por defecto (Lunes 08:00 -> Fila 0, Celda 0)
    // El texto inicial es 'DWECL'
    const celdaOcupada = wrapper.findAll('tbody tr')[0].findAll('td.celda-horario')[0];
    await celdaOcupada.trigger('click');

    const modalComponent = wrapper.findComponent(HorarioModal);

    // 2. Emitimos 'save' sobre la misma posición con datos nuevos
    await modalComponent.vm.$emit('save', {
      dia: 0,
      hora: 0,
      asignatura: { nombre: 'Asignatura EDITADA', profesor: 'Juan', grupo: '2DAW' }
    });

    // 3. Verificamos cambio
    expect(wrapper.text()).not.toContain('DWECL'); // El viejo se ha ido
    expect(wrapper.text()).toContain('Asignatura EDITADA'); // El nuevo está
  });

  // Test 5: Eliminar Reserva
  it('Elimina una reserva y deja la celda libre', async () => {
    const wrapper = mount(GestorHorarios);

    // 1. Clic en celda ocupada (Lunes 08:00)
    const celdaOcupada = wrapper.findAll('tbody tr')[0].findAll('td.celda-horario')[0];
    await celdaOcupada.trigger('click');

    const modalComponent = wrapper.findComponent(HorarioModal);

    // 2. Emitimos evento 'delete'
    await modalComponent.vm.$emit('delete', { dia: 0, hora: 0 });

    // 3. Verificamos que vuelve a poner "Libre" (o que desaparece el texto de la asignatura)
    expect(wrapper.text()).not.toContain('DWECL');
    // Verificamos que esa celda específica ahora tiene la clase 'libre' o texto 'Libre'
    // Re-buscamos la celda porque el DOM ha cambiado
    const celdaActualizada = wrapper.findAll('tbody tr')[0].findAll('td.celda-horario')[0];
    expect(celdaActualizada.text()).toContain('Libre');
  });
});