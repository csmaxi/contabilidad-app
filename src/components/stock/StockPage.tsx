'use client';

import React, { useState, useMemo } from 'react';
import { useApp } from '@/contexts/AppContext';
import { formatCurrency, formatDate } from '@/lib/storage';
import { Package, AlertTriangle, TrendingUp, TrendingDown, Search, Plus, Edit, BarChart3 } from 'lucide-react';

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

export default function StockPage() {
  const { 
    productos, 
    categorias, 
    movimientosStock,
    updateStock, 
    getCategoriaById,
    addProducto,
    updateProducto,
    deleteProducto
  } = useApp();
  
  const [selectedCategory, setSelectedCategory] = useState<string>('todos');
  const [searchTerm, setSearchTerm] = useState('');
  const [showMovements, setShowMovements] = useState(false);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [newProduct, setNewProduct] = useState({
    codigo: '',
    nombre: '',
    descripcion: '',
    categoriaId: '',
    precioCompra: '',
    precioVenta: '',
    stock: '',
    stockMinimo: '',
    unidadMedida: 'unidad' as const
  });

  // Filtrar productos
  const filteredProducts = useMemo(() => {
    return productos.filter(p => {
      if (!p.activo) return false;
      const matchesSearch = p.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           p.codigo.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'todos' || 
                             (selectedCategory === 'stock_bajo' && p.stock <= p.stockMinimo) ||
                             (selectedCategory === 'agotado' && p.stock === 0) ||
                             p.categoriaId === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [productos, searchTerm, selectedCategory]);

  const handleStockUpdate = (productId: string, tipo: 'entrada' | 'salida') => {
    const cantidadStr = prompt(`Ingresa la cantidad para ${tipo}:`);
    if (!cantidadStr) return;
    
    const cantidad = parseInt(cantidadStr);
    if (isNaN(cantidad) || cantidad <= 0) {
      alert('Ingresa una cantidad válida');
      return;
    }

    const motivo = prompt('Motivo del movimiento:') || `${tipo} manual`;
    updateStock(productId, cantidad, tipo, motivo);
  };

  const handleStockAdjust = (productId: string) => {
    const cantidadStr = prompt('Ingresa el nuevo stock total:');
    if (!cantidadStr) return;
    
    const cantidad = parseInt(cantidadStr);
    if (isNaN(cantidad) || cantidad < 0) {
      alert('Ingresa una cantidad válida');
      return;
    }

    const motivo = prompt('Motivo del ajuste:') || 'Ajuste de inventario';
    updateStock(productId, cantidad, 'ajuste', motivo);
  };

  const handleAddProduct = () => {
    if (!newProduct.codigo || !newProduct.nombre || !newProduct.categoriaId || 
        !newProduct.precioCompra || !newProduct.precioVenta || !newProduct.stock || !newProduct.stockMinimo) {
      alert('Completa todos los campos obligatorios');
      return;
    }

    const productData = {
      codigo: newProduct.codigo,
      nombre: newProduct.nombre,
      descripcion: newProduct.descripcion || undefined,
      categoriaId: newProduct.categoriaId,
      precioCompra: Number(newProduct.precioCompra),
      precioVenta: Number(newProduct.precioVenta),
      margenGanancia: ((Number(newProduct.precioVenta) - Number(newProduct.precioCompra)) / Number(newProduct.precioCompra)) * 100,
      stock: Number(newProduct.stock),
      stockMinimo: Number(newProduct.stockMinimo),
      unidadMedida: newProduct.unidadMedida,
      activo: true
    };

    addProducto(productData);
    setNewProduct({
      codigo: '',
      nombre: '',
      descripcion: '',
      categoriaId: '',
      precioCompra: '',
      precioVenta: '',
      stock: '',
      stockMinimo: '',
      unidadMedida: 'unidad'
    });
    setShowAddProduct(false);
    alert('Producto agregado exitosamente');
  };

  const stockStats = {
    total: productos.filter(p => p.activo).length,
    stockBajo: productos.filter(p => p.activo && p.stock <= p.stockMinimo && p.stock > 0).length,
    agotados: productos.filter(p => p.activo && p.stock === 0).length,
    valorTotal: productos.filter(p => p.activo).reduce((sum, p) => sum + (p.stock * p.precioCompra), 0),
    valorVenta: productos.filter(p => p.activo).reduce((sum, p) => sum + (p.stock * p.precioVenta), 0)
  };

  const recentMovements = movimientosStock.slice(-10).reverse();

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center border-b-2 border-gray-300 pb-6">
        <div className="flex items-center justify-center gap-4 mb-4">
          <Package className="h-12 w-12 text-gray-600" />
          <h1 className="text-4xl font-bold text-gray-900 font-mono">
            CONTROL DE STOCK
          </h1>
        </div>
        <p className="text-lg text-gray-600 font-mono">
          Inventario, movimientos y gestión de productos
        </p>
      </div>

      {/* Estadísticas de Stock */}
      <div className="grid gap-4 md:grid-cols-5">
        <div className="p-4 border-2 border-gray-300 bg-white text-center">
          <Package className="h-8 w-8 mx-auto mb-2 text-gray-600" />
          <div className="text-2xl font-bold text-gray-900 font-mono">{stockStats.total}</div>
          <p className="text-gray-600">Total Productos</p>
        </div>
        <div className="p-4 border-2 border-gray-300 bg-white text-center">
          <AlertTriangle className="h-8 w-8 mx-auto mb-2 text-gray-600" />
          <div className="text-2xl font-bold text-gray-900 font-mono">{stockStats.stockBajo}</div>
          <p className="text-gray-600">Stock Bajo</p>
        </div>
        <div className="p-4 border-2 border-gray-300 bg-white text-center">
          <Package className="h-8 w-8 mx-auto mb-2 text-gray-600" />
          <div className="text-2xl font-bold text-gray-900 font-mono">{stockStats.agotados}</div>
          <p className="text-gray-600">Agotados</p>
        </div>
        <div className="p-4 border-2 border-gray-300 bg-white text-center">
          <TrendingUp className="h-8 w-8 mx-auto mb-2 text-gray-600" />
          <div className="text-xl font-bold text-gray-900 font-mono">
            {formatCurrency(stockStats.valorTotal)}
          </div>
          <p className="text-gray-600">Valor Compra</p>
        </div>
        <div className="p-4 border-2 border-gray-300 bg-white text-center">
          <BarChart3 className="h-8 w-8 mx-auto mb-2 text-gray-600" />
          <div className="text-xl font-bold text-gray-900 font-mono">
            {formatCurrency(stockStats.valorVenta)}
          </div>
          <p className="text-gray-600">Valor Venta</p>
        </div>
      </div>

      {/* Controles */}
      <div className="flex gap-4 flex-wrap">
        <Button onClick={() => setShowAddProduct(!showAddProduct)}>
          {showAddProduct ? 'Cancelar' : 'Agregar'} Producto
        </Button>
        <Button onClick={() => setShowMovements(!showMovements)} variant="secondary">
          {showMovements ? 'Ocultar' : 'Ver'} Movimientos
        </Button>
        <Button onClick={() => setSelectedCategory('stock_bajo')} variant="secondary">
          Solo Stock Bajo
        </Button>
        <Button onClick={() => setSelectedCategory('agotado')} variant="secondary">
          Solo Agotados
        </Button>
        <Button onClick={() => setSelectedCategory('todos')} variant="secondary">
          Todos
        </Button>
      </div>

      {/* Agregar Producto */}
      {showAddProduct && (
        <Card className="border-gray-400">
          <h3 className="text-xl font-bold mb-4 text-gray-900 font-mono">
            AGREGAR NUEVO PRODUCTO
          </h3>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="block font-bold mb-1 text-gray-800">Código:</label>
              <input
                type="text"
                value={newProduct.codigo}
                onChange={(e) => setNewProduct(prev => ({ ...prev, codigo: e.target.value }))}
                className="w-full p-2 border-2 border-gray-300"
                placeholder="Ej: MART001"
              />
            </div>
            <div>
              <label className="block font-bold mb-1 text-gray-800">Nombre:</label>
              <input
                type="text"
                value={newProduct.nombre}
                onChange={(e) => setNewProduct(prev => ({ ...prev, nombre: e.target.value }))}
                className="w-full p-2 border-2 border-gray-300"
                placeholder="Nombre del producto"
              />
            </div>
            <div>
              <label className="block font-bold mb-1 text-gray-800">Categoría:</label>
              <select
                value={newProduct.categoriaId}
                onChange={(e) => setNewProduct(prev => ({ ...prev, categoriaId: e.target.value }))}
                className="w-full p-2 border-2 border-gray-300"
              >
                <option value="">Seleccionar categoría</option>
                {categorias.filter(c => c.activa).map((categoria) => (
                  <option key={categoria.id} value={categoria.id}>
                    {categoria.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold mb-1 text-gray-800">Precio Compra:</label>
              <input
                type="number"
                step="0.01"
                value={newProduct.precioCompra}
                onChange={(e) => setNewProduct(prev => ({ ...prev, precioCompra: e.target.value }))}
                className="w-full p-2 border-2 border-gray-300"
                placeholder="0.00"
              />
            </div>
            <div>
              <label className="block font-bold mb-1 text-gray-800">Precio Venta:</label>
              <input
                type="number"
                step="0.01"
                value={newProduct.precioVenta}
                onChange={(e) => setNewProduct(prev => ({ ...prev, precioVenta: e.target.value }))}
                className="w-full p-2 border-2 border-gray-300"
                placeholder="0.00"
              />
            </div>
            <div>
              <label className="block font-bold mb-1 text-gray-800">Stock Inicial:</label>
              <input
                type="number"
                value={newProduct.stock}
                onChange={(e) => setNewProduct(prev => ({ ...prev, stock: e.target.value }))}
                className="w-full p-2 border-2 border-gray-300"
                placeholder="0"
              />
            </div>
            <div>
              <label className="block font-bold mb-1 text-gray-800">Stock Mínimo:</label>
              <input
                type="number"
                value={newProduct.stockMinimo}
                onChange={(e) => setNewProduct(prev => ({ ...prev, stockMinimo: e.target.value }))}
                className="w-full p-2 border-2 border-gray-300"
                placeholder="0"
              />
            </div>
            <div>
              <label className="block font-bold mb-1 text-gray-800">Unidad:</label>
              <select
                value={newProduct.unidadMedida}
                onChange={(e) => setNewProduct(prev => ({ ...prev, unidadMedida: e.target.value as any }))}
                className="w-full p-2 border-2 border-gray-300"
              >
                <option value="unidad">Unidad</option>
                <option value="metro">Metro</option>
                <option value="kilo">Kilogramo</option>
                <option value="litro">Litro</option>
                <option value="caja">Caja</option>
                <option value="paquete">Paquete</option>
              </select>
            </div>
          </div>
          <div className="mt-4 text-center">
            <Button onClick={handleAddProduct}>
              AGREGAR PRODUCTO
            </Button>
          </div>
        </Card>
      )}

      {/* Búsqueda y Filtros */}
      <Card>
        <div className="flex gap-4 mb-4">
          <div className="flex-1">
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
        </div>
        
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedCategory('todos')}
            className={`px-4 py-2 border-2 font-bold ${
              selectedCategory === 'todos' ? 'bg-gray-900 text-white border-gray-900' : 'bg-white text-gray-900 border-gray-300'
            }`}
          >
            Todos ({stockStats.total})
          </button>
          <button
            onClick={() => setSelectedCategory('stock_bajo')}
            className={`px-4 py-2 border-2 font-bold ${
              selectedCategory === 'stock_bajo' ? 'bg-gray-900 text-white border-gray-900' : 'bg-white text-gray-900 border-gray-300'
            }`}
          >
            Stock Bajo ({stockStats.stockBajo})
          </button>
          <button
            onClick={() => setSelectedCategory('agotado')}
            className={`px-4 py-2 border-2 font-bold ${
              selectedCategory === 'agotado' ? 'bg-gray-900 text-white border-gray-900' : 'bg-white text-gray-900 border-gray-300'
            }`}
          >
            Agotados ({stockStats.agotados})
          </button>
          {categorias.filter(c => c.activa).map((categoria) => (
            <button
              key={categoria.id}
              onClick={() => setSelectedCategory(categoria.id)}
              className={`px-4 py-2 border-2 font-bold ${
                selectedCategory === categoria.id ? 'bg-gray-900 text-white border-gray-900' : 'bg-white text-gray-900 border-gray-300'
              }`}
            >
              {categoria.nombre}
            </button>
          ))}
        </div>
      </Card>

      {/* Lista de Productos */}
      <Card>
        <h3 className="text-2xl font-bold mb-6 text-center text-gray-900 font-mono">
          INVENTARIO DE PRODUCTOS
        </h3>
        {filteredProducts.length === 0 ? (
          <p className="text-center text-lg text-gray-600">
            No hay productos en esta categoría
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-gray-300">
                  <th className="text-left py-3 px-2 font-bold text-gray-800">Producto</th>
                  <th className="text-left py-3 px-2 font-bold text-gray-800">Código</th>
                  <th className="text-center py-3 px-2 font-bold text-gray-800">Stock</th>
                  <th className="text-right py-3 px-2 font-bold text-gray-800">P. Compra</th>
                  <th className="text-right py-3 px-2 font-bold text-gray-800">P. Venta</th>
                  <th className="text-center py-3 px-2 font-bold text-gray-800">Estado</th>
                  <th className="text-center py-3 px-2 font-bold text-gray-800">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((producto) => {
                  const categoria = getCategoriaById(producto.categoriaId);
                  const stockStatus = producto.stock === 0 ? 'agotado' : 
                                    producto.stock <= producto.stockMinimo ? 'bajo' : 'normal';
                  
                  return (
                    <tr key={producto.id} className="border-b border-gray-200 hover:bg-gray-50">
                      <td className="py-3 px-2">
                        <div>
                          <p className="font-bold text-gray-900">{producto.nombre}</p>
                          <p className="text-sm text-gray-600">{categoria?.nombre || 'Sin categoría'}</p>
                        </div>
                      </td>
                      <td className="py-3 px-2 font-mono text-sm text-gray-600">
                        {producto.codigo}
                      </td>
                      <td className="py-3 px-2 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <span className="font-bold text-gray-900">{producto.stock}</span>
                          {producto.stock <= producto.stockMinimo && (
                            <AlertTriangle className="h-4 w-4 text-gray-600" />
                          )}
                        </div>
                        <p className="text-xs text-gray-500">Min: {producto.stockMinimo}</p>
                      </td>
                      <td className="py-3 px-2 text-right font-mono text-gray-900">
                        {formatCurrency(producto.precioCompra)}
                      </td>
                      <td className="py-3 px-2 text-right font-mono font-bold text-gray-900">
                        {formatCurrency(producto.precioVenta)}
                      </td>
                      <td className="py-3 px-2 text-center">
                        <span className={`px-2 py-1 text-xs font-bold border ${
                          stockStatus === 'agotado' ? 'bg-gray-800 text-white border-gray-800' :
                          stockStatus === 'bajo' ? 'bg-gray-600 text-white border-gray-600' :
                          'bg-white text-gray-800 border-gray-300'
                        }`}>
                          {stockStatus === 'agotado' ? 'AGOTADO' :
                           stockStatus === 'bajo' ? 'BAJO' : 'OK'}
                        </span>
                      </td>
                      <td className="py-3 px-2">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => handleStockUpdate(producto.id, 'entrada')}
                            className="p-1 bg-gray-900 text-white border border-gray-900"
                            title="Entrada"
                          >
                            <TrendingUp className="h-3 w-3" />
                          </button>
                          <button
                            onClick={() => handleStockUpdate(producto.id, 'salida')}
                            className="p-1 bg-gray-600 text-white border border-gray-600"
                            title="Salida"
                          >
                            <TrendingDown className="h-3 w-3" />
                          </button>
                          <button
                            onClick={() => handleStockAdjust(producto.id)}
                            className="p-1 bg-white text-gray-900 border border-gray-300"
                            title="Ajustar"
                          >
                            <Edit className="h-3 w-3" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Movimientos de Stock */}
      {showMovements && (
        <Card>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-bold text-gray-900 font-mono">
              ÚLTIMOS MOVIMIENTOS
            </h3>
            <Button onClick={() => setShowMovements(false)} variant="secondary">
              Ocultar
            </Button>
          </div>
          
          {recentMovements.length === 0 ? (
            <p className="text-center text-lg text-gray-600">
              No hay movimientos registrados
            </p>
          ) : (
            <div className="space-y-3">
              {recentMovements.map((movimiento) => {
                const producto = productos.find(p => p.id === movimiento.productoId);
                return (
                  <div 
                    key={movimiento.id}
                    className="flex items-center justify-between p-3 border border-gray-300 bg-gray-50"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-3 h-3 rounded-full ${
                        movimiento.tipo === 'entrada' ? 'bg-green-500' :
                        movimiento.tipo === 'salida' ? 'bg-red-500' : 'bg-blue-500'
                      }`} />
                      <div>
                        <span className="font-bold text-gray-900">
                          {producto?.nombre || 'Producto eliminado'}
                        </span>
                        <p className="text-sm text-gray-600">
                          {movimiento.motivo} | {formatDate(movimiento.fecha)}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`font-bold ${
                        movimiento.tipo === 'entrada' ? 'text-green-600' :
                        movimiento.tipo === 'salida' ? 'text-red-600' : 'text-blue-600'
                      }`}>
                        {movimiento.tipo === 'entrada' ? '+' : 
                         movimiento.tipo === 'salida' ? '-' : '='}{movimiento.cantidad}
                      </div>
                      <p className="text-sm text-gray-600">
                        {movimiento.cantidadAnterior} → {movimiento.cantidadNueva}
                      </p>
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