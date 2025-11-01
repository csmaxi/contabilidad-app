/**
 * Utilidades fiscales para Argentina
 * Validación de CUIT/CUIL, cálculos de IVA, y funciones relacionadas
 */

/**
 * Valida un CUIT/CUIL argentino
 * Formato: XX-XXXXXXXX-X
 */
export function validarCUIT(cuit: string): { valido: boolean; error?: string } {
  if (!cuit) {
    return { valido: false, error: 'El CUIT es requerido' };
  }

  // Eliminar guiones y espacios
  const cuitLimpio = cuit.replace(/[-\s]/g, '');

  // Debe tener 11 dígitos
  if (!/^\d{11}$/.test(cuitLimpio)) {
    return { valido: false, error: 'El CUIT debe tener 11 dígitos' };
  }

  // Verificar dígito verificador
  const digitos = cuitLimpio.split('').map(Number);
  const verificador = digitos.pop()!; // Último dígito
  
  const multiplicadores = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
  let suma = 0;

  for (let i = 0; i < multiplicadores.length; i++) {
    suma += digitos[i] * multiplicadores[i];
  }

  const resto = suma % 11;
  const digitoVerificador = resto < 2 ? resto : 11 - resto;

  if (digitoVerificador !== verificador) {
    return { valido: false, error: 'El CUIT no es válido (dígito verificador incorrecto)' };
  }

  // Validar tipo de entidad (primeros 2 dígitos)
  const tipo = parseInt(cuitLimpio.substring(0, 2));
  const tiposValidos = [20, 23, 24, 27, 30, 33, 34];
  
  if (!tiposValidos.includes(tipo)) {
    return { valido: false, error: 'Tipo de CUIT no válido' };
  }

  return { valido: true };
}

/**
 * Formatea un CUIT con guiones
 */
export function formatearCUIT(cuit: string): string {
  const cuitLimpio = cuit.replace(/[-\s]/g, '');
  if (cuitLimpio.length !== 11) return cuit;
  return `${cuitLimpio.substring(0, 2)}-${cuitLimpio.substring(2, 10)}-${cuitLimpio.substring(10)}`;
}

/**
 * Tipos de comprobantes fiscales argentinos
 */
export type TipoComprobante = 'A' | 'B' | 'C' | 'E' | 'M';

/**
 * Condiciones fiscales argentinas
 */
export type CondicionFiscal = 
  | 'responsable_inscripto'  // RI
  | 'monotributista'         // Monotributo
  | 'consumidor_final'        // CF
  | 'exento'                 // Exento
  | 'no_responsable';        // No Responsable

/**
 * Tipos de IVA en Argentina
 */
export const ALICUOTAS_IVA = {
  '21': 21,      // IVA General
  '10.5': 10.5,  // IVA Reducido
  '27': 27,      // IVA Aumentado
  '0': 0,        // Sin IVA
} as const;

/**
 * Determina el tipo de comprobante según la condición fiscal
 */
export function obtenerTipoComprobante(
  clienteCondicionFiscal: CondicionFiscal,
  empresaCondicionFiscal: CondicionFiscal = 'responsable_inscripto'
): TipoComprobante {
  // Si la empresa es Responsable Inscripto
  if (empresaCondicionFiscal === 'responsable_inscripto') {
    if (clienteCondicionFiscal === 'responsable_inscripto') {
      return 'A'; // Factura A (con IVA)
    } else if (clienteCondicionFiscal === 'monotributista' || clienteCondicionFiscal === 'consumidor_final') {
      return 'B'; // Factura B (sin IVA discriminado)
    } else if (clienteCondicionFiscal === 'exento') {
      return 'E'; // Factura E (Exento)
    }
  }
  
  // Si la empresa es Monotributista
  if (empresaCondicionFiscal === 'monotributista') {
    return 'C'; // Factura C (Monotributista)
  }

  // Por defecto
  return 'B';
}

/**
 * Calcula el IVA según el tipo de comprobante
 */
export function calcularIVA(
  subtotal: number,
  tipoComprobante: TipoComprobante,
  alicuotaIVA: number = 21
): { baseImponible: number; importeIVA: number; total: number } {
  if (tipoComprobante === 'C' || tipoComprobante === 'E') {
    // Factura C (Monotributista) o E (Exento) no tienen IVA
    return {
      baseImponible: subtotal,
      importeIVA: 0,
      total: subtotal
    };
  }

  if (tipoComprobante === 'B') {
    // Factura B: el IVA está incluido en el precio
    const baseImponible = subtotal / (1 + alicuotaIVA / 100);
    const importeIVA = subtotal - baseImponible;
    return {
      baseImponible,
      importeIVA,
      total: subtotal
    };
  }

  if (tipoComprobante === 'A') {
    // Factura A: el IVA se suma al subtotal
    const baseImponible = subtotal;
    const importeIVA = subtotal * (alicuotaIVA / 100);
    return {
      baseImponible,
      importeIVA,
      total: subtotal + importeIVA
    };
  }

  // Factura M (simplificada) - similar a B
  const baseImponible = subtotal / (1 + alicuotaIVA / 100);
  const importeIVA = subtotal - baseImponible;
  return {
    baseImponible,
    importeIVA,
    total: subtotal
  };
}

/**
 * Obtiene la descripción de la condición fiscal
 */
export function obtenerDescripcionCondicionFiscal(condicion: CondicionFiscal): string {
  const descripciones: Record<CondicionFiscal, string> = {
    responsable_inscripto: 'Responsable Inscripto (RI)',
    monotributista: 'Monotributista',
    consumidor_final: 'Consumidor Final (CF)',
    exento: 'Exento',
    no_responsable: 'No Responsable'
  };
  return descripciones[condicion] || condicion;
}

/**
 * Obtiene la descripción del tipo de comprobante
 */
export function obtenerDescripcionTipoComprobante(tipo: TipoComprobante): string {
  const descripciones: Record<TipoComprobante, string> = {
    A: 'Factura A (Responsable Inscripto)',
    B: 'Factura B (Sin IVA discriminado)',
    C: 'Factura C (Monotributista)',
    E: 'Factura E (Exento)',
    M: 'Factura M (Simplificada)'
  };
  return descripciones[tipo] || tipo;
}

/**
 * Genera número de comprobante fiscal según formato argentino
 * Formato: Punto de Venta (4 dígitos) + Comprobante (8 dígitos)
 */
export function generarNumeroComprobanteFiscal(
  puntoVenta: number,
  numeroComprobante: number
): string {
  return `${String(puntoVenta).padStart(4, '0')}-${String(numeroComprobante).padStart(8, '0')}`;
}

/**
 * Formatea número de comprobante fiscal
 */
export function formatearNumeroComprobante(numero: string): string {
  // Si ya tiene formato correcto, devolverlo
  if (/^\d{4}-\d{8}$/.test(numero)) {
    return numero;
  }
  
  // Intentar formatear
  const limpiado = numero.replace(/[-\s]/g, '');
  if (limpiado.length === 12) {
    return `${limpiado.substring(0, 4)}-${limpiado.substring(4)}`;
  }
  
  return numero;
}


