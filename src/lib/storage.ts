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
    const data = localStorage.getItem('ferreteria_productos');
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
    localStorage.setItem('ferreteria_productos', JSON.stringify(productos));
  },

  // ==================== CATEGORÍAS ====================
  getCategorias: (): Categoria[] => {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem('ferreteria_categorias');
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
    localStorage.setItem('ferreteria_categorias', JSON.stringify(categorias));
  },

  // ==================== PROVEEDORES ====================
  getProveedores: (): Proveedor[] => {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem('ferreteria_proveedores');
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
    localStorage.setItem('ferreteria_proveedores', JSON.stringify(proveedores));
  },

  // ==================== VENTAS ====================
  getVentas: (): Venta[] => {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem('ferreteria_ventas');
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
    localStorage.setItem('ferreteria_ventas', JSON.stringify(ventas));
  },

  // ==================== COMPRAS ====================
  getCompras: (): OrdenCompra[] => {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem('ferreteria_compras');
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
    localStorage.setItem('ferreteria_compras', JSON.stringify(compras));
  },

  // ==================== MOVIMIENTOS DE STOCK ====================
  getMovimientosStock: (): MovimientoStock[] => {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem('ferreteria_movimientos_stock');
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
    localStorage.setItem('ferreteria_movimientos_stock', JSON.stringify(movimientos));
  },

  // ==================== ALERTAS ====================
  getAlertas: (): AlertaStock[] => {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem('ferreteria_alertas');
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
    localStorage.setItem('ferreteria_alertas', JSON.stringify(alertas));
  },

  // ==================== LIMPIAR DATOS ====================
  clearAll: (): void => {
    if (typeof window === 'undefined') return;
    // Datos originales
    localStorage.removeItem('contabilidad_clientes');
    localStorage.removeItem('contabilidad_transacciones');
    localStorage.removeItem('contabilidad_facturas');
    // Nuevos datos de ferretería
    localStorage.removeItem('ferreteria_productos');
    localStorage.removeItem('ferreteria_categorias');
    localStorage.removeItem('ferreteria_proveedores');
    localStorage.removeItem('ferreteria_ventas');
    localStorage.removeItem('ferreteria_compras');
    localStorage.removeItem('ferreteria_movimientos_stock');
    localStorage.removeItem('ferreteria_alertas');
  },

  // ==================== DATOS DE DEMO ====================
  initDemoData: (): void => {
    if (typeof window === 'undefined') return;
    
    // Solo inicializar si no hay datos existentes
    const existingProducts = storage.getProductos();
    if (existingProducts.length > 0) return;
    
    // Crear categorías de demo
    const categorias: Categoria[] = [
      {
        id: 'cat-1',
        nombre: 'Herramientas Manuales',
        descripcion: 'Martillos, destornilladores, llaves',
        icono: '🔧',
        activa: true,
        fechaCreacion: new Date()
      },
      {
        id: 'cat-2',
        nombre: 'Tornillos y Fijaciones',
        descripcion: 'Tornillos, tuercas, arandelas',
        icono: '🔩',
        activa: true,
        fechaCreacion: new Date()
      },
      {
        id: 'cat-3',
        nombre: 'Pinturas',
        descripcion: 'Pinturas, barnices, pinceles',
        icono: '🎨',
        activa: true,
        fechaCreacion: new Date()
      }
    ];
    
    // Crear proveedores de demo
    const proveedores: Proveedor[] = [
      {
        id: 'prov-1',
        nombre: 'Ferreteria Central S.A.',
        contacto: 'Juan Pérez',
        telefono: '+34 912 345 678',
        email: 'ventas@ferreteriacentral.es',
        direccion: 'Calle Mayor 123, Madrid',
        cuit: 'B12345678',
        activo: true,
        fechaCreacion: new Date()
      },
      {
        id: 'prov-2',
        nombre: 'Pinturas y Más',
        contacto: 'María González',
        telefono: '+34 913 456 789',
        email: 'info@pinturasmas.es',
        activo: true,
        fechaCreacion: new Date()
      }
    ];
    
    // Crear productos de demo
    const productos: Producto[] = [
      {
        id: 'prod-1',
        codigo: 'MART001',
        nombre: 'Martillo de Carpintero 500g',
        descripcion: 'Martillo profesional con mango de madera',
        categoriaId: 'cat-1',
        proveedorId: 'prov-1',
        precioCompra: 12.50,
        precioVenta: 18.90,
        margenGanancia: 51.2,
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
        codigo: 'TORN001',
        nombre: 'Tornillos Autorroscantes 4x40mm',
        descripcion: 'Caja de 100 unidades',
        categoriaId: 'cat-2',
        proveedorId: 'prov-1',
        precioCompra: 3.20,
        precioVenta: 5.95,
        margenGanancia: 85.9,
        stock: 50,
        stockMinimo: 10,
        unidadMedida: 'caja',
        ubicacion: 'B2-C1',
        activo: true,
        fechaCreacion: new Date(),
        fechaUltimaActualizacion: new Date()
      },
      {
        id: 'prod-3',
        codigo: 'PINT001',
        nombre: 'Pintura Plástica Blanca 4L',
        descripcion: 'Pintura interior lavable',
        categoriaId: 'cat-3',
        proveedorId: 'prov-2',
        precioCompra: 15.80,
        precioVenta: 24.50,
        margenGanancia: 55.1,
        stock: 8,
        stockMinimo: 5,
        unidadMedida: 'litro',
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

// Formatear moneda (cambiado a pesos argentinos para ferretería)
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS'
  }).format(amount);
};

// Formatear número sin moneda
export const formatNumber = (amount: number, decimals: number = 2): string => {
  return new Intl.NumberFormat('es-AR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(amount);
};

// Formatear fecha
export const formatDate = (date: Date): string => {
  return new Intl.DateTimeFormat('es-ES', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(date);
};

// Formatear fecha para input
export const formatDateForInput = (date: Date): string => {
  return date.toISOString().split('T')[0];
};
