import { CondicionFiscal, TipoComprobante } from '@/lib/fiscal';

export interface Cliente {
  id: string;
  nombre: string;
  email: string;
  telefono: string;
  direccion: string;
  cuit?: string;
  condicionFiscal?: CondicionFiscal;
  limiteCredito?: number;
  saldoActual?: number;
  descuentoHabitual?: number;
  activo: boolean;
  fechaCreacion: Date;
  fechaUltimaCompra?: Date;
}

export interface Transaccion {
  id: string;
  tipo: 'ingreso' | 'gasto';
  descripcion: string;
  monto: number;
  categoria: string;
  clienteId?: string;
  proveedorId?: string; // Para gastos de proveedores
  ventaId?: string; // Referencia a venta
  compraId?: string; // Referencia a compra
  fecha: Date;
  factura?: string;
  metodoPago?: 'efectivo' | 'tarjeta' | 'transferencia' | 'cheque' | 'cuenta_corriente';
}

export interface Factura {
  id: string;
  numero: string;
  puntoVenta?: number; // Punto de venta fiscal (4 dígitos)
  numeroComprobante?: number; // Número de comprobante fiscal (8 dígitos)
  tipoComprobante: TipoComprobante; // A, B, C, E, M
  clienteId: string;
  fecha: Date;
  fechaVencimiento: Date;
  fechaServicioDesde?: Date; // Para facturas de servicios
  fechaServicioHasta?: Date; // Para facturas de servicios
  items: ItemFactura[];
  subtotal: number;
  descuentos: number;
  baseImponible: number; // Base imponible para IVA
  importeIVA: number; // Importe de IVA
  alicuotaIVA: number; // Alicuota de IVA aplicada
  otrosImpuestos?: number; // Otros impuestos (IIBB, etc.)
  total: number;
  estado: 'pendiente' | 'pagada' | 'vencida' | 'anulada';
  condicionVenta: 'contado' | 'cuenta_corriente' | 'cheque' | 'tarjeta';
  metodoPago?: 'efectivo' | 'tarjeta' | 'transferencia' | 'cheque' | 'cuenta_corriente';
  observaciones?: string;
  // Campos para libro IVA
  fechaPago?: Date;
  numeroComprobantePago?: string;
}

export interface ItemFactura {
  id: string;
  productoId?: string; // Referencia a producto del inventario
  descripcion: string;
  cantidad: number;
  precio: number;
  descuento: number;
  total: number;
}

export interface ResumenFinanciero {
  ingresos: number;
  gastos: number;
  beneficio: number;
  facturasPendientes: number;
  clientesActivos: number;
  // Campos adicionales del negocio
  ventasHoy: number;
  comprasMes: number;
  valorInventario: number;
  productosStockBajo: number;
}

export interface FiltroTransacciones {
  fechaInicio?: Date;
  fechaFin?: Date;
  tipo?: 'ingreso' | 'gasto' | 'todos';
  categoria?: string;
  clienteId?: string;
  proveedorId?: string;
  metodoPago?: string;
}

// ==================== FILTROS ADICIONALES ====================

export interface FiltroProductos {
  categoria?: string;
  proveedor?: string;
  stockBajo?: boolean;
  activos?: boolean;
  busqueda?: string;
}

export interface FiltroVentas {
  fechaInicio?: Date;
  fechaFin?: Date;
  cliente?: string;
  vendedor?: string;
  metodoPago?: string;
  estado?: string;
}

export interface FiltroCompras {
  fechaInicio?: Date;
  fechaFin?: Date;
  proveedor?: string;
  estado?: string;
}

// ==================== SISTEMA DE INVENTARIO ====================

export interface Categoria {
  id: string;
  nombre: string;
  descripcion?: string;
  icono?: string;
  activa: boolean;
  fechaCreacion: Date;
}

export interface Proveedor {
  id: string;
  nombre: string;
  contacto: string;
  telefono: string;
  email?: string;
  direccion?: string;
  cuit?: string;
  condicionFiscal?: CondicionFiscal;
  tiempoEntrega?: number; // días
  activo: boolean;
  fechaCreacion: Date;
}

export interface Producto {
  id: string;
  codigo: string; // Código interno
  codigoBarras?: string;
  nombre: string;
  descripcion?: string;
  categoriaId: string;
  proveedorId?: string;
  
  // Precios y costos
  precioCompra: number;
  precioVenta: number;
  margenGanancia: number; // Calculado automáticamente
  
  // Stock
  stock: number;
  stockMinimo: number;
  stockMaximo?: number;
  
  // Unidades
  unidadMedida: 'unidad' | 'metro' | 'kilo' | 'litro' | 'caja' | 'paquete';
  
  // Ubicación en tienda
  ubicacion?: string;
  pasillo?: string;
  estante?: string;
  
  // Estado
  activo: boolean;
  fechaCreacion: Date;
  fechaUltimaActualizacion: Date;
}

export interface MovimientoStock {
  id: string;
  productoId: string;
  tipo: 'entrada' | 'salida' | 'ajuste' | 'merma';
  cantidad: number;
  cantidadAnterior: number;
  cantidadNueva: number;
  motivo: string;
  referencia?: string; // ID de compra, venta, etc.
  usuario?: string;
  fecha: Date;
}

// ==================== SISTEMA DE COMPRAS ====================

export interface OrdenCompra {
  id: string;
  numero: string;
  proveedorId: string;
  fecha: Date;
  fechaEntregaEsperada?: Date;
  fechaEntregaReal?: Date;
  estado: 'pendiente' | 'enviada' | 'recibida' | 'cancelada';
  items: ItemOrdenCompra[];
  subtotal: number;
  descuentos: number;
  baseImponible: number; // Base imponible para IVA
  importeIVA: number; // Importe de IVA
  alicuotaIVA: number; // Alicuota de IVA aplicada
  otrosImpuestos?: number; // Otros impuestos (IIBB, etc.)
  total: number;
  observaciones?: string;
  fechaCreacion: Date;
  // Factura del proveedor relacionada
  facturaProveedor?: string; // Número de factura del proveedor
  tipoComprobante?: TipoComprobante; // Tipo de comprobante recibido
  puntoVenta?: number;
  numeroComprobante?: number;
}

export interface ItemOrdenCompra {
  id: string;
  productoId: string;
  cantidad: number;
  precioUnitario: number;
  descuento: number;
  total: number;
}

export interface RecepcionMercancia {
  id: string;
  ordenCompraId: string;
  fecha: Date;
  items: ItemRecepcion[];
  observaciones?: string;
  usuario?: string;
}

export interface ItemRecepcion {
  id: string;
  productoId: string;
  cantidadEsperada: number;
  cantidadRecibida: number;
  estado: 'completo' | 'parcial' | 'dañado' | 'faltante';
  observaciones?: string;
}

// ==================== SISTEMA DE VENTAS MEJORADO ====================

export interface Venta {
  id: string;
  numero: string;
  puntoVenta?: number; // Punto de venta fiscal
  numeroComprobante?: number; // Número de comprobante fiscal
  tipoComprobante: TipoComprobante; // A, B, C, E, M
  clienteId?: string; // Opcional para ventas al contado
  fecha: Date;
  items: ItemVenta[];
  subtotal: number;
  descuentos: number;
  baseImponible: number; // Base imponible para IVA
  importeIVA: number; // Importe de IVA
  alicuotaIVA: number; // Alicuota de IVA aplicada
  otrosImpuestos?: number; // Otros impuestos (IIBB, etc.)
  total: number;
  metodoPago: 'efectivo' | 'tarjeta' | 'transferencia' | 'cheque' | 'cuenta_corriente';
  estado: 'completada' | 'pendiente' | 'cancelada' | 'devuelta' | 'anulada';
  vendedor?: string;
  observaciones?: string;
  fechaCreacion: Date;
}

export interface ItemVenta {
  id: string;
  productoId: string;
  cantidad: number;
  precioUnitario: number;
  descuento: number;
  total: number;
}

export interface DevolucionVenta {
  id: string;
  ventaId: string;
  fecha: Date;
  items: ItemDevolucion[];
  motivo: string;
  total: number;
  metodoDevolucion: 'efectivo' | 'credito' | 'cambio';
}

export interface ItemDevolucion {
  id: string;
  productoId: string;
  cantidad: number;
  precioUnitario: number;
  total: number;
  motivo: string;
}

// ==================== REPORTES Y ANÁLISIS ====================

export interface ResumenInventario {
  totalProductos: number;
  totalCategorias: number;
  valorInventario: number;
  productosStockBajo: number;
  productosAgotados: number;
  rotacionPromedio: number;
}

export interface ResumenVentas {
  ventasHoy: number;
  ventasSemana: number;
  ventasMes: number;
  ticketPromedio: number;
  productosVendidos: number;
  clientesAtendidos: number;
}

export interface ProductoMasVendido {
  productoId: string;
  nombre: string;
  cantidadVendida: number;
  ingresos: number;
}

export interface AlertaStock {
  id: string;
  productoId: string;
  tipo: 'stock_bajo' | 'agotado' | 'sobrestock';
  mensaje: string;
  prioridad: 'baja' | 'media' | 'alta' | 'critica';
  fecha: Date;
  leida: boolean;
}

// ==================== CONFIGURACIÓN ====================

export interface ConfiguracionTienda {
  nombre: string;
  direccion: string;
  telefono: string;
  email: string;
  cuit?: string;
  logo?: string;
  moneda: string;
  timezone: string;
  formatoFecha: string;
  iva: number;
  
  // Configuración de alertas
  alertasStockBajo: boolean;
  diasParaAlertaVencimiento: number;
  
  // Configuración de numeración
  formatoNumeroVenta: string;
  formatoNumeroCompra: string;
  
  // Punto de venta
  impresionAutomatica: boolean;
  abrirCajon: boolean;
}

// ==================== CATEGORÍAS PREDEFINIDAS ====================

export const CATEGORIAS_GENERICAS = [
  { nombre: 'Categoría General', icono: '📦' },
  { nombre: 'Productos Principales', icono: '⭐' },
  { nombre: 'Productos Secundarios', icono: '📋' },
  { nombre: 'Servicios', icono: '🛠️' },
  { nombre: 'Accesorios', icono: '🔧' },
  { nombre: 'Repuestos', icono: '⚙️' },
  { nombre: 'Materiales', icono: '🧱' },
  { nombre: 'Insumos', icono: '📦' },
  { nombre: 'Herramientas', icono: '🔨' },
  { nombre: 'Equipos', icono: '💻' },
  { nombre: 'Mercadería', icono: '🛒' },
  { nombre: 'Diversos', icono: '📦' }
] as const;

export const CATEGORIAS_INGRESOS = [
  'Ventas Mostrador',
  'Ventas Online',
  'Servicios',
  'Instalaciones',
  'Otros ingresos'
] as const;

export const CATEGORIAS_GASTOS = [
  'Compra Mercadería',
  'Alquiler',
  'Servicios',
  'Marketing',
  'Transporte',
  'Impuestos',
  'Otros gastos'
] as const;

export type CategoriaIngreso = typeof CATEGORIAS_INGRESOS[number];
export type CategoriaGasto = typeof CATEGORIAS_GASTOS[number];

// ==================== SISTEMA CONTABLE PROFESIONAL ====================

/**
 * Registro del Libro IVA Ventas
 */
export interface RegistroIVAVentas {
  id: string;
  fecha: Date;
  puntoVenta: number;
  numeroComprobante: number;
  tipoComprobante: TipoComprobante;
  numeroComprobanteFormateado: string; // Formato: 0001-00000001
  clienteId: string;
  clienteNombre: string;
  clienteCUIT?: string;
  condicionFiscal: CondicionFiscal;
  baseImponible: number;
  importeIVA: number;
  alicuotaIVA: number;
  total: number;
  estado: 'pendiente' | 'pagada' | 'anulada';
  fechaVencimiento?: Date;
  fechaPago?: Date;
  facturaId: string; // Referencia a la factura
}

/**
 * Registro del Libro IVA Compras
 */
export interface RegistroIVACompras {
  id: string;
  fecha: Date;
  puntoVenta?: number;
  numeroComprobante?: number;
  tipoComprobante: TipoComprobante;
  numeroComprobanteFormateado?: string;
  proveedorId: string;
  proveedorNombre: string;
  proveedorCUIT?: string;
  condicionFiscal: CondicionFiscal;
  baseImponible: number;
  importeIVA: number;
  alicuotaIVA: number;
  importeNetoGravado: number; // Para crédito fiscal
  importeNetoNoGravado: number;
  importeExento: number;
  importeNetoIva: number; // Crédito fiscal computable
  total: number;
  estado: 'pendiente' | 'pagada' | 'anulada';
  fechaVencimiento?: Date;
  fechaPago?: Date;
  compraId: string; // Referencia a la compra
}

/**
 * Plan de Cuentas - Estructura jerárquica
 */
export interface CuentaContable {
  codigo: string; // Código único (ej: "1.1.01.001")
  nombre: string;
  tipo: 'activo' | 'pasivo' | 'patrimonio' | 'ingreso' | 'gasto';
  naturaleza: 'deudora' | 'acreedora';
  nivel: number; // Nivel jerárquico (1, 2, 3, etc.)
  padre?: string; // Código de la cuenta padre
  permiteMovimientos: boolean; // Si permite asientos directamente
  activa: boolean;
  fechaCreacion: Date;
}

/**
 * Asiento Contable (Partida Doble)
 */
export interface AsientoContable {
  id: string;
  numero: number; // Número de asiento
  fecha: Date;
  tipo: 'manual' | 'automatico' | 'ajuste';
  concepto: string;
  debe: number; // Suma del debe
  haber: number; // Suma del haber
  movimientos: MovimientoContable[];
  comprobanteId?: string; // Referencia a factura/compra/venta
  comprobanteTipo?: 'factura' | 'compra' | 'venta' | 'transaccion';
  usuario?: string;
  fechaCreacion: Date;
}

/**
 * Movimiento Contable (Parte de un asiento)
 */
export interface MovimientoContable {
  id: string;
  cuentaCodigo: string;
  cuentaNombre: string;
  debe: number;
  haber: number;
  concepto: string;
}

/**
 * Balance de Comprobación
 */
export interface BalanceComprobacion {
  fechaDesde: Date;
  fechaHasta: Date;
  cuentas: CuentaBalance[];
  totalDebe: number;
  totalHaber: number;
  diferencia: number;
}

export interface CuentaBalance {
  codigo: string;
  nombre: string;
  saldoAnterior: number;
  debe: number;
  haber: number;
  saldoActual: number;
}

/**
 * Estado de Resultados
 */
export interface EstadoResultados {
  fechaDesde: Date;
  fechaHasta: Date;
  ingresos: {
    ventas: number;
    servicios: number;
    otrosIngresos: number;
    total: number;
  };
  costos: {
    costoVentas: number;
    total: number;
  };
  gastos: {
    administrativos: number;
    comerciales: number;
    financieros: number;
    impuestos: number;
    total: number;
  };
  utilidadBruta: number;
  utilidadOperativa: number;
  utilidadNeta: number;
}

/**
 * Balance General
 */
export interface BalanceGeneral {
  fecha: Date;
  activo: {
    circulante: {
      caja: number;
      banco: number;
      clientes: number;
      inventario: number;
      otros: number;
      total: number;
    };
    noCirculante: {
      propiedad: number;
      equipos: number;
      otros: number;
      total: number;
    };
    total: number;
  };
  pasivo: {
    circulante: {
      proveedores: number;
      impuestos: number;
      otros: number;
      total: number;
    };
    noCirculante: {
      prestamos: number;
      otros: number;
      total: number;
    };
    total: number;
  };
  patrimonio: {
    capital: number;
    reservas: number;
    utilidades: number;
    total: number;
  };
  totalPasivoPatrimonio: number;
}
