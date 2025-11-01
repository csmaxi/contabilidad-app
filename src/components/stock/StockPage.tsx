'use client';

import React, { useState, useMemo } from 'react';
import { useApp } from '@/contexts/AppContext';
import { formatCurrency, formatDate } from '@/lib/storage';
import { Package, AlertTriangle, TrendingUp, TrendingDown, Search, Plus, Edit, BarChart3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';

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

  const recentMovements = movimientosStock.slice(-10).reverse();

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="pb-6 border-b border-border">
        <div className="flex items-center justify-between gap-3 mb-2">
          <div>
            <h1 className="text-3xl font-semibold text-foreground">
              Stock (Inventario)
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Controla existencias sin necesidad de sistemas complejos
            </p>
          </div>
          <Button onClick={() => setShowAddProduct(!showAddProduct)} size="lg" className="bg-primary hover:bg-primary/90">
            <Plus className="h-5 w-5 mr-2" />
            Agregar Producto
          </Button>
        </div>
      </div>

      {/* Controles */}
      <div className="flex gap-3 flex-wrap">
        <Button onClick={() => setShowAddProduct(!showAddProduct)}>
          {showAddProduct ? 'Cancelar' : 'Agregar'} Producto
        </Button>
        <Button onClick={() => setShowMovements(!showMovements)} variant="outline">
          {showMovements ? 'Ocultar' : 'Ver'} Movimientos
        </Button>
        <Button onClick={() => setSelectedCategory('stock_bajo')} variant="outline">
          Solo Stock Bajo
        </Button>
        <Button onClick={() => setSelectedCategory('agotado')} variant="outline">
          Solo Agotados
        </Button>
        <Button onClick={() => setSelectedCategory('todos')} variant="outline">
          Todos
        </Button>
      </div>

      {/* Agregar Producto */}
      {showAddProduct && (
        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle>Agregar Nuevo Producto</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Código</Label>
                <Input
                  type="text"
                  value={newProduct.codigo}
                  onChange={(e) => setNewProduct(prev => ({ ...prev, codigo: e.target.value }))}
                  placeholder="Ej: MART001"
                />
              </div>
              <div className="space-y-2">
                <Label>Nombre</Label>
                <Input
                  type="text"
                  value={newProduct.nombre}
                  onChange={(e) => setNewProduct(prev => ({ ...prev, nombre: e.target.value }))}
                  placeholder="Nombre del producto"
                />
              </div>
              <div className="space-y-2">
                <Label>Categoría</Label>
                <select
                  value={newProduct.categoriaId}
                  onChange={(e) => setNewProduct(prev => ({ ...prev, categoriaId: e.target.value }))}
                  className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-soft transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                >
                  <option value="">Seleccionar categoría</option>
                  {categorias.filter(c => c.activa).map((categoria) => (
                    <option key={categoria.id} value={categoria.id}>
                      {categoria.nombre}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label>Precio Compra</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={newProduct.precioCompra}
                  onChange={(e) => setNewProduct(prev => ({ ...prev, precioCompra: e.target.value }))}
                  placeholder="0.00"
                />
              </div>
              <div className="space-y-2">
                <Label>Precio Venta</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={newProduct.precioVenta}
                  onChange={(e) => setNewProduct(prev => ({ ...prev, precioVenta: e.target.value }))}
                  placeholder="0.00"
                />
              </div>
              <div className="space-y-2">
                <Label>Stock Inicial</Label>
                <Input
                  type="number"
                  value={newProduct.stock}
                  onChange={(e) => setNewProduct(prev => ({ ...prev, stock: e.target.value }))}
                  placeholder="0"
                />
              </div>
              <div className="space-y-2">
                <Label>Stock Mínimo</Label>
                <Input
                  type="number"
                  value={newProduct.stockMinimo}
                  onChange={(e) => setNewProduct(prev => ({ ...prev, stockMinimo: e.target.value }))}
                  placeholder="0"
                />
              </div>
              <div className="space-y-2">
                <Label>Unidad</Label>
                <select
                  value={newProduct.unidadMedida}
                  onChange={(e) => setNewProduct(prev => ({ ...prev, unidadMedida: e.target.value as any }))}
                  className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-soft transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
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
            <div className="mt-6 text-center">
              <Button onClick={handleAddProduct} size="lg">
                Agregar Producto
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Búsqueda y Filtros */}
      <Card>
        <CardContent className="p-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Buscar productos</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                <Input
                  type="text"
                  placeholder="Buscar productos..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <div className="flex flex-wrap gap-2">
              <Button
                onClick={() => setSelectedCategory('todos')}
                variant={selectedCategory === 'todos' ? 'default' : 'outline'}
                size="sm"
              >
                Todos ({productos.filter(p => p.activo).length})
              </Button>
              <Button
                onClick={() => setSelectedCategory('stock_bajo')}
                variant={selectedCategory === 'stock_bajo' ? 'default' : 'outline'}
                size="sm"
              >
                Stock Bajo ({productos.filter(p => p.activo && p.stock <= p.stockMinimo && p.stock > 0).length})
              </Button>
              <Button
                onClick={() => setSelectedCategory('agotado')}
                variant={selectedCategory === 'agotado' ? 'default' : 'outline'}
                size="sm"
              >
                Agotados ({productos.filter(p => p.activo && p.stock === 0).length})
              </Button>
              {categorias.filter(c => c.activa).map((categoria) => (
                <Button
                  key={categoria.id}
                  onClick={() => setSelectedCategory(categoria.id)}
                  variant={selectedCategory === categoria.id ? 'default' : 'outline'}
                  size="sm"
                >
                  {categoria.nombre}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Lista de Productos */}
      <Card>
        <CardHeader>
          <CardTitle>Inventario de Productos</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredProducts.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-4">
                No hay productos en esta categoría
              </p>
              <Button onClick={() => setShowAddProduct(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Agregar Primer Producto
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Código</TableHead>
                    <TableHead>Descripción</TableHead>
                    <TableHead className="text-center">Stock Actual</TableHead>
                    <TableHead className="text-right">Precio Compra</TableHead>
                    <TableHead className="text-right">Precio Venta</TableHead>
                    <TableHead className="text-center">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProducts.map((producto) => {
                    const stockStatus = producto.stock === 0 ? 'agotado' : 
                                      producto.stock <= producto.stockMinimo ? 'bajo' : 'normal';
                    
                    return (
                      <TableRow key={producto.id} className="hover:bg-muted/50">
                        <TableCell className="font-mono text-sm text-muted-foreground">
                          {producto.codigo}
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium text-foreground">{producto.nombre}</p>
                            {producto.descripcion && (
                              <p className="text-sm text-muted-foreground">{producto.descripcion}</p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          <div className="flex items-center justify-center gap-1">
                            <span className="font-semibold text-foreground">{producto.stock}</span>
                            {producto.stock <= producto.stockMinimo && (
                              <AlertTriangle className="h-4 w-4 text-amber-600" />
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-right font-mono text-foreground">
                          {formatCurrency(producto.precioCompra)}
                        </TableCell>
                        <TableCell className="text-right font-mono font-semibold text-foreground">
                          {formatCurrency(producto.precioVenta)}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center justify-center gap-1">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleStockAdjust(producto.id)}
                              title="Ajustar stock manualmente"
                            >
                              <Edit className="h-4 w-4 mr-1" />
                              Ajustar
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => {
                                const movimientosProducto = movimientosStock.filter(m => m.productoId === producto.id);
                                alert(`Movimientos: ${movimientosProducto.length}\nÚltimo: ${movimientosProducto.length > 0 ? formatDate(movimientosProducto[movimientosProducto.length - 1].fecha) : 'N/A'}`);
                              }}
                              title="Ver movimientos"
                            >
                              <BarChart3 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Movimientos de Stock */}
      {showMovements && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Últimos Movimientos</CardTitle>
            <Button onClick={() => setShowMovements(false)} variant="outline" size="sm">
              Ocultar
            </Button>
          </CardHeader>
          <CardContent>
            {recentMovements.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                No hay movimientos registrados
              </p>
            ) : (
              <div className="space-y-3">
                {recentMovements.map((movimiento) => {
                  const producto = productos.find(p => p.id === movimiento.productoId);
                  return (
                    <div 
                      key={movimiento.id}
                      className="flex items-center justify-between p-4 rounded-lg border border-border bg-card hover:shadow-soft transition-shadow"
                    >
                      <div className="flex items-center gap-4">
                        <div className={cn(
                          "w-3 h-3 rounded-full",
                          movimiento.tipo === 'entrada' ? 'bg-green-500' :
                          movimiento.tipo === 'salida' ? 'bg-red-500' : 'bg-blue-500'
                        )} />
                        <div>
                          <span className="font-medium text-foreground">
                            {producto?.nombre || 'Producto eliminado'}
                          </span>
                          <p className="text-sm text-muted-foreground">
                            {movimiento.motivo} | {formatDate(movimiento.fecha)}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={cn(
                          "font-semibold",
                          movimiento.tipo === 'entrada' ? 'text-green-600' :
                          movimiento.tipo === 'salida' ? 'text-red-600' : 'text-blue-600'
                        )}>
                          {movimiento.tipo === 'entrada' ? '+' : 
                           movimiento.tipo === 'salida' ? '-' : '='}{movimiento.cantidad}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {movimiento.cantidadAnterior} → {movimiento.cantidadNueva}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
