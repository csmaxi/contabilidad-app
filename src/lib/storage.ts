import { 
  Cliente, Transaccion, Factura, Producto, Categoria, 
  Proveedor, Venta, OrdenCompra, MovimientoStock, AlertaStock 
} from '@/types';

// Funciones para almacenamiento local
export const storage = {
  // Clientes
  getClientes: (): Cliente[] => {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem('contabilidad_clientes');
    return data ? JSON.parse(data) : [];
  },

  saveClientes: (clientes: Cliente[]): void => {
    if (typeof window === 'undefined') return;
    localStorage.setItem('contabilidad_clientes', JSON.stringify(clientes));
  },

  // Transacciones
  getTransacciones: (): Transaccion[] => {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem('contabilidad_transacciones');
    if (data) {
      const transacciones = JSON.parse(data);
      // Convertir fechas de string a Date
      return transacciones.map((t: Transaccion & { fecha: string }) => ({
        ...t,
        fecha: new Date(t.fecha)
      }));
    }
    return [];
  },

  saveTransacciones: (transacciones: Transaccion[]): void => {
    if (typeof window === 'undefined') return;
    localStorage.setItem('contabilidad_transacciones', JSON.stringify(transacciones));
  },

  // Facturas
  getFacturas: (): Factura[] => {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem('contabilidad_facturas');
    if (data) {
      const facturas = JSON.parse(data);
      // Convertir fechas de string a Date
      return facturas.map((f: Factura & { fecha: string; fechaVencimiento: string }) => ({
        ...f,
        fecha: new Date(f.fecha),
        fechaVencimiento: new Date(f.fechaVencimiento)
      }));
    }
    return [];
  },

  saveFacturas: (facturas: Factura[]): void => {
    if (typeof window === 'undefined') return;
    localStorage.setItem('contabilidad_facturas', JSON.stringify(facturas));
  },

  // ==================== PRODUCTOS ====================
  getProductos: (): Producto[] => {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem('negocio_productos');
    if (data) {
      const productos = JSON.parse(data);
      return productos.map((p: Producto & { fechaCreacion: string; fechaUltimaActualizacion: string }) => ({
        ...p,
        fechaCreacion: new Date(p.fechaCreacion),
        fechaUltimaActualizacion: new Date(p.fechaUltimaActualizacion)
      }));
    }
    return [];
  },

  saveProductos: (productos: Producto[]): void => {
    if (typeof window === 'undefined') return;
    localStorage.setItem('negocio_productos', JSON.stringify(productos));
  },

  // ==================== CATEGORÍAS ====================
  getCategorias: (): Categoria[] => {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem('negocio_categorias');
    if (data) {
      const categorias = JSON.parse(data);
      return categorias.map((c: Categoria & { fechaCreacion: string }) => ({
        ...c,
        fechaCreacion: new Date(c.fechaCreacion)
      }));
    }
    return [];
  },

  saveCategorias: (categorias: Categoria[]): void => {
    if (typeof window === 'undefined') return;
    localStorage.setItem('negocio_categorias', JSON.stringify(categorias));
  },

  // ==================== PROVEEDORES ====================
  getProveedores: (): Proveedor[] => {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem('negocio_proveedores');
    if (data) {
      const proveedores = JSON.parse(data);
      return proveedores.map((p: Proveedor & { fechaCreacion: string }) => ({
        ...p,
        fechaCreacion: new Date(p.fechaCreacion)
      }));
    }
    return [];
  },

  saveProveedores: (proveedores: Proveedor[]): void => {
    if (typeof window === 'undefined') return;
    localStorage.setItem('negocio_proveedores', JSON.stringify(proveedores));
  },

  // ==================== VENTAS ====================
  getVentas: (): Venta[] => {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem('negocio_ventas');
    if (data) {
      const ventas = JSON.parse(data);
      return ventas.map((v: Venta & { fecha: string; fechaCreacion: string }) => ({
        ...v,
        fecha: new Date(v.fecha),
        fechaCreacion: new Date(v.fechaCreacion)
      }));
    }
    return [];
  },

  saveVentas: (ventas: Venta[]): void => {
    if (typeof window === 'undefined') return;
    localStorage.setItem('negocio_ventas', JSON.stringify(ventas));
  },

  // ==================== COMPRAS ====================
  getCompras: (): OrdenCompra[] => {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem('negocio_compras');
    if (data) {
      const compras = JSON.parse(data);
      return compras.map((c: OrdenCompra & { 
        fecha: string; 
        fechaEntregaEsperada?: string;
        fechaEntregaReal?: string;
        fechaCreacion: string 
      }) => ({
        ...c,
        fecha: new Date(c.fecha),
        fechaEntregaEsperada: c.fechaEntregaEsperada ? new Date(c.fechaEntregaEsperada) : undefined,
        fechaEntregaReal: c.fechaEntregaReal ? new Date(c.fechaEntregaReal) : undefined,
        fechaCreacion: new Date(c.fechaCreacion)
      }));
    }
    return [];
  },

  saveCompras: (compras: OrdenCompra[]): void => {
    if (typeof window === 'undefined') return;
    localStorage.setItem('negocio_compras', JSON.stringify(compras));
  },

  // ==================== MOVIMIENTOS DE STOCK ====================
  getMovimientosStock: (): MovimientoStock[] => {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem('negocio_movimientos_stock');
    if (data) {
      const movimientos = JSON.parse(data);
      return movimientos.map((m: MovimientoStock & { fecha: string }) => ({
        ...m,
        fecha: new Date(m.fecha)
      }));
    }
    return [];
  },

  saveMovimientosStock: (movimientos: MovimientoStock[]): void => {
    if (typeof window === 'undefined') return;
    localStorage.setItem('negocio_movimientos_stock', JSON.stringify(movimientos));
  },

  // ==================== ALERTAS ====================
  getAlertas: (): AlertaStock[] => {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem('negocio_alertas');
    if (data) {
      const alertas = JSON.parse(data);
      return alertas.map((a: AlertaStock & { fecha: string }) => ({
        ...a,
        fecha: new Date(a.fecha)
      }));
    }
    return [];
  },

  saveAlertas: (alertas: AlertaStock[]): void => {
    if (typeof window === 'undefined') return;
    localStorage.setItem('negocio_alertas', JSON.stringify(alertas));
  },

  // ==================== LIMPIAR DATOS ====================
  clearAll: (): void => {
    if (typeof window === 'undefined') return;
    // Datos originales
    localStorage.removeItem('contabilidad_clientes');
    localStorage.removeItem('contabilidad_transacciones');
    localStorage.removeItem('contabilidad_facturas');
    // Datos del negocio
    localStorage.removeItem('negocio_productos');
    localStorage.removeItem('negocio_categorias');
    localStorage.removeItem('negocio_proveedores');
    localStorage.removeItem('negocio_ventas');
    localStorage.removeItem('negocio_compras');
    localStorage.removeItem('negocio_movimientos_stock');
    localStorage.removeItem('negocio_alertas');
  },

  // ==================== DATOS DE DEMO ====================
  initDemoData: (): void => {
    if (typeof window === 'undefined') return;
    
    // Solo inicializar si no hay datos existentes
    const existingProducts = storage.getProductos();
    if (existingProducts.length > 0) return;
    
    // Crear categorías de demo genéricas
    const categorias: Categoria[] = [
      {
        id: 'cat-1',
        nombre: 'Categoría Principal',
        descripcion: 'Categoría principal de productos',
        icono: '📦',
        activa: true,
        fechaCreacion: new Date()
      },
      {
        id: 'cat-2',
        nombre: 'Categoría Secundaria',
        descripcion: 'Segunda categoría de productos',
        icono: '📋',
        activa: true,
        fechaCreacion: new Date()
      },
      {
        id: 'cat-3',
        nombre: 'Servicios',
        descripcion: 'Productos y servicios adicionales',
        icono: '🛠️',
        activa: true,
        fechaCreacion: new Date()
      }
    ];
    
    // Crear proveedores de demo genéricos
    const proveedores: Proveedor[] = [
      {
        id: 'prov-1',
        nombre: 'Proveedor Principal S.A.',
        contacto: 'Juan Pérez',
        telefono: '+54 11 1234 5678',
        email: 'ventas@proveedorprincipal.com.ar',
        direccion: 'Av. Principal 123, Buenos Aires',
        cuit: '20-12345678-9',
        activo: true,
        fechaCreacion: new Date()
      },
      {
        id: 'prov-2',
        nombre: 'Distribuidora Comercial',
        contacto: 'María González',
        telefono: '+54 11 2345 6789',
        email: 'info@distribuidora.com.ar',
        activo: true,
        fechaCreacion: new Date()
      }
    ];
    
    // Crear productos de demo genéricos
    const productos: Producto[] = [
      {
        id: 'prod-1',
        codigo: 'PROD001',
        nombre: 'Producto Ejemplo 1',
        descripcion: 'Descripción del producto de ejemplo',
        categoriaId: 'cat-1',
        proveedorId: 'prov-1',
        precioCompra: 100.00,
        precioVenta: 150.00,
        margenGanancia: 50.0,
        stock: 25,
        stockMinimo: 5,
        unidadMedida: 'unidad',
        ubicacion: 'A1-B2',
        activo: true,
        fechaCreacion: new Date(),
        fechaUltimaActualizacion: new Date()
      },
      {
        id: 'prod-2',
        codigo: 'PROD002',
        nombre: 'Producto Ejemplo 2',
        descripcion: 'Segundo producto de ejemplo',
        categoriaId: 'cat-2',
        proveedorId: 'prov-1',
        precioCompra: 50.00,
        precioVenta: 75.00,
        margenGanancia: 50.0,
        stock: 30,
        stockMinimo: 10,
        unidadMedida: 'unidad',
        ubicacion: 'B2-C1',
        activo: true,
        fechaCreacion: new Date(),
        fechaUltimaActualizacion: new Date()
      },
      {
        id: 'prod-3',
        codigo: 'PROD003',
        nombre: 'Producto Ejemplo 3',
        descripcion: 'Tercer producto de ejemplo',
        categoriaId: 'cat-3',
        proveedorId: 'prov-2',
        precioCompra: 200.00,
        precioVenta: 300.00,
        margenGanancia: 50.0,
        stock: 15,
        stockMinimo: 5,
        unidadMedida: 'unidad',
        ubicacion: 'C1-D2',
        activo: true,
        fechaCreacion: new Date(),
        fechaUltimaActualizacion: new Date()
      }
    ];
    
    // Guardar datos de demo
    storage.saveCategorias(categorias);
    storage.saveProveedores(proveedores);
    storage.saveProductos(productos);
  }
};

// Generar ID único
export const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

// Formatear moneda en pesos argentinos
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
};

// Formatear número sin moneda (formato argentino)
export const formatNumber = (amount: number, decimals: number = 2): string => {
  return new Intl.NumberFormat('es-AR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(amount);
};

// Formatear fecha en formato argentino (DD/MM/YYYY)
export const formatDate = (date: Date): string => {
  return new Intl.DateTimeFormat('es-AR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(date);
};

// Formatear fecha con hora (formato argentino)
export const formatDateTime = (date: Date): string => {
  return new Intl.DateTimeFormat('es-AR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);
};

// Formatear fecha para input (YYYY-MM-DD)
export const formatDateForInput = (date: Date): string => {
  return date.toISOString().split('T')[0];
};

// Formatear mes y año (ej: "Enero 2024")
export const formatMonthYear = (date: Date): string => {
  return new Intl.DateTimeFormat('es-AR', {
    year: 'numeric',
    month: 'long'
  }).format(date);
};

// Formatear período contable (ej: "Enero - Febrero 2024")
export const formatPeriodo = (fechaDesde: Date, fechaHasta: Date): string => {
  const desde = formatMonthYear(fechaDesde);
  const hasta = formatMonthYear(fechaHasta);
  if (desde === hasta) {
    return desde;
  }
  return `${desde} - ${hasta}`;
};
