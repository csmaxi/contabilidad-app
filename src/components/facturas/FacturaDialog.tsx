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
import { Factura, ItemFactura } from '@/types';
import { formatDateForInput, generateId } from '@/lib/storage';
import { Plus, Trash2 } from 'lucide-react';

interface FacturaDialogProps {
  isOpen: boolean;
  onClose: () => void;
  invoice?: Factura | null;
}

export default function FacturaDialog({ isOpen, onClose, invoice }: FacturaDialogProps) {
  const { addFactura, updateFactura, clientes } = useApp();
  
  const [formData, setFormData] = useState({
    numero: '',
    clienteId: '',
    fecha: formatDateForInput(new Date()),
    fechaVencimiento: formatDateForInput(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)), // 30 días
    estado: 'pendiente' as 'pendiente' | 'pagada' | 'vencida',
    impuestos: '21', // IVA por defecto
  });

  const [items, setItems] = useState<ItemFactura[]>([
    { id: generateId(), descripcion: '', cantidad: 1, precio: 0, descuento: 0, total: 0 }
  ]);

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Cargar datos de la factura si estamos editando
  useEffect(() => {
    if (invoice) {
      setFormData({
        numero: invoice.numero,
        clienteId: invoice.clienteId,
        fecha: formatDateForInput(new Date(invoice.fecha)),
        fechaVencimiento: formatDateForInput(new Date(invoice.fechaVencimiento)),
        estado: invoice.estado,
        impuestos: invoice.impuestos.toString(),
      });
      setItems(invoice.items);
    } else {
      // Resetear formulario para nueva factura
      const nextNumber = `FAC-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;
      setFormData({
        numero: nextNumber,
        clienteId: '',
        fecha: formatDateForInput(new Date()),
        fechaVencimiento: formatDateForInput(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)),
        estado: 'pendiente',
        impuestos: '21',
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

    const subtotal = items.reduce((sum, item) => sum + item.total, 0);
    const impuestosAmount = subtotal * (parseFloat(formData.impuestos) / 100);
    const total = subtotal + impuestosAmount;

    const facturaData = {
      numero: formData.numero.trim(),
      clienteId: formData.clienteId,
      fecha: new Date(formData.fecha),
      fechaVencimiento: new Date(formData.fechaVencimiento),
      items: items,
      subtotal,
      impuestos: impuestosAmount,
      total,
      estado: formData.estado,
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
    if (field === 'cantidad' || field === 'precio') {
      newItems[index].total = newItems[index].cantidad * newItems[index].precio;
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

  const subtotal = items.reduce((sum, item) => sum + item.total, 0);
  const impuestosAmount = subtotal * (parseFloat(formData.impuestos) / 100);
  const total = subtotal + impuestosAmount;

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
                      {cliente.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.clienteId && (
                <p className="text-sm text-destructive">{errors.clienteId}</p>
              )}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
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
                <div key={item.id} className="grid gap-2 md:grid-cols-12 items-end p-3 border rounded-lg">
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
                    <Label className="text-xs">Precio €</Label>
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      value={item.precio}
                      onChange={(e) => updateItem(index, 'precio', parseFloat(e.target.value) || 0)}
                    />
                  </div>
                  
                  <div className="md:col-span-2">
                    <Label className="text-xs">Total €</Label>
                    <Input
                      value={item.total.toFixed(2)}
                      readOnly
                      className="bg-muted"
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
          <div className="space-y-4 p-4 bg-muted rounded-lg">
            <div className="grid gap-2 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="impuestos">IVA %</Label>
                <Input
                  id="impuestos"
                  type="number"
                  step="0.01"
                  min="0"
                  max="100"
                  value={formData.impuestos}
                  onChange={(e) => handleChange('impuestos', e.target.value)}
                />
              </div>
              
              <div className="space-y-2">
                <Label>Subtotal</Label>
                <div className="text-lg font-semibold">
                  €{subtotal.toFixed(2)}
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>Total</Label>
                <div className="text-xl font-bold text-primary">
                  €{total.toFixed(2)}
                </div>
              </div>
            </div>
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
