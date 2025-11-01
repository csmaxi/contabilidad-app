'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/contexts/AppContext';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Factura, ItemFactura, TipoComprobante, CondicionFiscal } from '@/types';
import { formatDateForInput, generateId, formatCurrency } from '@/lib/storage';
import { obtenerTipoComprobante, calcularIVA, obtenerDescripcionTipoComprobante } from '@/lib/fiscal';
import { Plus, Trash2 } from 'lucide-react';

interface FacturaDialogProps {
  isOpen: boolean;
  onClose: () => void;
  invoice?: Factura | null;
}

export default function FacturaDialog({ isOpen, onClose, invoice }: FacturaDialogProps) {
  const { addFactura, updateFactura, clientes, getClienteById } = useApp();
  
  const [formData, setFormData] = useState({
    numero: '',
    puntoVenta: '1',
    numeroComprobante: '',
    clienteId: '',
    fecha: formatDateForInput(new Date()),
    fechaVencimiento: formatDateForInput(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)),
    estado: 'pendiente' as 'pendiente' | 'pagada' | 'vencida' | 'anulada',
    tipoComprobante: 'B' as TipoComprobante,
    alicuotaIVA: '21',
    condicionVenta: 'contado' as 'contado' | 'cuenta_corriente' | 'cheque' | 'tarjeta',
    metodoPago: 'efectivo' as 'efectivo' | 'tarjeta' | 'transferencia' | 'cheque' | 'cuenta_corriente',
    observaciones: '',
  });

  const [items, setItems] = useState<ItemFactura[]>([
    { id: generateId(), descripcion: '', cantidad: 1, precio: 0, descuento: 0, total: 0 }
  ]);

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Detectar tipo de comprobante según cliente seleccionado
  useEffect(() => {
    if (formData.clienteId) {
      const cliente = getClienteById(formData.clienteId);
      if (cliente?.condicionFiscal) {
        const tipoComprobante = obtenerTipoComprobante(
          cliente.condicionFiscal,
          'responsable_inscripto' // Asumimos empresa RI
        );
        setFormData(prev => ({ ...prev, tipoComprobante }));
      }
    }
  }, [formData.clienteId, getClienteById]);

  // Cargar datos de la factura si estamos editando
  useEffect(() => {
    if (invoice) {
      setFormData({
        numero: invoice.numero,
        puntoVenta: invoice.puntoVenta?.toString() || '1',
        numeroComprobante: invoice.numeroComprobante?.toString() || '',
        clienteId: invoice.clienteId,
        fecha: formatDateForInput(new Date(invoice.fecha)),
        fechaVencimiento: formatDateForInput(new Date(invoice.fechaVencimiento)),
        estado: invoice.estado,
        tipoComprobante: invoice.tipoComprobante,
        alicuotaIVA: invoice.alicuotaIVA?.toString() || '21',
        condicionVenta: invoice.condicionVenta,
        metodoPago: invoice.metodoPago || 'efectivo',
        observaciones: invoice.observaciones || '',
      });
      setItems(invoice.items);
    } else {
      // Resetear formulario para nueva factura
      const nextNumber = `FAC-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;
      setFormData({
        numero: nextNumber,
        puntoVenta: '1',
        numeroComprobante: '',
        clienteId: '',
        fecha: formatDateForInput(new Date()),
        fechaVencimiento: formatDateForInput(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)),
        estado: 'pendiente',
        tipoComprobante: 'B',
        alicuotaIVA: '21',
        condicionVenta: 'contado',
        metodoPago: 'efectivo',
        observaciones: '',
      });
      setItems([
        { id: generateId(), descripcion: '', cantidad: 1, precio: 0, descuento: 0, total: 0 }
      ]);
    }
    setErrors({});
  }, [invoice, isOpen]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.numero.trim()) {
      newErrors.numero = 'El número de factura es requerido';
    }

    if (!formData.clienteId) {
      newErrors.clienteId = 'Debe seleccionar un cliente';
    }

    if (!formData.fecha) {
      newErrors.fecha = 'La fecha es requerida';
    }

    if (!formData.fechaVencimiento) {
      newErrors.fechaVencimiento = 'La fecha de vencimiento es requerida';
    }

    if (items.length === 0) {
      newErrors.items = 'Debe agregar al menos un item';
    }

    const hasInvalidItems = items.some(item => 
      !item.descripcion.trim() || item.cantidad <= 0 || item.precio < 0
    );

    if (hasInvalidItems) {
      newErrors.items = 'Todos los items deben tener descripción, cantidad > 0 y precio >= 0';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const subtotal = items.reduce((sum, item) => {
      const subtotalItem = item.cantidad * item.precio;
      return sum + subtotalItem;
    }, 0);
    
    const descuentos = items.reduce((sum, item) => {
      const subtotalItem = item.cantidad * item.precio;
      return sum + (subtotalItem * (item.descuento / 100));
    }, 0);
    
    const subtotalConDescuento = subtotal - descuentos;
    
    const alicuotaIVA = parseFloat(formData.alicuotaIVA);
    const calculoIVA = calcularIVA(subtotalConDescuento, formData.tipoComprobante, alicuotaIVA);

    const facturaData = {
      numero: formData.numero.trim(),
      puntoVenta: parseInt(formData.puntoVenta) || 1,
      numeroComprobante: formData.numeroComprobante ? parseInt(formData.numeroComprobante) : undefined,
      tipoComprobante: formData.tipoComprobante,
      clienteId: formData.clienteId,
      fecha: new Date(formData.fecha),
      fechaVencimiento: new Date(formData.fechaVencimiento),
      items: items,
      subtotal: subtotalConDescuento,
      descuentos: descuentos,
      baseImponible: calculoIVA.baseImponible,
      importeIVA: calculoIVA.importeIVA,
      alicuotaIVA: alicuotaIVA,
      total: calculoIVA.total,
      estado: formData.estado,
      condicionVenta: formData.condicionVenta,
      metodoPago: formData.metodoPago,
      observaciones: formData.observaciones,
    };

    if (invoice) {
      updateFactura({
        ...facturaData,
        id: invoice.id,
      });
    } else {
      addFactura(facturaData);
    }

    onClose();
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Limpiar error cuando el usuario empiece a escribir
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const updateItem = (index: number, field: keyof ItemFactura, value: string | number) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };
    
    // Recalcular total del item
    if (field === 'cantidad' || field === 'precio' || field === 'descuento') {
      const cantidad = typeof newItems[index].cantidad === 'number' ? newItems[index].cantidad : parseFloat(newItems[index].cantidad.toString()) || 1;
      const precio = typeof newItems[index].precio === 'number' ? newItems[index].precio : parseFloat(newItems[index].precio.toString()) || 0;
      const descuento = typeof newItems[index].descuento === 'number' ? newItems[index].descuento : parseFloat(newItems[index].descuento.toString()) || 0;
      const subtotalItem = cantidad * precio;
      newItems[index].total = subtotalItem - (subtotalItem * descuento / 100);
    }
    
    setItems(newItems);
    
    // Limpiar errores de items
    if (errors.items) {
      setErrors(prev => ({ ...prev, items: '' }));
    }
  };

  const addItem = () => {
    setItems([...items, { id: generateId(), descripcion: '', cantidad: 1, precio: 0, descuento: 0, total: 0 }]);
  };

  const removeItem = (index: number) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    }
  };

  // Calcular totales según tipo de comprobante
  const subtotal = items.reduce((sum, item) => sum + item.total, 0);
  const descuentos = items.reduce((sum, item) => sum + (item.total * (item.descuento / 100)), 0);
  const subtotalConDescuento = subtotal - descuentos;
  const alicuotaIVA = parseFloat(formData.alicuotaIVA);
  const calculoIVA = calcularIVA(subtotalConDescuento, formData.tipoComprobante, alicuotaIVA);
  
  const cliente = formData.clienteId ? getClienteById(formData.clienteId) : null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {invoice ? 'Editar Factura' : 'Nueva Factura'}
          </DialogTitle>
          <DialogDescription>
            {invoice 
              ? 'Modifica los datos de la factura'
              : 'Crea una nueva factura para tu cliente'
            }
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Información básica */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="numero">Número de Factura *</Label>
              <Input
                id="numero"
                value={formData.numero}
                onChange={(e) => handleChange('numero', e.target.value)}
                placeholder="Ej: FAC-2024-001"
                className={errors.numero ? 'border-destructive' : ''}
              />
              {errors.numero && (
                <p className="text-sm text-destructive">{errors.numero}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="cliente">Cliente *</Label>
              <Select 
                value={formData.clienteId} 
                onValueChange={(value) => handleChange('clienteId', value)}
              >
                <SelectTrigger className={errors.clienteId ? 'border-destructive' : ''}>
                  <SelectValue placeholder="Selecciona un cliente" />
                </SelectTrigger>
                <SelectContent>
                  {clientes.map((cliente) => (
                    <SelectItem key={cliente.id} value={cliente.id}>
                      {cliente.nombre} {cliente.cuit ? `(${cliente.cuit})` : ''}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.clienteId && (
                <p className="text-sm text-destructive">{errors.clienteId}</p>
              )}
              {cliente && (
                <p className="text-xs text-muted-foreground">
                  Condición Fiscal: {cliente.condicionFiscal || 'No especificada'}
                </p>
              )}
            </div>
          </div>

          {/* Información fiscal */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <div className="space-y-2">
              <Label htmlFor="tipoComprobante">Tipo Comprobante *</Label>
              <Select 
                value={formData.tipoComprobante} 
                onValueChange={(value) => handleChange('tipoComprobante', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="A">Factura A (RI)</SelectItem>
                  <SelectItem value="B">Factura B (CF/Monotributo)</SelectItem>
                  <SelectItem value="C">Factura C (Monotributista)</SelectItem>
                  <SelectItem value="E">Factura E (Exento)</SelectItem>
                  <SelectItem value="M">Factura M (Simplificada)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="puntoVenta">Punto de Venta</Label>
              <Input
                id="puntoVenta"
                type="number"
                min="1"
                value={formData.puntoVenta}
                onChange={(e) => handleChange('puntoVenta', e.target.value)}
                placeholder="0001"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="numeroComprobante">Número Comprobante</Label>
              <Input
                id="numeroComprobante"
                type="number"
                min="1"
                value={formData.numeroComprobante}
                onChange={(e) => handleChange('numeroComprobante', e.target.value)}
                placeholder="00000001"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="alicuotaIVA">Alicuota IVA (%)</Label>
              <Select 
                value={formData.alicuotaIVA} 
                onValueChange={(value) => handleChange('alicuotaIVA', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="0">0% (Exento)</SelectItem>
                  <SelectItem value="10.5">10.5%</SelectItem>
                  <SelectItem value="21">21% (General)</SelectItem>
                  <SelectItem value="27">27%</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <Label htmlFor="fecha">Fecha *</Label>
              <Input
                id="fecha"
                type="date"
                value={formData.fecha}
                onChange={(e) => handleChange('fecha', e.target.value)}
                className={errors.fecha ? 'border-destructive' : ''}
              />
              {errors.fecha && (
                <p className="text-sm text-destructive">{errors.fecha}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="fechaVencimiento">Vencimiento *</Label>
              <Input
                id="fechaVencimiento"
                type="date"
                value={formData.fechaVencimiento}
                onChange={(e) => handleChange('fechaVencimiento', e.target.value)}
                className={errors.fechaVencimiento ? 'border-destructive' : ''}
              />
              {errors.fechaVencimiento && (
                <p className="text-sm text-destructive">{errors.fechaVencimiento}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="condicionVenta">Condición de Venta</Label>
              <Select 
                value={formData.condicionVenta} 
                onValueChange={(value) => handleChange('condicionVenta', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="contado">Contado</SelectItem>
                  <SelectItem value="cuenta_corriente">Cuenta Corriente</SelectItem>
                  <SelectItem value="cheque">Cheque</SelectItem>
                  <SelectItem value="tarjeta">Tarjeta</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="estado">Estado</Label>
              <Select 
                value={formData.estado} 
                onValueChange={(value) => handleChange('estado', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pendiente">Pendiente</SelectItem>
                  <SelectItem value="pagada">Pagada</SelectItem>
                  <SelectItem value="vencida">Vencida</SelectItem>
                  <SelectItem value="anulada">Anulada</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Items */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label>Items de la Factura *</Label>
              <Button type="button" variant="outline" size="sm" onClick={addItem}>
                <Plus className="h-4 w-4 mr-2" />
                Agregar Item
              </Button>
            </div>

            {errors.items && (
              <p className="text-sm text-destructive">{errors.items}</p>
            )}

            <div className="space-y-3">
              {items.map((item, index) => (
                <div key={item.id} className="grid gap-2 md:grid-cols-13 items-end p-3 border rounded-lg">
                  <div className="md:col-span-5">
                    <Label className="text-xs">Descripción</Label>
                    <Input
                      value={item.descripcion}
                      onChange={(e) => updateItem(index, 'descripcion', e.target.value)}
                      placeholder="Descripción del producto/servicio"
                    />
                  </div>
                  
                  <div className="md:col-span-2">
                    <Label className="text-xs">Cantidad</Label>
                    <Input
                      type="number"
                      min="1"
                      value={item.cantidad}
                      onChange={(e) => updateItem(index, 'cantidad', parseInt(e.target.value) || 1)}
                    />
                  </div>
                  
                  <div className="md:col-span-2">
                    <Label className="text-xs">Precio $</Label>
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      value={item.precio}
                      onChange={(e) => updateItem(index, 'precio', parseFloat(e.target.value) || 0)}
                    />
                  </div>
                  
                  <div className="md:col-span-1">
                    <Label className="text-xs">Desc. %</Label>
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      max="100"
                      value={item.descuento}
                      onChange={(e) => updateItem(index, 'descuento', parseFloat(e.target.value) || 0)}
                    />
                  </div>
                  
                  <div className="md:col-span-2">
                    <Label className="text-xs">Total $</Label>
                    <Input
                      value={formatCurrency(item.total)}
                      readOnly
                      className="bg-muted font-semibold"
                    />
                  </div>
                  
                  <div className="md:col-span-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeItem(index)}
                      disabled={items.length === 1}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Totales */}
          <div className="space-y-4 p-4 bg-muted rounded-lg border-2 border-gray-300">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-2">
                <Label>Subtotal</Label>
                <div className="text-xl font-semibold">
                  {formatCurrency(subtotal)}
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>Descuentos</Label>
                <div className="text-lg font-semibold text-red-600">
                  -{formatCurrency(descuentos)}
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>Base Imponible</Label>
                <div className="text-lg font-semibold">
                  {formatCurrency(calculoIVA.baseImponible)}
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>IVA ({alicuotaIVA}%)</Label>
                <div className="text-lg font-semibold text-green-600">
                  {formatCurrency(calculoIVA.importeIVA)}
                </div>
              </div>
            </div>
            
            <div className="pt-4 border-t-2 border-gray-400">
              <div className="flex justify-between items-center">
                <Label className="text-lg font-bold">Total:</Label>
                <div className="text-2xl font-bold text-primary">
                  {formatCurrency(calculoIVA.total)}
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Tipo: {obtenerDescripcionTipoComprobante(formData.tipoComprobante)}
              </p>
            </div>
          </div>

          {/* Observaciones */}
          <div className="space-y-2">
            <Label htmlFor="observaciones">Observaciones</Label>
            <Input
              id="observaciones"
              value={formData.observaciones}
              onChange={(e) => handleChange('observaciones', e.target.value)}
              placeholder="Notas adicionales sobre la factura..."
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit">
              {invoice ? 'Actualizar' : 'Crear'} Factura
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
