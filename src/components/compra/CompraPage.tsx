'use client';

import React, { useState, useMemo } from 'react';
import { useApp } from '@/contexts/AppContext';
import { formatCurrency, formatDate } from '@/lib/storage';
import { ShoppingCart, Plus, Package, Building, Search, Edit, Trash2, Eye, Minus, Download, CheckCircle, XCircle, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';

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
  const [showNewCompra, setShowNewCompra] = useState(false);
  const [showHistory, setShowHistory] = useState(true);
  const [editingCompra, setEditingCompra] = useState<string | null>(null);
  const [fechaCompra, setFechaCompra] = useState(new Date().toISOString().split('T')[0]);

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
        productoId: productId,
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
      fecha: new Date(fechaCompra),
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
    setFechaCompra(new Date().toISOString().split('T')[0]);
    setShowNewCompra(false);
    alert('¡Compra registrada exitosamente!');
  };

  const handleMarkAsPaid = (compraId: string) => {
    const compra = compras.find(c => c.id === compraId);
    if (!compra) return;
    
    updateCompra({
      ...compra,
      estado: 'recibida' as const
    });
    
    // Actualizar stock automáticamente
    compra.items.forEach(item => {
      updateStock(item.productoId, item.cantidad, 'entrada', `Compra ${compra.numero}`);
    });
    
    alert('Compra marcada como pagada y stock actualizado');
  };

  const handleDownloadComprobante = (compraId: string) => {
    const compra = compras.find(c => c.id === compraId);
    if (!compra) return;
    
    // Simular descarga de PDF
    const proveedor = getProveedorById(compra.proveedorId);
    const contenido = `
COMPROBANTE DE COMPRA
Número: ${compra.numero}
Fecha: ${formatDate(compra.fecha)}
Proveedor: ${proveedor?.nombre || 'N/A'}

Items:
${compra.items.map(item => {
  const producto = productos.find(p => p.id === item.productoId);
  return `- ${producto?.nombre || 'Producto'} x${item.cantidad} = ${formatCurrency(item.total)}`;
}).join('\n')}

Subtotal: ${formatCurrency(compra.subtotal)}
IVA (21%): ${formatCurrency(compra.impuestos)}
Total: ${formatCurrency(compra.total)}
    `;
    
    const blob = new Blob([contenido], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `compra-${compra.numero}.txt`;
    a.click();
    URL.revokeObjectURL(url);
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

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="pb-6 border-b border-border">
        <div className="flex items-center justify-between gap-3 mb-2">
          <div>
            <h1 className="text-3xl font-semibold text-foreground">
              Compras
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Registra y controla lo que compras (productos, servicios, insumos)
            </p>
          </div>
          <Button onClick={() => setShowNewCompra(!showNewCompra)} size="lg" className="bg-primary hover:bg-primary/90">
            <Plus className="h-5 w-5 mr-2" />
            Nueva Compra
          </Button>
        </div>
      </div>

      {/* Listado de Compras */}
      {showHistory && (
        <Card>
          <CardHeader>
            <CardTitle>Listado de Compras</CardTitle>
          </CardHeader>
          <CardContent>
            {compras.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground mb-4">
                  No hay compras registradas aún
                </p>
                <Button onClick={() => setShowNewCompra(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Crear Primera Compra
                </Button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Fecha</TableHead>
                      <TableHead>Proveedor</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                      <TableHead className="text-center">Estado</TableHead>
                      <TableHead className="text-center">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {compras.slice().reverse().map((compra) => {
                      const proveedor = getProveedorById(compra.proveedorId);
                      const isPaid = compra.estado === 'recibida';
                      return (
                        <TableRow key={compra.id} className="hover:bg-muted/50">
                          <TableCell className="font-medium">
                            {formatDate(compra.fecha)}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Building className="h-4 w-4 text-muted-foreground" />
                              <span>{proveedor?.nombre || 'Proveedor eliminado'}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-right font-semibold">
                            {formatCurrency(compra.total)}
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge variant={isPaid ? 'default' : 'secondary'}>
                              {isPaid ? 'Pagado' : 'Pendiente'}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center justify-center gap-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleMarkAsPaid(compra.id)}
                                disabled={isPaid}
                                title="Marcar como pagado"
                              >
                                <CheckCircle className={cn("h-4 w-4", isPaid ? "text-green-600" : "text-muted-foreground")} />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleDownloadComprobante(compra.id)}
                                title="Descargar comprobante"
                              >
                                <Download className="h-4 w-4 text-muted-foreground" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setEditingCompra(compra.id)}
                                title="Editar"
                              >
                                <Edit className="h-4 w-4 text-muted-foreground" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleDeleteCompra(compra.id)}
                                title="Eliminar"
                              >
                                <Trash2 className="h-4 w-4 text-destructive" />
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
      )}

      {/* Nueva Compra */}
      {showNewCompra && (
        <Card className="border-primary/20">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Nueva Compra</CardTitle>
            <Button variant="ghost" size="icon" onClick={() => setShowNewCompra(false)}>
              <XCircle className="h-5 w-5" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Fecha y Proveedor */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Fecha</Label>
              <Input
                type="date"
                value={fechaCompra}
                onChange={(e) => setFechaCompra(e.target.value)}
                className="w-full"
              />
            </div>
            <div className="space-y-2">
              <Label>Proveedor</Label>
              <select
                value={selectedProvider}
                onChange={(e) => setSelectedProvider(e.target.value)}
                className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-soft transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                <option value="">Seleccionar proveedor</option>
                {proveedores.filter(p => p.activo).map((proveedor) => (
                  <option key={proveedor.id} value={proveedor.id}>
                    {proveedor.nombre}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Búsqueda de Productos */}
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

          {/* Carrito de Compra */}
          {Object.keys(selectedItems).length > 0 && (
            <div className="p-6 rounded-lg border border-border bg-muted/30">
              <h4 className="font-semibold mb-4 text-foreground">Productos Seleccionados</h4>
              <div className="space-y-3 mb-4">
                {Object.entries(selectedItems).map(([productId, cantidad]) => {
                  const producto = productos.find(p => p.id === productId);
                  if (!producto) return null;
                  
                  return (
                    <div key={productId} className="flex items-center justify-between p-3 rounded-lg border border-border bg-card">
                      <div className="flex-1">
                        <span className="font-medium text-foreground">{producto.nombre}</span>
                        <span className="text-sm ml-2 text-muted-foreground">
                          {formatCurrency(producto.precioCompra)} c/u
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => handleRemoveItem(productId)}
                          className="h-8 w-8"
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                        <span className="font-semibold text-lg text-foreground min-w-[2rem] text-center">
                          {cantidad}
                        </span>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => handleAddItem(productId)}
                          className="h-8 w-8"
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                        <span className="font-semibold ml-4 text-foreground min-w-[5rem] text-right">
                          {formatCurrency(producto.precioCompra * cantidad)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="border-t border-border pt-4 space-y-2">
                <div className="flex justify-between text-base">
                  <span className="text-muted-foreground">Subtotal:</span>
                  <span className="font-semibold text-foreground">{formatCurrency(totalCompra)}</span>
                </div>
                <div className="flex justify-between text-base">
                  <span className="text-muted-foreground">IVA (21%):</span>
                  <span className="font-semibold text-foreground">{formatCurrency(totalCompra * 0.21)}</span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-border mt-2">
                  <span className="text-lg font-semibold text-foreground">Total:</span>
                  <span className="text-2xl font-semibold text-foreground">
                    {formatCurrency(totalCompra * 1.21)}
                  </span>
                </div>
                <Button onClick={handleCreateCompra} className="w-full mt-4" size="lg">
                  Guardar Compra
                </Button>
              </div>
            </div>
          )}

          {/* Lista de Productos/Servicios */}
          <div className="space-y-4">
            <h4 className="font-semibold text-foreground">Productos/Servicios</h4>
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
              <Input
                type="text"
                placeholder="Buscar productos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Producto/Servicio</TableHead>
                    <TableHead>Código</TableHead>
                    <TableHead className="text-right">Precio Unitario</TableHead>
                    <TableHead className="text-center">Cantidad</TableHead>
                    <TableHead className="text-center">Acción</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProducts.map((producto) => {
                    const cantidad = selectedItems[producto.id] || 0;
                    return (
                      <TableRow key={producto.id} className="hover:bg-muted/50">
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Package className="h-4 w-4 text-muted-foreground" />
                            <div>
                              <p className="font-medium text-foreground">{producto.nombre}</p>
                              <p className="text-xs text-muted-foreground">Stock: {producto.stock}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="font-mono text-sm text-muted-foreground">
                          {producto.codigo}
                        </TableCell>
                        <TableCell className="text-right font-mono text-foreground">
                          {formatCurrency(producto.precioCompra)}
                        </TableCell>
                        <TableCell className="text-center">
                          {cantidad > 0 && (
                            <span className="font-semibold text-foreground">{cantidad}</span>
                          )}
                        </TableCell>
                        <TableCell className="text-center">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleAddItem(producto.id)}
                          >
                            <Plus className="h-4 w-4 mr-1" />
                            Agregar
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </div>
        </CardContent>
      </Card>
      )}
    </div>
  );
}
