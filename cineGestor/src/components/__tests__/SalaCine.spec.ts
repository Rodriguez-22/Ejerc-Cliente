// src/components/__tests__/SalaCine.spec.ts
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import SalaCine from '../SalaCine.vue';
import { nextTick } from 'vue';

describe('SalaCine.vue', () => {
  
  beforeEach(() => {
    // Trucamos el azar: Math.random siempre devuelve 0.1
    // Esto fuerza a que todas las butacas sean DISPONIBLES
    vi.spyOn(Math, 'random').mockReturnValue(0.1);
  });

  afterEach(() => {
    // Limpiamos los trucos después de cada test
    vi.restoreAllMocks();
  });

  it('se renderiza con las dimensiones correctas', async () => {
    const wrapper = mount(SalaCine, {
      props: { filas: 5, columnas: 5, precioPorButaca: 10 }
    });

    // IMPORTANTE: Esperamos un ciclo de reloj para asegurar que el onMounted se ejecutó
    await nextTick(); 

    // Debug: Si esto falla, imprimirá el HTML para que veas qué está pasando
    if (wrapper.findAll('.butaca').length === 0) {
      console.log('HTML Renderizado:', wrapper.html());
    }

    const butacas = wrapper.findAll('.butaca');
    expect(butacas.length).toBe(25); // 5x5
  });

  it('cambia a SELECCIONADO al hacer clic en una butaca disponible', async () => {
    const wrapper = mount(SalaCine, { props: { filas: 2, columnas: 2 } });
    await nextTick();

    const primeraButaca = wrapper.find('.butaca');
    
    // Verificamos estado inicial
    expect(primeraButaca.classes()).toContain('disponible');

    // Acción
    await primeraButaca.trigger('click');
    
    // Verificación
    expect(primeraButaca.classes()).toContain('seleccionado');
  });

  it('vuelve a DISPONIBLE al hacer clic en una butaca seleccionada', async () => {
    const wrapper = mount(SalaCine, { props: { filas: 2, columnas: 2 } });
    await nextTick();

    const butaca = wrapper.find('.butaca');

    // Seleccionar
    await butaca.trigger('click');
    expect(butaca.classes()).toContain('seleccionado');

    // Deseleccionar
    await butaca.trigger('click');
    expect(butaca.classes()).toContain('disponible');
  });

  it('calcula el total correctamente al seleccionar varias butacas', async () => {
    const wrapper = mount(SalaCine, {
      props: { filas: 2, columnas: 2, precioPorButaca: 8 }
    });
    await nextTick();

    const butacas = wrapper.findAll('.butaca');

    // Aseguramos que existen antes de hacer click (TS safe)
    if (butacas.length >= 2) {
      await butacas[0].trigger('click');
      await butacas[1].trigger('click');
    }

    const textoTotal = wrapper.find('.precio-total');
    expect(textoTotal.text()).toContain('16'); // 8 + 8
  });

  it('cambia las butacas seleccionadas a OCUPADAS al confirmar', async () => {
    const wrapper = mount(SalaCine, { props: { filas: 2, columnas: 2 } });
    await nextTick();

    const butaca = wrapper.find('.butaca');
    await butaca.trigger('click'); // Seleccionar

    const btnConfirmar = wrapper.find('.btn-confirmar');
    await btnConfirmar.trigger('click'); // Confirmar

    expect(butaca.classes()).toContain('ocupado');
  });

  it('no permite seleccionar butacas ocupadas', async () => {
    const wrapper = mount(SalaCine, { props: { filas: 2, columnas: 2 } });
    await nextTick();

    const butaca = wrapper.find('.butaca');

    // 1. Ocupar la butaca
    await butaca.trigger('click');
    await wrapper.find('.btn-confirmar').trigger('click');
    
    // 2. Intentar seleccionar de nuevo
    await butaca.trigger('click');

    // Debe seguir ocupada, no seleccionada
    expect(butaca.classes()).toContain('ocupado');
    expect(butaca.classes()).not.toContain('seleccionado');
  });
});