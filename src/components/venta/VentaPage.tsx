'use client';

import React, { useState, useMemo } from 'react';
import { useApp } from '@/contexts/AppContext';
import { formatCurrency, formatDate } from '@/lib/storage';
import { ShoppingBag, Plus, Package, Search, Users, Trash2, Eye, CreditCard, Minus, Download, CheckCircle, XCircle, FileText, Mail, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';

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
  const [showNewVenta, setShowNewVenta] = useState(false);
  const [showHistory, setShowHistory] = useState(true);
  const [discount, setDiscount] = useState<number>(0);
  const [fechaVenta, setFechaVenta] = useState(new Date().toISOString().split('T')[0]);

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
        productoId: productId,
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
      fecha: new Date(fechaVenta),
      items: items.filter(item => item !== null) as any,
      subtotal,
      descuentos: descuentoTotal,
      impuestos,
      total,
      metodoPago: paymentMethod,
      estado: paymentMethod === 'cuenta_corriente' ? 'pendiente' as const : 'completada' as const,
      observaciones: `Venta realizada - ${paymentMethod}`
    };

    addVenta(nuevaVenta);
    setSelectedItems({});
    setSelectedClient('');
    setDiscount(0);
    setFechaVenta(new Date().toISOString().split('T')[0]);
    setShowNewVenta(false);
    alert('¡Venta registrada exitosamente!');
  };

  const handleMarkAsPaid = (ventaId: string) => {
    const venta = ventas.find(v => v.id === ventaId);
    if (!venta) return;
    
    // Actualizar estado de venta (si existe método updateVenta en el contexto)
    if (venta.estado === 'pendiente') {
      alert('Funcionalidad de actualización de venta pendiente de implementar');
    }
  };

  const handleDownloadComprobante = (ventaId: string) => {
    const venta = ventas.find(v => v.id === ventaId);
    if (!venta) return;
    
    const cliente = venta.clienteId ? getClienteById(venta.clienteId) : null;
    const contenido = `
COMPROBANTE DE VENTA
Número: ${venta.numero}
Fecha: ${formatDate(venta.fecha)}
Cliente: ${cliente?.nombre || 'Cliente ocasional'}

Items:
${venta.items.map(item => {
  const producto = productos.find(p => p.id === item.productoId);
  return `- ${producto?.nombre || 'Producto'} x${item.cantidad} = ${formatCurrency(item.total)}`;
}).join('\n')}

Subtotal: ${formatCurrency(venta.subtotal)}
Descuentos: ${formatCurrency(venta.descuentos)}
IVA (21%): ${formatCurrency(venta.impuestos)}
Total: ${formatCurrency(venta.total)}
Método de pago: ${venta.metodoPago}
    `;
    
    const blob = new Blob([contenido], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `venta-${venta.numero}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSendEmail = (ventaId: string) => {
    const venta = ventas.find(v => v.id === ventaId);
    if (!venta) return;
    
    const cliente = venta.clienteId ? getClienteById(venta.clienteId) : null;
    if (!cliente?.email) {
      alert('El cliente no tiene email registrado');
      return;
    }
    
    // Simular envío de email
    const subject = `Comprobante de Venta ${venta.numero}`;
    const body = `Estimado/a ${cliente.nombre},\n\nAdjunto el comprobante de su venta N° ${venta.numero} por un total de ${formatCurrency(venta.total)}.\n\nGracias por su compra.`;
    
    window.location.href = `mailto:${cliente.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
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

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="pb-6 border-b border-border">
        <div className="flex items-center justify-between gap-3 mb-2">
          <div>
            <h1 className="text-3xl font-semibold text-foreground">
              Ventas
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Registra y haz seguimiento de ventas o facturación
            </p>
          </div>
          <Button onClick={() => setShowNewVenta(!showNewVenta)} size="lg" className="bg-primary hover:bg-primary/90">
            <Plus className="h-5 w-5 mr-2" />
            Nueva Venta
          </Button>
        </div>
      </div>

      {/* Listado de Ventas */}
      {showHistory && (
        <Card>
          <CardHeader>
            <CardTitle>Listado de Ventas</CardTitle>
          </CardHeader>
          <CardContent>
            {ventas.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground mb-4">
                  No hay ventas registradas aún
                </p>
                <Button onClick={() => setShowNewVenta(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Crear Primera Venta
                </Button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Fecha</TableHead>
                      <TableHead>Cliente</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                      <TableHead className="text-center">Estado</TableHead>
                      <TableHead className="text-center">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {ventas.slice().reverse().map((venta) => {
                      const cliente = venta.clienteId ? getClienteById(venta.clienteId) : null;
                      const isPaid = venta.estado === 'completada';
                      return (
                        <TableRow key={venta.id} className="hover:bg-muted/50">
                          <TableCell className="font-medium">
                            {formatDate(venta.fecha)}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Users className="h-4 w-4 text-muted-foreground" />
                              <span>{cliente?.nombre || 'Cliente ocasional'}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-right font-semibold">
                            {formatCurrency(venta.total)}
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge variant={isPaid ? 'default' : 'secondary'}>
                              {isPaid ? 'Cobrado' : 'Pendiente'}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center justify-center gap-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleMarkAsPaid(venta.id)}
                                disabled={isPaid}
                                title="Marcar como cobrado"
                              >
                                <CheckCircle className={cn("h-4 w-4", isPaid ? "text-green-600" : "text-muted-foreground")} />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleDownloadComprobante(venta.id)}
                                title="Emitir factura/comprobante"
                              >
                                <FileText className="h-4 w-4 text-muted-foreground" />
                              </Button>
                              {cliente?.email && (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleSendEmail(venta.id)}
                                  title="Enviar por email"
                                >
                                  <Mail className="h-4 w-4 text-muted-foreground" />
                                </Button>
                              )}
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleDeleteVenta(venta.id)}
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

      {/* Nueva Venta */}
      {showNewVenta && (
        <Card className="border-primary/20">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Nueva Venta</CardTitle>
            <Button variant="ghost" size="icon" onClick={() => setShowNewVenta(false)}>
              <XCircle className="h-5 w-5" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Fecha, Cliente, Método de Pago y Descuento */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <Label>Fecha</Label>
              <Input
                type="date"
                value={fechaVenta}
                onChange={(e) => setFechaVenta(e.target.value)}
                className="w-full"
              />
            </div>
            <div className="space-y-2">
              <Label>Cliente (Opcional)</Label>
              <select
                value={selectedClient}
                onChange={(e) => setSelectedClient(e.target.value)}
                className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-soft transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                <option value="">Cliente ocasional</option>
                {clientes.filter(c => c.activo).map((cliente) => (
                  <option key={cliente.id} value={cliente.id}>
                    {cliente.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label>Método de Pago</Label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as any)}
                className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-soft transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                <option value="efectivo">Efectivo</option>
                <option value="tarjeta">Tarjeta</option>
                <option value="transferencia">Transferencia</option>
                <option value="cuenta_corriente">Cuenta Corriente</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>Descuento (%)</Label>
              <Input
                type="number"
                min="0"
                max="100"
                value={discount}
                onChange={(e) => setDiscount(Number(e.target.value))}
                placeholder="0"
              />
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

          {/* Carrito de Venta */}
          {Object.keys(selectedItems).length > 0 && (
            <div className="p-6 rounded-lg border border-border bg-muted/30">
              <h4 className="font-semibold mb-4 text-foreground">Carrito de Venta</h4>
              <div className="space-y-3 mb-4">
                {Object.entries(selectedItems).map(([productId, cantidad]) => {
                  const producto = productos.find(p => p.id === productId);
                  if (!producto) return null;
                  
                  return (
                    <div key={productId} className="flex items-center justify-between p-3 rounded-lg border border-border bg-card">
                      <div className="flex-1">
                        <span className="font-medium text-foreground">{producto.nombre}</span>
                        <span className="text-sm ml-2 text-muted-foreground">
                          ({formatCurrency(producto.precioVenta)} c/u)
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
                          {formatCurrency(producto.precioVenta * cantidad)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
              
              {/* Resumen de Venta */}
              <div className="border-t border-border pt-4 space-y-2">
                <div className="flex justify-between text-base">
                  <span className="text-muted-foreground">Subtotal:</span>
                  <span className="font-semibold text-foreground">{formatCurrency(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-base">
                    <span className="text-muted-foreground">Descuento ({discount}%):</span>
                    <span className="font-semibold text-foreground text-green-600">-{formatCurrency(descuentoTotal)}</span>
                  </div>
                )}
                <div className="flex justify-between text-base">
                  <span className="text-muted-foreground">IVA (21%):</span>
                  <span className="font-semibold text-foreground">{formatCurrency(impuestos)}</span>
                </div>
                <div className="flex justify-between text-xl border-t border-border pt-3 mt-2">
                  <span className="font-semibold text-foreground">TOTAL:</span>
                  <span className="font-semibold text-foreground">{formatCurrency(totalVenta)}</span>
                </div>
              </div>
              
              <div className="mt-6">
                <Button onClick={handleCreateVenta} className="w-full" size="lg">
                  Registrar Venta
                </Button>
              </div>
            </div>
          )}

          {/* Lista de Productos/Servicios */}
          <div className="space-y-4">
            <h4 className="font-semibold text-foreground">Productos o Servicios</h4>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Producto/Servicio</TableHead>
                    <TableHead>Código</TableHead>
                    <TableHead className="text-center">Stock</TableHead>
                    <TableHead className="text-right">Precio Unitario</TableHead>
                    <TableHead className="text-center">Cantidad</TableHead>
                    <TableHead className="text-center">Acción</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {availableProducts.map((producto) => {
                    const cantidad = selectedItems[producto.id] || 0;
                    return (
                      <TableRow key={producto.id} className="hover:bg-muted/50">
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Package className="h-4 w-4 text-muted-foreground" />
                            <div>
                              <p className="font-medium text-foreground">{producto.nombre}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="font-mono text-sm text-muted-foreground">
                          {producto.codigo}
                        </TableCell>
                        <TableCell className="text-center">
                          <span className="font-semibold text-foreground">{producto.stock}</span>
                        </TableCell>
                        <TableCell className="text-right font-mono font-semibold text-foreground">
                          {formatCurrency(producto.precioVenta)}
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
