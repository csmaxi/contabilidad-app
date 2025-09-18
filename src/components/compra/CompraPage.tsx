'use client';

import React, { useState, useMemo } from 'react';
import { useApp } from '@/contexts/AppContext';
import { formatCurrency, formatDate } from '@/lib/storage';
import { ShoppingCart, Plus, Package, Building, Search, Edit, Trash2, Eye, FileText } from 'lucide-react';

const Button = ({ onClick, children, variant = "primary", className = "" }: {
  onClick: () => void;
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "danger";
  className?: string;
}) => {
  const baseClass = "px-4 py-2 font-bold border-2 transition-all duration-200";
  const variantClass = variant === "primary" ? "bg-gray-900 text-white border-gray-900 hover:bg-gray-700" :
                     variant === "secondary" ? "bg-white text-gray-900 border-gray-900 hover:bg-gray-100" :
                     "bg-white text-red-600 border-red-600 hover:bg-red-50";
  
  return (
    <button
      onClick={onClick}
      className={`${baseClass} ${variantClass} ${className}`}
    >
      {children}
    </button>
  );
};

const Card = ({ children, className = "" }: {
  children: React.ReactNode;
  className?: string;
}) => (
  <div className={`p-6 border-2 border-gray-300 bg-white shadow-md ${className}`}>
    {children}
  </div>
);

export default function CompraPage() {
  const { 
    productos, 
    proveedores, 
    compras, 
    addCompra, 
    updateCompra,
    deleteCompra,
    generarNumeroCompra,
    getProveedorById,
    updateStock
  } = useApp();
  
  const [selectedItems, setSelectedItems] = useState<{[key: string]: number}>({});
  const [selectedProvider, setSelectedProvider] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('todos');
  const [showHistory, setShowHistory] = useState(false);
  const [editingCompra, setEditingCompra] = useState<string | null>(null);

  // Filtrar productos
  const filteredProducts = useMemo(() => {
    return productos.filter(p => {
      if (!p.activo) return false;
      const matchesSearch = p.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           p.codigo.toLowerCase().includes(searchTerm.toLowerCase());
      const needsRestock = p.stock <= p.stockMinimo;
      const matchesFilter = filterCategory === 'todos' || 
                           (filterCategory === 'stock_bajo' && needsRestock) ||
                           p.categoriaId === filterCategory;
      return matchesSearch && matchesFilter;
    });
  }, [productos, searchTerm, filterCategory]);

  const handleAddItem = (productId: string) => {
    setSelectedItems(prev => ({
      ...prev,
      [productId]: (prev[productId] || 0) + 1
    }));
  };

  const handleRemoveItem = (productId: string) => {
    setSelectedItems(prev => {
      const newItems = { ...prev };
      if (newItems[productId] > 1) {
        newItems[productId]--;
      } else {
        delete newItems[productId];
      }
      return newItems;
    });
  };

  const handleCreateCompra = () => {
    if (Object.keys(selectedItems).length === 0) {
      alert('Selecciona al menos un producto para comprar');
      return;
    }

    if (!selectedProvider) {
      alert('Selecciona un proveedor');
      return;
    }

    // Crear items de la orden
    const items = Object.entries(selectedItems).map(([productId, cantidad]) => {
      const producto = productos.find(p => p.id === productId);
      if (!producto) return null;
      
      return {
        id: `item-${Date.now()}-${productId}`,
        productoId,
        cantidad,
        precioUnitario: producto.precioCompra,
        descuento: 0,
        total: cantidad * producto.precioCompra
      };
    }).filter(Boolean);

    const subtotal = items.reduce((sum, item) => sum + (item?.total || 0), 0);
    const impuestos = subtotal * 0.21;
    const total = subtotal + impuestos;

    const nuevaCompra = {
      numero: generarNumeroCompra(),
      proveedorId: selectedProvider,
      fecha: new Date(),
      estado: 'pendiente' as const,
      items: items.filter(item => item !== null) as any,
      subtotal,
      impuestos,
      descuentos: 0,
      total,
      observaciones: 'Orden de compra generada desde el sistema'
    };

    addCompra(nuevaCompra);
    setSelectedItems({});
    setSelectedProvider('');
    alert('¡Orden de compra creada exitosamente!');
  };

  const handleReceiveOrder = (compraId: string) => {
    const compra = compras.find(c => c.id === compraId);
    if (!compra) return;

    // Actualizar stock de todos los productos
    compra.items.forEach(item => {
      updateStock(item.productoId, item.cantidad, 'entrada', `Recepción orden ${compra.numero}`);
    });

    // Marcar como recibida
    updateCompra({
      ...compra,
      estado: 'recibida',
      fechaEntregaReal: new Date()
    });

    alert('¡Mercancía recibida y stock actualizado!');
  };

  const handleDeleteCompra = (compraId: string) => {
    if (confirm('¿Estás seguro de eliminar esta orden de compra?')) {
      deleteCompra(compraId);
    }
  };

  const totalCompra = Object.entries(selectedItems).reduce((sum, [productId, cantidad]) => {
    const producto = productos.find(p => p.id === productId);
    return sum + (producto ? producto.precioCompra * cantidad : 0);
  }, 0);

  const comprasStats = {
    pendientes: compras.filter(c => c.estado === 'pendiente').length,
    recibidas: compras.filter(c => c.estado === 'recibida').length,
    total: compras.reduce((sum, c) => sum + c.total, 0),
    mesActual: compras.filter(c => {
      const fecha = new Date(c.fecha);
      const hoy = new Date();
      return fecha.getMonth() === hoy.getMonth() && fecha.getFullYear() === hoy.getFullYear();
    }).reduce((sum, c) => sum + c.total, 0)
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center border-b-2 border-gray-300 pb-6">
        <div className="flex items-center justify-center gap-4 mb-4">
          <ShoppingCart className="h-12 w-12 text-gray-600" />
          <h1 className="text-4xl font-bold text-gray-900 font-mono">
            GESTIÓN DE COMPRAS
          </h1>
        </div>
        <p className="text-lg text-gray-600 font-mono">
          Administra compras, proveedores y reposición de stock
        </p>
      </div>

      {/* Estadísticas de Compras */}
      <div className="grid gap-4 md:grid-cols-4">
        <div className="p-4 border-2 border-gray-300 bg-white text-center">
          <div className="text-2xl font-bold text-gray-900 font-mono">
            {comprasStats.pendientes}
          </div>
          <p className="text-gray-600">Órdenes Pendientes</p>
        </div>
        <div className="p-4 border-2 border-gray-300 bg-white text-center">
          <div className="text-2xl font-bold text-gray-900 font-mono">
            {comprasStats.recibidas}
          </div>
          <p className="text-gray-600">Órdenes Recibidas</p>
        </div>
        <div className="p-4 border-2 border-gray-300 bg-white text-center">
          <div className="text-2xl font-bold text-gray-900 font-mono">
            {formatCurrency(comprasStats.total)}
          </div>
          <p className="text-gray-600">Total Histórico</p>
        </div>
        <div className="p-4 border-2 border-gray-300 bg-white text-center">
          <div className="text-2xl font-bold text-gray-900 font-mono">
            {formatCurrency(comprasStats.mesActual)}
          </div>
          <p className="text-gray-600">Este Mes</p>
        </div>
      </div>

      {/* Controles */}
      <div className="flex gap-4">
        <Button onClick={() => setShowHistory(!showHistory)}>
          {showHistory ? 'Ocultar' : 'Ver'} Historial
        </Button>
        <Button onClick={() => setFilterCategory('stock_bajo')} variant="secondary">
          Ver Solo Stock Bajo
        </Button>
        <Button onClick={() => setFilterCategory('todos')} variant="secondary">
          Ver Todos
        </Button>
      </div>

      {/* Nueva Orden de Compra */}
      <Card>
        <h3 className="text-2xl font-bold mb-6 text-center text-gray-900 font-mono">
          NUEVA ORDEN DE COMPRA
        </h3>
        
        {/* Selección de Proveedor */}
        <div className="mb-6">
          <label className="block font-bold mb-2 text-gray-800">
            Proveedor:
          </label>
          <select
            value={selectedProvider}
            onChange={(e) => setSelectedProvider(e.target.value)}
            className="w-full p-3 border-2 border-gray-300 bg-white"
          >
            <option value="">Seleccionar proveedor</option>
            {proveedores.filter(p => p.activo).map((proveedor) => (
              <option key={proveedor.id} value={proveedor.id}>
                {proveedor.nombre}
              </option>
            ))}
          </select>
        </div>

        {/* Búsqueda de Productos */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar productos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 p-3 border-2 border-gray-300"
            />
          </div>
        </div>

        {/* Carrito de Compra */}
        {Object.keys(selectedItems).length > 0 && (
          <div className="mb-6 p-4 border-2 border-gray-400 bg-gray-50">
            <h4 className="font-bold mb-4 text-gray-900">CARRITO DE COMPRA</h4>
            <div className="space-y-3 mb-4">
              {Object.entries(selectedItems).map(([productId, cantidad]) => {
                const producto = productos.find(p => p.id === productId);
                if (!producto) return null;
                
                return (
                  <div key={productId} className="flex items-center justify-between p-3 border border-gray-300 bg-white">
                    <div>
                      <span className="font-bold text-gray-900">{producto.nombre}</span>
                      <span className="text-sm ml-2 text-gray-600">
                        ({formatCurrency(producto.precioCompra)} c/u)
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleRemoveItem(productId)}
                        className="w-8 h-8 border border-gray-400 bg-white text-gray-900 font-bold"
                      >
                        -
                      </button>
                      <span className="font-bold text-lg text-gray-900 min-w-[2rem] text-center">
                        {cantidad}
                      </span>
                      <button
                        onClick={() => handleAddItem(productId)}
                        className="w-8 h-8 border border-gray-400 bg-white text-gray-900 font-bold"
                      >
                        +
                      </button>
                      <span className="font-bold ml-4 text-gray-900 min-w-[5rem] text-right">
                        {formatCurrency(producto.precioCompra * cantidad)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="text-center border-t pt-4 border-gray-300">
              <div className="text-3xl font-bold mb-4 text-gray-900 font-mono">
                TOTAL: {formatCurrency(totalCompra)}
              </div>
              <Button onClick={handleCreateCompra}>
                CREAR ORDEN DE COMPRA
              </Button>
            </div>
          </div>
        )}

        {/* Lista de Productos */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((producto) => {
            const needsRestock = producto.stock <= producto.stockMinimo;
            return (
              <div 
                key={producto.id}
                className={`p-4 border-2 ${needsRestock ? 'border-gray-600 bg-gray-100' : 'border-gray-300 bg-white'}`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <Package className="h-5 w-5 text-gray-600" />
                  <h4 className="font-bold text-gray-900">{producto.nombre}</h4>
                </div>
                <p className="text-sm mb-2 text-gray-600">Código: {producto.codigo}</p>
                <p className="text-sm mb-2 text-gray-600">
                  Stock: {producto.stock} / Mínimo: {producto.stockMinimo}
                </p>
                <p className="font-bold mb-3 text-gray-900">
                  {formatCurrency(producto.precioCompra)}
                </p>
                <div className="flex items-center justify-between">
                  <span className={`px-2 py-1 text-sm font-bold border ${
                    needsRestock ? 'bg-gray-800 text-white border-gray-800' : 'bg-white text-gray-800 border-gray-300'
                  }`}>
                    {needsRestock ? 'REPONER' : 'OK'}
                  </span>
                  <button
                    onClick={() => handleAddItem(producto.id)}
                    className="px-3 py-1 bg-gray-900 text-white border border-gray-900 font-bold"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Historial de Compras */}
      {showHistory && (
        <Card>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-bold text-gray-900 font-mono">
              HISTORIAL DE COMPRAS
            </h3>
            <Button onClick={() => setShowHistory(false)} variant="secondary">
              Ocultar
            </Button>
          </div>
          
          {compras.length === 0 ? (
            <p className="text-center text-lg text-gray-600">
              No hay compras registradas
            </p>
          ) : (
            <div className="space-y-4">
              {compras.map((compra) => {
                const proveedor = getProveedorById(compra.proveedorId);
                return (
                  <div 
                    key={compra.id}
                    className="flex items-center justify-between p-4 border border-gray-300 bg-gray-50"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-4 mb-2">
                        <span className="font-bold text-gray-900">{compra.numero}</span>
                        <span className="text-sm text-gray-600">{formatDate(compra.fecha)}</span>
                        <span className="text-sm text-gray-600">
                          {proveedor?.nombre || 'Proveedor eliminado'}
                        </span>
                      </div>
                      <div className="text-sm text-gray-600">
                        {compra.items.length} productos | {formatCurrency(compra.total)}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-3 py-1 text-sm font-bold border ${
                        compra.estado === 'pendiente' ? 'bg-yellow-100 text-yellow-800 border-yellow-300' :
                        compra.estado === 'recibida' ? 'bg-green-100 text-green-800 border-green-300' :
                        'bg-gray-100 text-gray-800 border-gray-300'
                      }`}>
                        {compra.estado.toUpperCase()}
                      </span>
                      {compra.estado === 'pendiente' && (
                        <Button onClick={() => handleReceiveOrder(compra.id)} variant="secondary">
                          Recibir
                        </Button>
                      )}
                      <Button onClick={() => handleDeleteCompra(compra.id)} variant="danger">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      )}

      {/* Gestión de Proveedores Rápida */}
      <Card>
        <h3 className="text-2xl font-bold mb-6 text-center text-gray-900 font-mono">
          PROVEEDORES ACTIVOS
        </h3>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {proveedores.filter(p => p.activo).map((proveedor) => {
            const productosProveedor = productos.filter(p => p.proveedorId === proveedor.id);
            const comprasProveedor = compras.filter(c => c.proveedorId === proveedor.id);
            const totalComprado = comprasProveedor.reduce((sum, c) => sum + c.total, 0);
            
            return (
              <div key={proveedor.id} className="p-4 border-2 border-gray-300 bg-white">
                <div className="flex items-center gap-2 mb-2">
                  <Building className="h-5 w-5 text-gray-600" />
                  <h4 className="font-bold text-gray-900">{proveedor.nombre}</h4>
                </div>
                <p className="text-sm text-gray-600 mb-2">
                  Contacto: {proveedor.contacto}
                </p>
                <p className="text-sm text-gray-600 mb-2">
                  Teléfono: {proveedor.telefono}
                </p>
                <div className="text-sm text-gray-600 space-y-1">
                  <div>Productos: {productosProveedor.length}</div>
                  <div>Compras: {comprasProveedor.length}</div>
                  <div className="font-bold">Total: {formatCurrency(totalComprado)}</div>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}