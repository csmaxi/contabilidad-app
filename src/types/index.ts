export interface Cliente {
  id: string;
  nombre: string;
  email: string;
  telefono: string;
  direccion: string;
  cuit?: string;
  condicionFiscal?: 'responsable_inscripto' | 'monotributista' | 'consumidor_final' | 'exento';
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
  clienteId: string;
  fecha: Date;
  fechaVencimiento: Date;
  items: ItemFactura[];
  subtotal: number;
  impuestos: number;
  total: number;
  estado: 'pendiente' | 'pagada' | 'vencida';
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
  // Nuevos campos para ferretería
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
  condicionFiscal?: string;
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
  impuestos: number;
  descuentos: number;
  total: number;
  observaciones?: string;
  fechaCreacion: Date;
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
  clienteId?: string; // Opcional para ventas al contado
  fecha: Date;
  items: ItemVenta[];
  subtotal: number;
  descuentos: number;
  impuestos: number;
  total: number;
  metodoPago: 'efectivo' | 'tarjeta' | 'transferencia' | 'cheque' | 'cuenta_corriente';
  estado: 'completada' | 'pendiente' | 'cancelada' | 'devuelta';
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

export const CATEGORIAS_FERRETERIA = [
  { nombre: 'Herramientas Manuales', icono: '🔧' },
  { nombre: 'Herramientas Eléctricas', icono: '⚡' },
  { nombre: 'Tornillos y Fijaciones', icono: '🔩' },
  { nombre: 'Pinturas y Barnices', icono: '🎨' },
  { nombre: 'Plomería', icono: '🚿' },
  { nombre: 'Electricidad', icono: '💡' },
  { nombre: 'Construcción', icono: '🧱' },
  { nombre: 'Jardinería', icono: '🌱' },
  { nombre: 'Seguridad', icono: '🔒' },
  { nombre: 'Limpieza', icono: '🧽' },
  { nombre: 'Adhesivos y Selladores', icono: '🧴' },
  { nombre: 'Materiales Diversos', icono: '📦' }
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
