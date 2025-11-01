'use client';

import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { 
  Cliente, Transaccion, Factura, ResumenFinanciero,
  Producto, Categoria, Proveedor, Venta, OrdenCompra,
  MovimientoStock, AlertaStock, ResumenInventario, ResumenVentas
} from '@/types';
import { storage, generateId } from '@/lib/storage';
import { obtenerTipoComprobante, calcularIVA } from '@/lib/fiscal';

interface AppState {
  // Datos existentes
  clientes: Cliente[];
  transacciones: Transaccion[];
  facturas: Factura[];
  
  // Datos del negocio
  productos: Producto[];
  categorias: Categoria[];
  proveedores: Proveedor[];
  ventas: Venta[];
  compras: OrdenCompra[];
  movimientosStock: MovimientoStock[];
  alertas: AlertaStock[];
  
  loading: boolean;
}

type AppAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'LOAD_DATA'; payload: Partial<AppState> }
  
  // Acciones de clientes
  | { type: 'ADD_CLIENTE'; payload: Cliente }
  | { type: 'UPDATE_CLIENTE'; payload: Cliente }
  | { type: 'DELETE_CLIENTE'; payload: string }
  
  // Acciones de transacciones
  | { type: 'ADD_TRANSACCION'; payload: Transaccion }
  | { type: 'UPDATE_TRANSACCION'; payload: Transaccion }
  | { type: 'DELETE_TRANSACCION'; payload: string }
  
  // Acciones de facturas
  | { type: 'ADD_FACTURA'; payload: Factura }
  | { type: 'UPDATE_FACTURA'; payload: Factura }
  | { type: 'DELETE_FACTURA'; payload: string }
  
  // Acciones de productos
  | { type: 'ADD_PRODUCTO'; payload: Producto }
  | { type: 'UPDATE_PRODUCTO'; payload: Producto }
  | { type: 'DELETE_PRODUCTO'; payload: string }
  | { type: 'UPDATE_STOCK'; payload: { productoId: string; cantidad: number; tipo: 'entrada' | 'salida' | 'ajuste'; motivo: string } }
  
  // Acciones de categorias
  | { type: 'ADD_CATEGORIA'; payload: Categoria }
  | { type: 'UPDATE_CATEGORIA'; payload: Categoria }
  | { type: 'DELETE_CATEGORIA'; payload: string }
  
  // Acciones de proveedores
  | { type: 'ADD_PROVEEDOR'; payload: Proveedor }
  | { type: 'UPDATE_PROVEEDOR'; payload: Proveedor }
  | { type: 'DELETE_PROVEEDOR'; payload: string }
  
  // Acciones de ventas
  | { type: 'ADD_VENTA'; payload: Venta }
  | { type: 'UPDATE_VENTA'; payload: Venta }
  | { type: 'DELETE_VENTA'; payload: string }
  
  // Acciones de compras
  | { type: 'ADD_COMPRA'; payload: OrdenCompra }
  | { type: 'UPDATE_COMPRA'; payload: OrdenCompra }
  | { type: 'DELETE_COMPRA'; payload: string }
  
  // Acciones de alertas
  | { type: 'ADD_ALERTA'; payload: AlertaStock }
  | { type: 'MARCAR_ALERTA_LEIDA'; payload: string }
  | { type: 'ELIMINAR_ALERTA'; payload: string };

const initialState: AppState = {
  // Datos existentes
  clientes: [],
  transacciones: [],
  facturas: [],
  
  // Datos del negocio
  productos: [],
  categorias: [],
  proveedores: [],
  ventas: [],
  compras: [],
  movimientosStock: [],
  alertas: [],
  
  loading: true,
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    
    case 'LOAD_DATA':
      return {
        ...state,
        ...action.payload,
        loading: false,
      };
    
    case 'ADD_CLIENTE':
      return {
        ...state,
        clientes: [...state.clientes, action.payload],
      };
    
    case 'UPDATE_CLIENTE':
      return {
        ...state,
        clientes: state.clientes.map(c => 
          c.id === action.payload.id ? action.payload : c
        ),
      };
    
    case 'DELETE_CLIENTE':
      return {
        ...state,
        clientes: state.clientes.filter(c => c.id !== action.payload),
      };
    
    case 'ADD_TRANSACCION':
      return {
        ...state,
        transacciones: [...state.transacciones, action.payload],
      };
    
    case 'UPDATE_TRANSACCION':
      return {
        ...state,
        transacciones: state.transacciones.map(t => 
          t.id === action.payload.id ? action.payload : t
        ),
      };
    
    case 'DELETE_TRANSACCION':
      return {
        ...state,
        transacciones: state.transacciones.filter(t => t.id !== action.payload),
      };
    
    case 'ADD_FACTURA':
      return {
        ...state,
        facturas: [...state.facturas, action.payload],
      };
    
    case 'UPDATE_FACTURA':
      return {
        ...state,
        facturas: state.facturas.map(f => 
          f.id === action.payload.id ? action.payload : f
        ),
      };
    
    case 'DELETE_FACTURA':
      return {
        ...state,
        facturas: state.facturas.filter(f => f.id !== action.payload),
      };
    
    // ==================== PRODUCTOS ====================
    case 'ADD_PRODUCTO':
      return {
        ...state,
        productos: [...state.productos, action.payload],
      };
    
    case 'UPDATE_PRODUCTO':
      return {
        ...state,
        productos: state.productos.map(p => 
          p.id === action.payload.id ? action.payload : p
        ),
      };
    
    case 'DELETE_PRODUCTO':
      return {
        ...state,
        productos: state.productos.filter(p => p.id !== action.payload),
      };
    
    case 'UPDATE_STOCK':
      const { productoId, cantidad, tipo, motivo } = action.payload;
      const producto = state.productos.find(p => p.id === productoId);
      if (!producto) return state;
      
      const stockAnterior = producto.stock;
      let stockNuevo = stockAnterior;
      
      switch (tipo) {
        case 'entrada':
          stockNuevo = stockAnterior + cantidad;
          break;
        case 'salida':
          stockNuevo = Math.max(0, stockAnterior - cantidad);
          break;
        case 'ajuste':
          stockNuevo = cantidad;
          break;
      }
      
      // Crear movimiento de stock
      const movimiento: MovimientoStock = {
        id: generateId(),
        productoId,
        tipo,
        cantidad: tipo === 'ajuste' ? cantidad - stockAnterior : cantidad,
        cantidadAnterior: stockAnterior,
        cantidadNueva: stockNuevo,
        motivo,
        fecha: new Date(),
      };
      
      return {
        ...state,
        productos: state.productos.map(p => 
          p.id === productoId 
            ? { ...p, stock: stockNuevo, fechaUltimaActualizacion: new Date() }
            : p
        ),
        movimientosStock: [...state.movimientosStock, movimiento],
      };
    
    // ==================== CATEGORÍAS ====================
    case 'ADD_CATEGORIA':
      return {
        ...state,
        categorias: [...state.categorias, action.payload],
      };
    
    case 'UPDATE_CATEGORIA':
      return {
        ...state,
        categorias: state.categorias.map(c => 
          c.id === action.payload.id ? action.payload : c
        ),
      };
    
    case 'DELETE_CATEGORIA':
      return {
        ...state,
        categorias: state.categorias.filter(c => c.id !== action.payload),
      };
    
    // ==================== PROVEEDORES ====================
    case 'ADD_PROVEEDOR':
      return {
        ...state,
        proveedores: [...state.proveedores, action.payload],
      };
    
    case 'UPDATE_PROVEEDOR':
      return {
        ...state,
        proveedores: state.proveedores.map(p => 
          p.id === action.payload.id ? action.payload : p
        ),
      };
    
    case 'DELETE_PROVEEDOR':
      return {
        ...state,
        proveedores: state.proveedores.filter(p => p.id !== action.payload),
      };
    
    // ==================== VENTAS ====================
    case 'ADD_VENTA':
      // Al agregar venta, reducir stock de productos
      const ventaProductos = state.productos.map(producto => {
        const itemVenta = action.payload.items.find(item => item.productoId === producto.id);
        if (itemVenta) {
          return {
            ...producto,
            stock: Math.max(0, producto.stock - itemVenta.cantidad),
            fechaUltimaActualizacion: new Date(),
          };
        }
        return producto;
      });
      
      // Crear movimientos de stock para la venta
      const movimientosVenta: MovimientoStock[] = action.payload.items.map(item => ({
        id: generateId(),
        productoId: item.productoId,
        tipo: 'salida' as const,
        cantidad: item.cantidad,
        cantidadAnterior: state.productos.find(p => p.id === item.productoId)?.stock || 0,
        cantidadNueva: Math.max(0, (state.productos.find(p => p.id === item.productoId)?.stock || 0) - item.cantidad),
        motivo: `Venta #${action.payload.numero}`,
        referencia: action.payload.id,
        fecha: new Date(),
      }));
      
      return {
        ...state,
        ventas: [...state.ventas, action.payload],
        productos: ventaProductos,
        movimientosStock: [...state.movimientosStock, ...movimientosVenta],
      };
    
    case 'UPDATE_VENTA':
      return {
        ...state,
        ventas: state.ventas.map(v => 
          v.id === action.payload.id ? action.payload : v
        ),
      };
    
    case 'DELETE_VENTA':
      return {
        ...state,
        ventas: state.ventas.filter(v => v.id !== action.payload),
      };
    
    // ==================== COMPRAS ====================
    case 'ADD_COMPRA':
      return {
        ...state,
        compras: [...state.compras, action.payload],
      };
    
    case 'UPDATE_COMPRA':
      return {
        ...state,
        compras: state.compras.map(c => 
          c.id === action.payload.id ? action.payload : c
        ),
      };
    
    case 'DELETE_COMPRA':
      return {
        ...state,
        compras: state.compras.filter(c => c.id !== action.payload),
      };
    
    // ==================== ALERTAS ====================
    case 'ADD_ALERTA':
      return {
        ...state,
        alertas: [...state.alertas, action.payload],
      };
    
    case 'MARCAR_ALERTA_LEIDA':
      return {
        ...state,
        alertas: state.alertas.map(a => 
          a.id === action.payload ? { ...a, leida: true } : a
        ),
      };
    
    case 'ELIMINAR_ALERTA':
      return {
        ...state,
        alertas: state.alertas.filter(a => a.id !== action.payload),
      };
    
    default:
      return state;
  }
}

interface AppContextType extends AppState {
  // Funciones para clientes
  addCliente: (cliente: Omit<Cliente, 'id' | 'fechaCreacion'>) => void;
  updateCliente: (cliente: Cliente) => void;
  deleteCliente: (id: string) => void;
  
  // Funciones para transacciones
  addTransaccion: (transaccion: Omit<Transaccion, 'id'>) => void;
  updateTransaccion: (transaccion: Transaccion) => void;
  deleteTransaccion: (id: string) => void;
  
  // Funciones para facturas
  addFactura: (factura: Omit<Factura, 'id'>) => void;
  updateFactura: (factura: Factura) => void;
  deleteFactura: (id: string) => void;
  
  // Funciones para productos
  addProducto: (producto: Omit<Producto, 'id' | 'fechaCreacion' | 'fechaUltimaActualizacion'>) => void;
  updateProducto: (producto: Producto) => void;
  deleteProducto: (id: string) => void;
  updateStock: (productoId: string, cantidad: number, tipo: 'entrada' | 'salida' | 'ajuste', motivo: string) => void;
  
  // Funciones para categorías
  addCategoria: (categoria: Omit<Categoria, 'id' | 'fechaCreacion'>) => void;
  updateCategoria: (categoria: Categoria) => void;
  deleteCategoria: (id: string) => void;
  
  // Funciones para proveedores
  addProveedor: (proveedor: Omit<Proveedor, 'id' | 'fechaCreacion'>) => void;
  updateProveedor: (proveedor: Proveedor) => void;
  deleteProveedor: (id: string) => void;
  
  // Funciones para ventas
  addVenta: (venta: Omit<Venta, 'id' | 'fechaCreacion'>) => void;
  updateVenta: (venta: Venta) => void;
  deleteVenta: (id: string) => void;
  
  // Funciones para compras
  addCompra: (compra: Omit<OrdenCompra, 'id' | 'fechaCreacion'>) => void;
  updateCompra: (compra: OrdenCompra) => void;
  deleteCompra: (id: string) => void;
  
  // Funciones para alertas
  addAlerta: (alerta: Omit<AlertaStock, 'id' | 'fecha'>) => void;
  marcarAlertaLeida: (id: string) => void;
  eliminarAlerta: (id: string) => void;
  
  // Funciones de utilidad
  getResumenFinanciero: () => ResumenFinanciero;
  getResumenInventario: () => ResumenInventario;
  getResumenVentas: () => ResumenVentas;
  getClienteById: (id: string) => Cliente | undefined;
  getProductoById: (id: string) => Producto | undefined;
  getCategoriaById: (id: string) => Categoria | undefined;
  getProveedorById: (id: string) => Proveedor | undefined;
  checkStockBajo: () => void;
  generarNumeroVenta: () => string;
  generarNumeroCompra: () => string;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Cargar datos al inicializar
  useEffect(() => {
    // Inicializar datos de demo si es necesario
    storage.initDemoData();
    
    const clientes = storage.getClientes();
    const transacciones = storage.getTransacciones();
    const facturas = storage.getFacturas();
    const productos = storage.getProductos() || [];
    const categorias = storage.getCategorias() || [];
    const proveedores = storage.getProveedores() || [];
    const ventas = storage.getVentas() || [];
    const compras = storage.getCompras() || [];
    const movimientosStock = storage.getMovimientosStock() || [];
    const alertas = storage.getAlertas() || [];
    
    dispatch({
      type: 'LOAD_DATA',
      payload: { 
        clientes, 
        transacciones, 
        facturas,
        productos,
        categorias,
        proveedores,
        ventas,
        compras,
        movimientosStock,
        alertas
      },
    });
  }, []);

  // Guardar datos cuando cambien
  useEffect(() => {
    if (!state.loading) {
      storage.saveClientes(state.clientes);
    }
  }, [state.clientes, state.loading]);

  useEffect(() => {
    if (!state.loading) {
      storage.saveTransacciones(state.transacciones);
    }
  }, [state.transacciones, state.loading]);

  useEffect(() => {
    if (!state.loading) {
      storage.saveFacturas(state.facturas);
    }
  }, [state.facturas, state.loading]);

  useEffect(() => {
    if (!state.loading) {
      storage.saveProductos(state.productos);
    }
  }, [state.productos, state.loading]);

  useEffect(() => {
    if (!state.loading) {
      storage.saveCategorias(state.categorias);
    }
  }, [state.categorias, state.loading]);

  useEffect(() => {
    if (!state.loading) {
      storage.saveProveedores(state.proveedores);
    }
  }, [state.proveedores, state.loading]);

  useEffect(() => {
    if (!state.loading) {
      storage.saveVentas(state.ventas);
    }
  }, [state.ventas, state.loading]);

  useEffect(() => {
    if (!state.loading) {
      storage.saveCompras(state.compras);
    }
  }, [state.compras, state.loading]);

  useEffect(() => {
    if (!state.loading) {
      storage.saveMovimientosStock(state.movimientosStock);
    }
  }, [state.movimientosStock, state.loading]);

  useEffect(() => {
    if (!state.loading) {
      storage.saveAlertas(state.alertas);
    }
  }, [state.alertas, state.loading]);

  // ==================== FUNCIONES PARA CLIENTES ====================
  const addCliente = (clienteData: Omit<Cliente, 'id' | 'fechaCreacion'>) => {
    const cliente: Cliente = {
      ...clienteData,
      id: generateId(),
      activo: true,
      fechaCreacion: new Date(),
    };
    dispatch({ type: 'ADD_CLIENTE', payload: cliente });
  };

  const updateCliente = (cliente: Cliente) => {
    dispatch({ type: 'UPDATE_CLIENTE', payload: cliente });
  };

  const deleteCliente = (id: string) => {
    dispatch({ type: 'DELETE_CLIENTE', payload: id });
  };

  // ==================== FUNCIONES PARA TRANSACCIONES ====================
  const addTransaccion = (transaccionData: Omit<Transaccion, 'id'>) => {
    const transaccion: Transaccion = {
      ...transaccionData,
      id: generateId(),
    };
    dispatch({ type: 'ADD_TRANSACCION', payload: transaccion });
  };

  const updateTransaccion = (transaccion: Transaccion) => {
    dispatch({ type: 'UPDATE_TRANSACCION', payload: transaccion });
  };

  const deleteTransaccion = (id: string) => {
    dispatch({ type: 'DELETE_TRANSACCION', payload: id });
  };

  // ==================== FUNCIONES PARA FACTURAS ====================
  const addFactura = (facturaData: Omit<Factura, 'id'>) => {
    // Si la factura no tiene los nuevos campos fiscales, calcularlos
    const cliente = getClienteById(facturaData.clienteId);
    const tipoComprobante = facturaData.tipoComprobante || obtenerTipoComprobante(
      cliente?.condicionFiscal || 'consumidor_final',
      'responsable_inscripto' // Asumimos que la empresa es RI
    );
    
    const alicuotaIVA = facturaData.alicuotaIVA || 21;
    const subtotal = facturaData.subtotal || facturaData.items.reduce((sum, item) => sum + item.total, 0);
    const descuentos = facturaData.descuentos || 0;
    const subtotalConDescuento = subtotal - descuentos;
    
    const calculoIVA = calcularIVA(subtotalConDescuento, tipoComprobante, alicuotaIVA);
    
    const factura: Factura = {
      ...facturaData,
      id: generateId(),
      tipoComprobante: tipoComprobante,
      descuentos: descuentos,
      baseImponible: facturaData.baseImponible ?? calculoIVA.baseImponible,
      importeIVA: facturaData.importeIVA ?? calculoIVA.importeIVA,
      alicuotaIVA: alicuotaIVA,
      condicionVenta: facturaData.condicionVenta || 'contado',
      puntoVenta: facturaData.puntoVenta || 1,
      numeroComprobante: facturaData.numeroComprobante || parseInt(facturaData.numero.split('-').pop() || '1'),
    };
    dispatch({ type: 'ADD_FACTURA', payload: factura });
  };

  const updateFactura = (factura: Factura) => {
    dispatch({ type: 'UPDATE_FACTURA', payload: factura });
  };

  const deleteFactura = (id: string) => {
    dispatch({ type: 'DELETE_FACTURA', payload: id });
  };

  // ==================== FUNCIONES PARA PRODUCTOS ====================
  const addProducto = (productoData: Omit<Producto, 'id' | 'fechaCreacion' | 'fechaUltimaActualizacion'>) => {
    const producto: Producto = {
      ...productoData,
      id: generateId(),
      margenGanancia: productoData.precioCompra > 0 
        ? ((productoData.precioVenta - productoData.precioCompra) / productoData.precioCompra) * 100 
        : 0,
      fechaCreacion: new Date(),
      fechaUltimaActualizacion: new Date(),
    };
    dispatch({ type: 'ADD_PRODUCTO', payload: producto });
  };

  const updateProducto = (producto: Producto) => {
    const productoActualizado = {
      ...producto,
      margenGanancia: producto.precioCompra > 0
        ? ((producto.precioVenta - producto.precioCompra) / producto.precioCompra) * 100
        : 0,
      fechaUltimaActualizacion: new Date(),
    };
    dispatch({ type: 'UPDATE_PRODUCTO', payload: productoActualizado });
  };

  const deleteProducto = (id: string) => {
    dispatch({ type: 'DELETE_PRODUCTO', payload: id });
  };

  const updateStock = (productoId: string, cantidad: number, tipo: 'entrada' | 'salida' | 'ajuste', motivo: string) => {
    dispatch({ type: 'UPDATE_STOCK', payload: { productoId, cantidad, tipo, motivo } });
  };

  // ==================== FUNCIONES PARA CATEGORÍAS ====================
  const addCategoria = (categoriaData: Omit<Categoria, 'id' | 'fechaCreacion'>) => {
    const categoria: Categoria = {
      ...categoriaData,
      id: generateId(),
      fechaCreacion: new Date(),
    };
    dispatch({ type: 'ADD_CATEGORIA', payload: categoria });
  };

  const updateCategoria = (categoria: Categoria) => {
    dispatch({ type: 'UPDATE_CATEGORIA', payload: categoria });
  };

  const deleteCategoria = (id: string) => {
    dispatch({ type: 'DELETE_CATEGORIA', payload: id });
  };

  // ==================== FUNCIONES PARA PROVEEDORES ====================
  const addProveedor = (proveedorData: Omit<Proveedor, 'id' | 'fechaCreacion'>) => {
    const proveedor: Proveedor = {
      ...proveedorData,
      id: generateId(),
      fechaCreacion: new Date(),
    };
    dispatch({ type: 'ADD_PROVEEDOR', payload: proveedor });
  };

  const updateProveedor = (proveedor: Proveedor) => {
    dispatch({ type: 'UPDATE_PROVEEDOR', payload: proveedor });
  };

  const deleteProveedor = (id: string) => {
    dispatch({ type: 'DELETE_PROVEEDOR', payload: id });
  };

  // ==================== FUNCIONES PARA VENTAS ====================
  const addVenta = (ventaData: Omit<Venta, 'id' | 'fechaCreacion'>) => {
    const venta: Venta = {
      ...ventaData,
      id: generateId(),
      fechaCreacion: new Date(),
    };
    dispatch({ type: 'ADD_VENTA', payload: venta });
    
    // Crear transacción automáticamente
    const transaccion: Transaccion = {
      id: generateId(),
      tipo: 'ingreso',
      descripcion: `Venta #${venta.numero}`,
      monto: venta.total,
      categoria: 'Ventas Mostrador',
      clienteId: venta.clienteId,
      ventaId: venta.id,
      fecha: venta.fecha,
      metodoPago: venta.metodoPago,
    };
    dispatch({ type: 'ADD_TRANSACCION', payload: transaccion });
  };

  const updateVenta = (venta: Venta) => {
    dispatch({ type: 'UPDATE_VENTA', payload: venta });
  };

  const deleteVenta = (id: string) => {
    dispatch({ type: 'DELETE_VENTA', payload: id });
  };

  // ==================== FUNCIONES PARA COMPRAS ====================
  const addCompra = (compraData: Omit<OrdenCompra, 'id' | 'fechaCreacion'>) => {
    // Si la compra no tiene los nuevos campos fiscales, calcularlos
    const proveedor = getProveedorById(compraData.proveedorId);
    const tipoComprobante = compraData.tipoComprobante || obtenerTipoComprobante(
      proveedor?.condicionFiscal || 'responsable_inscripto',
      'responsable_inscripto' // Asumimos que la empresa es RI
    );
    
    const alicuotaIVA = compraData.alicuotaIVA || 21;
    const subtotal = compraData.subtotal || compraData.items.reduce((sum, item) => sum + item.total, 0);
    const descuentos = compraData.descuentos || 0;
    const subtotalConDescuento = subtotal - descuentos;
    
    const calculoIVA = calcularIVA(subtotalConDescuento, tipoComprobante, alicuotaIVA);
    
    const compra: OrdenCompra = {
      ...compraData,
      id: generateId(),
      fechaCreacion: new Date(),
      tipoComprobante: tipoComprobante,
      descuentos: descuentos,
      baseImponible: compraData.baseImponible ?? calculoIVA.baseImponible,
      importeIVA: compraData.importeIVA ?? calculoIVA.importeIVA,
      alicuotaIVA: alicuotaIVA,
    };
    dispatch({ type: 'ADD_COMPRA', payload: compra });
    
    // Crear transacción automáticamente
    const transaccion: Transaccion = {
      id: generateId(),
      tipo: 'gasto',
      descripcion: `Compra #${compra.numero}`,
      monto: compra.total,
      categoria: 'Compra Mercadería',
      proveedorId: compra.proveedorId,
      compraId: compra.id,
      fecha: compra.fecha,
    };
    dispatch({ type: 'ADD_TRANSACCION', payload: transaccion });
  };

  const updateCompra = (compra: OrdenCompra) => {
    dispatch({ type: 'UPDATE_COMPRA', payload: compra });
  };

  const deleteCompra = (id: string) => {
    dispatch({ type: 'DELETE_COMPRA', payload: id });
  };

  // ==================== FUNCIONES PARA ALERTAS ====================
  const addAlerta = (alertaData: Omit<AlertaStock, 'id' | 'fecha'>) => {
    const alerta: AlertaStock = {
      ...alertaData,
      id: generateId(),
      fecha: new Date(),
    };
    dispatch({ type: 'ADD_ALERTA', payload: alerta });
  };

  const marcarAlertaLeida = (id: string) => {
    dispatch({ type: 'MARCAR_ALERTA_LEIDA', payload: id });
  };

  const eliminarAlerta = (id: string) => {
    dispatch({ type: 'ELIMINAR_ALERTA', payload: id });
  };

  // ==================== FUNCIONES DE UTILIDAD ====================
  const getClienteById = (id: string): Cliente | undefined => {
    return state.clientes.find(c => c.id === id);
  };

  const getProductoById = (id: string): Producto | undefined => {
    return state.productos.find(p => p.id === id);
  };

  const getCategoriaById = (id: string): Categoria | undefined => {
    return state.categorias.find(c => c.id === id);
  };

  const getProveedorById = (id: string): Proveedor | undefined => {
    return state.proveedores.find(p => p.id === id);
  };

  const getResumenInventario = (): ResumenInventario => {
    const productosActivos = state.productos.filter(p => p.activo);
    const valorInventario = productosActivos.reduce((sum, p) => sum + (p.stock * p.precioCompra), 0);
    const productosStockBajo = productosActivos.filter(p => p.stock <= p.stockMinimo).length;
    const productosAgotados = productosActivos.filter(p => p.stock === 0).length;
    
    return {
      totalProductos: productosActivos.length,
      totalCategorias: state.categorias.filter(c => c.activa).length,
      valorInventario,
      productosStockBajo,
      productosAgotados,
      rotacionPromedio: 0, // TODO: Calcular rotación
    };
  };

  const getResumenVentas = (): ResumenVentas => {
    const hoy = new Date();
    const inicioSemana = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() - hoy.getDay());
    const inicioMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
    
    const ventasHoy = state.ventas.filter(v => {
      const fechaVenta = new Date(v.fecha);
      return fechaVenta.toDateString() === hoy.toDateString();
    });
    
    const ventasSemana = state.ventas.filter(v => new Date(v.fecha) >= inicioSemana);
    const ventasMes = state.ventas.filter(v => new Date(v.fecha) >= inicioMes);
    
    const totalVentasHoy = ventasHoy.reduce((sum, v) => sum + v.total, 0);
    const totalVentasSemana = ventasSemana.reduce((sum, v) => sum + v.total, 0);
    const totalVentasMes = ventasMes.reduce((sum, v) => sum + v.total, 0);
    
    return {
      ventasHoy: totalVentasHoy,
      ventasSemana: totalVentasSemana,
      ventasMes: totalVentasMes,
      ticketPromedio: ventasMes.length > 0 ? totalVentasMes / ventasMes.length : 0,
      productosVendidos: ventasMes.reduce((sum, v) => sum + v.items.reduce((itemSum, i) => itemSum + i.cantidad, 0), 0),
      clientesAtendidos: new Set(ventasMes.filter(v => v.clienteId).map(v => v.clienteId)).size,
    };
  };

  const checkStockBajo = () => {
    const productosStockBajo = state.productos.filter(p => 
      p.activo && p.stock <= p.stockMinimo && p.stock > 0
    );
    
    const productosAgotados = state.productos.filter(p => 
      p.activo && p.stock === 0
    );
    
    // Crear alertas para productos con stock bajo
    productosStockBajo.forEach(producto => {
      const alertaExistente = state.alertas.find(a => 
        a.productoId === producto.id && a.tipo === 'stock_bajo' && !a.leida
      );
      
      if (!alertaExistente) {
        addAlerta({
          productoId: producto.id,
          tipo: 'stock_bajo',
          mensaje: `Stock bajo: ${producto.nombre} (${producto.stock} unidades)`,
          prioridad: 'media',
          leida: false,
        });
      }
    });
    
    // Crear alertas para productos agotados
    productosAgotados.forEach(producto => {
      const alertaExistente = state.alertas.find(a => 
        a.productoId === producto.id && a.tipo === 'agotado' && !a.leida
      );
      
      if (!alertaExistente) {
        addAlerta({
          productoId: producto.id,
          tipo: 'agotado',
          mensaje: `Producto agotado: ${producto.nombre}`,
          prioridad: 'alta',
          leida: false,
        });
      }
    });
  };

  const generarNumeroVenta = (): string => {
    const ultimaVenta = state.ventas
      .sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime())[0];
    
    if (!ultimaVenta) return 'V-0001';
    
    const numeroActual = parseInt(ultimaVenta.numero.split('-')[1]) || 0;
    return `V-${(numeroActual + 1).toString().padStart(4, '0')}`;
  };

  const generarNumeroCompra = (): string => {
    const ultimaCompra = state.compras
      .sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime())[0];
    
    if (!ultimaCompra) return 'C-0001';
    
    const numeroActual = parseInt(ultimaCompra.numero.split('-')[1]) || 0;
    return `C-${(numeroActual + 1).toString().padStart(4, '0')}`;
  };

  // Verificar stock bajo periódicamente
  useEffect(() => {
    if (!state.loading) {
      checkStockBajo();
    }
  }, [state.productos, state.loading, checkStockBajo]);

  // Actualizar resumen financiero con nuevos datos
  const getResumenFinanciero = (): ResumenFinanciero => {
    const ingresos = state.transacciones
      .filter(t => t.tipo === 'ingreso')
      .reduce((sum, t) => sum + t.monto, 0);
    
    const gastos = state.transacciones
      .filter(t => t.tipo === 'gasto')
      .reduce((sum, t) => sum + t.monto, 0);
    
    const facturasPendientes = state.facturas
      .filter(f => f.estado === 'pendiente')
      .reduce((sum, f) => sum + f.total, 0);
    
    const clientesActivos = state.clientes.filter(c => c.activo).length;
    
    // Campos adicionales del negocio
    const hoy = new Date();
    const ventasHoy = state.ventas
      .filter(v => new Date(v.fecha).toDateString() === hoy.toDateString())
      .reduce((sum, v) => sum + v.total, 0);
    
    const inicioMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
    const comprasMes = state.compras
      .filter(c => new Date(c.fecha) >= inicioMes)
      .reduce((sum, c) => sum + c.total, 0);
    
    const valorInventario = state.productos
      .filter(p => p.activo)
      .reduce((sum, p) => sum + (p.stock * p.precioCompra), 0);
    
    const productosStockBajo = state.productos
      .filter(p => p.activo && p.stock <= p.stockMinimo).length;
    
    return {
      ingresos,
      gastos,
      beneficio: ingresos - gastos,
      facturasPendientes,
      clientesActivos,
      ventasHoy,
      comprasMes,
      valorInventario,
      productosStockBajo,
    };
  };

  const value: AppContextType = {
    ...state,
    // Funciones existentes
    addCliente,
    updateCliente,
    deleteCliente,
    addTransaccion,
    updateTransaccion,
    deleteTransaccion,
    addFactura,
    updateFactura,
    deleteFactura,
    
    // Funciones del negocio
    addProducto,
    updateProducto,
    deleteProducto,
    updateStock,
    addCategoria,
    updateCategoria,
    deleteCategoria,
    addProveedor,
    updateProveedor,
    deleteProveedor,
    addVenta,
    updateVenta,
    deleteVenta,
    addCompra,
    updateCompra,
    deleteCompra,
    addAlerta,
    marcarAlertaLeida,
    eliminarAlerta,
    
    // Funciones de utilidad
    getResumenFinanciero,
    getResumenInventario,
    getResumenVentas,
    getClienteById,
    getProductoById,
    getCategoriaById,
    getProveedorById,
    checkStockBajo,
    generarNumeroVenta,
    generarNumeroCompra,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}