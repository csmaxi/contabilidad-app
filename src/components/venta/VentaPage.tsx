'use client';

import React, { useState, useMemo } from 'react';
import { useApp } from '@/contexts/AppContext';
import { formatCurrency, formatDate } from '@/lib/storage';
import { ShoppingBag, Plus, Package, Search, Users, Trash2, Eye, CreditCard } from 'lucide-react';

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

export default function VentaPage() {
  const { 
    productos, 
    clientes, 
    ventas, 
    addVenta, 
    deleteVenta,
    generarNumeroVenta,
    getClienteById 
  } = useApp();
  
  const [selectedItems, setSelectedItems] = useState<{[key: string]: number}>({});
  const [selectedClient, setSelectedClient] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<'efectivo' | 'tarjeta' | 'transferencia' | 'cuenta_corriente'>('efectivo');
  const [searchTerm, setSearchTerm] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const [discount, setDiscount] = useState<number>(0);

  // Filtrar productos con stock
  const availableProducts = useMemo(() => {
    return productos.filter(p => {
      if (!p.activo || p.stock <= 0) return false;
      const matchesSearch = p.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           p.codigo.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesSearch;
    });
  }, [productos, searchTerm]);

  const handleAddItem = (productId: string) => {
    const producto = productos.find(p => p.id === productId);
    if (!producto || producto.stock <= 0) {
      alert('Producto sin stock disponible');
      return;
    }
    
    const currentQuantity = selectedItems[productId] || 0;
    if (currentQuantity >= producto.stock) {
      alert('No hay suficiente stock disponible');
      return;
    }

    setSelectedItems(prev => ({
      ...prev,
      [productId]: currentQuantity + 1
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

  const handleCreateVenta = () => {
    if (Object.keys(selectedItems).length === 0) {
      alert('Selecciona al menos un producto para vender');
      return;
    }

    // Crear items de la venta
    const items = Object.entries(selectedItems).map(([productId, cantidad]) => {
      const producto = productos.find(p => p.id === productId);
      if (!producto) return null;
      
      return {
        id: `item-${Date.now()}-${productId}`,
        productoId,
        cantidad,
        precioUnitario: producto.precioVenta,
        descuento: 0,
        total: cantidad * producto.precioVenta
      };
    }).filter(Boolean);

    const subtotal = items.reduce((sum, item) => sum + (item?.total || 0), 0);
    const descuentoTotal = (subtotal * discount) / 100;
    const subtotalConDescuento = subtotal - descuentoTotal;
    const impuestos = subtotalConDescuento * 0.21;
    const total = subtotalConDescuento + impuestos;

    const nuevaVenta = {
      numero: generarNumeroVenta(),
      clienteId: selectedClient || undefined,
      fecha: new Date(),
      items: items.filter(item => item !== null) as any,
      subtotal,
      descuentos: descuentoTotal,
      impuestos,
      total,
      metodoPago: paymentMethod,
      estado: 'completada' as const,
      observaciones: `Venta realizada - ${paymentMethod}`
    };

    addVenta(nuevaVenta);
    setSelectedItems({});
    setSelectedClient('');
    setDiscount(0);
    alert('¡Venta registrada exitosamente!');
  };

  const handleDeleteVenta = (ventaId: string) => {
    if (confirm('¿Estás seguro de eliminar esta venta? (No se restaurará el stock)')) {
      deleteVenta(ventaId);
    }
  };

  const subtotal = Object.entries(selectedItems).reduce((sum, [productId, cantidad]) => {
    const producto = productos.find(p => p.id === productId);
    return sum + (producto ? producto.precioVenta * cantidad : 0);
  }, 0);

  const descuentoTotal = (subtotal * discount) / 100;
  const subtotalConDescuento = subtotal - descuentoTotal;
  const impuestos = subtotalConDescuento * 0.21;
  const totalVenta = subtotalConDescuento + impuestos;

  const ventasStats = {
    hoy: ventas.filter(v => {
      const fecha = new Date(v.fecha);
      const hoy = new Date();
      return fecha.toDateString() === hoy.toDateString();
    }).reduce((sum, v) => sum + v.total, 0),
    mes: ventas.filter(v => {
      const fecha = new Date(v.fecha);
      const hoy = new Date();
      return fecha.getMonth() === hoy.getMonth() && fecha.getFullYear() === hoy.getFullYear();
    }).reduce((sum, v) => sum + v.total, 0),
    total: ventas.reduce((sum, v) => sum + v.total, 0),
    cantidad: ventas.length
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center border-b-2 border-gray-300 pb-6">
        <div className="flex items-center justify-center gap-4 mb-4">
          <ShoppingBag className="h-12 w-12 text-gray-600" />
          <h1 className="text-4xl font-bold text-gray-900 font-mono">
            GESTIÓN DE VENTAS
          </h1>
        </div>
        <p className="text-lg text-gray-600 font-mono">
          Punto de venta, clientes y control de ingresos
        </p>
      </div>

      {/* Estadísticas de Ventas */}
      <div className="grid gap-4 md:grid-cols-4">
        <div className="p-4 border-2 border-gray-300 bg-white text-center">
          <div className="text-2xl font-bold text-gray-900 font-mono">
            {formatCurrency(ventasStats.hoy)}
          </div>
          <p className="text-gray-600">Ventas Hoy</p>
        </div>
        <div className="p-4 border-2 border-gray-300 bg-white text-center">
          <div className="text-2xl font-bold text-gray-900 font-mono">
            {formatCurrency(ventasStats.mes)}
          </div>
          <p className="text-gray-600">Ventas del Mes</p>
        </div>
        <div className="p-4 border-2 border-gray-300 bg-white text-center">
          <div className="text-2xl font-bold text-gray-900 font-mono">
            {ventasStats.cantidad}
          </div>
          <p className="text-gray-600">Total Ventas</p>
        </div>
        <div className="p-4 border-2 border-gray-300 bg-white text-center">
          <div className="text-2xl font-bold text-gray-900 font-mono">
            {ventasStats.cantidad > 0 ? formatCurrency(ventasStats.total / ventasStats.cantidad) : '$0'}
          </div>
          <p className="text-gray-600">Ticket Promedio</p>
        </div>
      </div>

      {/* Controles */}
      <div className="flex gap-4">
        <Button onClick={() => setShowHistory(!showHistory)}>
          {showHistory ? 'Ocultar' : 'Ver'} Historial de Ventas
        </Button>
        <Button onClick={() => setSelectedItems({})} variant="secondary">
          Limpiar Carrito
        </Button>
      </div>

      {/* Punto de Venta */}
      <Card>
        <h3 className="text-2xl font-bold mb-6 text-center text-gray-900 font-mono">
          PUNTO DE VENTA
        </h3>
        
        {/* Configuración de Venta */}
        <div className="grid gap-4 md:grid-cols-3 mb-6">
          <div>
            <label className="block font-bold mb-2 text-gray-800">Cliente (Opcional):</label>
            <select
              value={selectedClient}
              onChange={(e) => setSelectedClient(e.target.value)}
              className="w-full p-3 border-2 border-gray-300 bg-white"
            >
              <option value="">Cliente ocasional</option>
              {clientes.filter(c => c.activo).map((cliente) => (
                <option key={cliente.id} value={cliente.id}>
                  {cliente.nombre}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block font-bold mb-2 text-gray-800">Método de Pago:</label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value as any)}
              className="w-full p-3 border-2 border-gray-300 bg-white"
            >
              <option value="efectivo">Efectivo</option>
              <option value="tarjeta">Tarjeta</option>
              <option value="transferencia">Transferencia</option>
              <option value="cuenta_corriente">Cuenta Corriente</option>
            </select>
          </div>
          
          <div>
            <label className="block font-bold mb-2 text-gray-800">Descuento (%):</label>
            <input
              type="number"
              min="0"
              max="100"
              value={discount}
              onChange={(e) => setDiscount(Number(e.target.value))}
              className="w-full p-3 border-2 border-gray-300 bg-white"
              placeholder="0"
            />
          </div>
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

        {/* Carrito de Venta */}
        {Object.keys(selectedItems).length > 0 && (
          <div className="mb-6 p-4 border-2 border-gray-400 bg-gray-50">
            <h4 className="font-bold mb-4 text-gray-900">CARRITO DE VENTA</h4>
            <div className="space-y-3 mb-4">
              {Object.entries(selectedItems).map(([productId, cantidad]) => {
                const producto = productos.find(p => p.id === productId);
                if (!producto) return null;
                
                return (
                  <div key={productId} className="flex items-center justify-between p-3 border border-gray-300 bg-white">
                    <div>
                      <span className="font-bold text-gray-900">{producto.nombre}</span>
                      <span className="text-sm ml-2 text-gray-600">
                        ({formatCurrency(producto.precioVenta)} c/u)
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
                        {formatCurrency(producto.precioVenta * cantidad)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
            
            {/* Resumen de Venta */}
            <div className="border-t pt-4 border-gray-300 space-y-2">
              <div className="flex justify-between text-lg">
                <span className="text-gray-700">Subtotal:</span>
                <span className="font-bold text-gray-900 font-mono">{formatCurrency(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-lg">
                  <span className="text-gray-700">Descuento ({discount}%):</span>
                  <span className="font-bold text-gray-900 font-mono">-{formatCurrency(descuentoTotal)}</span>
                </div>
              )}
              <div className="flex justify-between text-lg">
                <span className="text-gray-700">IVA (21%):</span>
                <span className="font-bold text-gray-900 font-mono">{formatCurrency(impuestos)}</span>
              </div>
              <div className="flex justify-between text-2xl border-t pt-2 border-gray-300">
                <span className="font-bold text-gray-900">TOTAL:</span>
                <span className="font-bold text-gray-900 font-mono">{formatCurrency(totalVenta)}</span>
              </div>
            </div>
            
            <div className="text-center mt-6">
              <Button onClick={handleCreateVenta}>
                REGISTRAR VENTA
              </Button>
            </div>
          </div>
        )}

        {/* Lista de Productos Disponibles */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {availableProducts.map((producto) => (
            <div key={producto.id} className="p-4 border-2 border-gray-300 bg-white">
              <div className="flex items-center gap-2 mb-2">
                <Package className="h-5 w-5 text-gray-600" />
                <h4 className="font-bold text-gray-900">{producto.nombre}</h4>
              </div>
              <p className="text-sm mb-2 text-gray-600">Código: {producto.codigo}</p>
              <p className="text-sm mb-2 text-gray-600">Stock: {producto.stock}</p>
              <p className="font-bold text-xl mb-3 text-gray-900 font-mono">
                {formatCurrency(producto.precioVenta)}
              </p>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">
                  Margen: {producto.margenGanancia.toFixed(1)}%
                </span>
                <button
                  onClick={() => handleAddItem(producto.id)}
                  className="px-3 py-1 bg-gray-900 text-white border border-gray-900 font-bold"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Gestión de Clientes */}
      <Card>
        <h3 className="text-2xl font-bold mb-6 text-center text-gray-900 font-mono">
          CLIENTES REGISTRADOS
        </h3>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {clientes.filter(c => c.activo).map((cliente) => {
            const ventasCliente = ventas.filter(v => v.clienteId === cliente.id);
            const totalComprado = ventasCliente.reduce((sum, v) => sum + v.total, 0);
            
            return (
              <div key={cliente.id} className="p-4 border-2 border-gray-300 bg-white">
                <div className="flex items-center gap-2 mb-2">
                  <Users className="h-5 w-5 text-gray-600" />
                  <h4 className="font-bold text-gray-900">{cliente.nombre}</h4>
                </div>
                <p className="text-sm text-gray-600 mb-1">{cliente.email}</p>
                <p className="text-sm text-gray-600 mb-2">{cliente.telefono}</p>
                <div className="text-sm text-gray-600 space-y-1">
                  <div>Compras: {ventasCliente.length}</div>
                  <div className="font-bold">Total: {formatCurrency(totalComprado)}</div>
                </div>
                <button
                  onClick={() => setSelectedClient(cliente.id)}
                  className="mt-2 w-full px-3 py-1 bg-gray-900 text-white border border-gray-900 text-sm"
                >
                  Seleccionar
                </button>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Historial de Ventas */}
      {showHistory && (
        <Card>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-bold text-gray-900 font-mono">
              HISTORIAL DE VENTAS
            </h3>
            <Button onClick={() => setShowHistory(false)} variant="secondary">
              Ocultar
            </Button>
          </div>
          
          {ventas.length === 0 ? (
            <p className="text-center text-lg text-gray-600">
              No hay ventas registradas
            </p>
          ) : (
            <div className="space-y-4">
              {ventas.slice().reverse().map((venta) => {
                const cliente = venta.clienteId ? getClienteById(venta.clienteId) : null;
                return (
                  <div 
                    key={venta.id}
                    className="flex items-center justify-between p-4 border border-gray-300 bg-gray-50"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-4 mb-2">
                        <span className="font-bold text-gray-900">{venta.numero}</span>
                        <span className="text-sm text-gray-600">{formatDate(venta.fecha)}</span>
                        <CreditCard className="h-4 w-4 text-gray-600" />
                        <span className="text-sm text-gray-600">{venta.metodoPago}</span>
                      </div>
                      <div className="text-sm text-gray-600">
                        {cliente ? `Cliente: ${cliente.nombre}` : 'Cliente ocasional'} | 
                        {venta.items.length} productos | {formatCurrency(venta.total)}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="secondary">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button onClick={() => handleDeleteVenta(venta.id)} variant="danger">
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
    </div>
  );
}