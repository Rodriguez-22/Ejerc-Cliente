// src/types/cinema.ts

// Enum para los estados fijos (evita errores de escritura)
export enum EstadoButaca {
  DISPONIBLE = 'disponible',
  SELECCIONADO = 'seleccionado',
  OCUPADO = 'ocupado',
  DAÑADO = 'dañado' // o 'no-disponible' según prefieras
}

// Interfaz que define la estructura de una butaca
export interface IButaca {
  id: string;      // Identificador único, ej: "F1-C3"
  fila: number;    // Número de fila visual
  columna: number; // Número de columna visual
  estado: EstadoButaca;
}