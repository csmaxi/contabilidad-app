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
import { CATEGORIAS_INGRESOS, CATEGORIAS_GASTOS, Transaccion } from '@/types';
import { formatDateForInput } from '@/lib/storage';

interface TransaccionDialogProps {
  isOpen: boolean;
  onClose: () => void;
  transaction?: Transaccion | null;
}

export default function TransaccionDialog({ isOpen, onClose, transaction }: TransaccionDialogProps) {
  const { addTransaccion, updateTransaccion, clientes } = useApp();
  
  const [formData, setFormData] = useState({
    tipo: 'ingreso' as 'ingreso' | 'gasto',
    descripcion: '',
    monto: '',
    categoria: '',
    clienteId: '',
    fecha: formatDateForInput(new Date()),
    factura: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Cargar datos de la transacción si estamos editando
  useEffect(() => {
    if (transaction) {
      setFormData({
        tipo: transaction.tipo,
        descripcion: transaction.descripcion,
        monto: transaction.monto.toString(),
        categoria: transaction.categoria,
        clienteId: transaction.clienteId || 'sin_cliente',
        fecha: formatDateForInput(new Date(transaction.fecha)),
        factura: transaction.factura || '',
      });
    } else {
      // Resetear formulario para nueva transacción
      setFormData({
        tipo: 'ingreso',
        descripcion: '',
        monto: '',
        categoria: '',
        clienteId: 'sin_cliente',
        fecha: formatDateForInput(new Date()),
        factura: '',
      });
    }
    setErrors({});
  }, [transaction, isOpen]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.descripcion.trim()) {
      newErrors.descripcion = 'La descripción es requerida';
    }

    if (!formData.monto || parseFloat(formData.monto) <= 0) {
      newErrors.monto = 'El monto debe ser mayor a 0';
    }

    if (!formData.categoria) {
      newErrors.categoria = 'La categoría es requerida';
    }

    if (!formData.fecha) {
      newErrors.fecha = 'La fecha es requerida';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const transaccionData = {
      tipo: formData.tipo,
      descripcion: formData.descripcion.trim(),
      monto: parseFloat(formData.monto),
      categoria: formData.categoria,
      clienteId: formData.clienteId && formData.clienteId !== 'sin_cliente' ? formData.clienteId : undefined,
      fecha: new Date(formData.fecha),
      factura: formData.factura.trim() || undefined,
    };

    if (transaction) {
      updateTransaccion({
        ...transaccionData,
        id: transaction.id,
      });
    } else {
      addTransaccion(transaccionData);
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

  const categorias = formData.tipo === 'ingreso' ? CATEGORIAS_INGRESOS : CATEGORIAS_GASTOS;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {transaction ? 'Editar Transacción' : 'Nueva Transacción'}
          </DialogTitle>
          <DialogDescription>
            {transaction 
              ? 'Modifica los datos de la transacción'
              : 'Agrega una nueva transacción a tu registro financiero'
            }
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Tipo */}
          <div className="space-y-2">
            <Label htmlFor="tipo">Tipo</Label>
            <Select value={formData.tipo} onValueChange={(value) => handleChange('tipo', value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ingreso">Ingreso</SelectItem>
                <SelectItem value="gasto">Gasto</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Descripción */}
          <div className="space-y-2">
            <Label htmlFor="descripcion">Descripción</Label>
            <Input
              id="descripcion"
              value={formData.descripcion}
              onChange={(e) => handleChange('descripcion', e.target.value)}
              placeholder="Ej: Venta de producto, Compra de material..."
              className={errors.descripcion ? 'border-destructive' : ''}
            />
            {errors.descripcion && (
              <p className="text-sm text-destructive">{errors.descripcion}</p>
            )}
          </div>

          {/* Monto */}
          <div className="space-y-2">
            <Label htmlFor="monto">Monto (€)</Label>
            <Input
              id="monto"
              type="number"
              step="0.01"
              min="0"
              value={formData.monto}
              onChange={(e) => handleChange('monto', e.target.value)}
              placeholder="0.00"
              className={errors.monto ? 'border-destructive' : ''}
            />
            {errors.monto && (
              <p className="text-sm text-destructive">{errors.monto}</p>
            )}
          </div>

          {/* Categoría */}
          <div className="space-y-2">
            <Label htmlFor="categoria">Categoría</Label>
            <Select 
              value={formData.categoria} 
              onValueChange={(value) => handleChange('categoria', value)}
            >
              <SelectTrigger className={errors.categoria ? 'border-destructive' : ''}>
                <SelectValue placeholder="Selecciona una categoría" />
              </SelectTrigger>
              <SelectContent>
                {categorias.map((categoria) => (
                  <SelectItem key={categoria} value={categoria}>
                    {categoria}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.categoria && (
              <p className="text-sm text-destructive">{errors.categoria}</p>
            )}
          </div>

          {/* Cliente (opcional) */}
          <div className="space-y-2">
            <Label htmlFor="cliente">Cliente (opcional)</Label>
            <Select 
              value={formData.clienteId} 
              onValueChange={(value) => handleChange('clienteId', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecciona un cliente" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="sin_cliente">Sin cliente</SelectItem>
                {clientes.map((cliente) => (
                  <SelectItem key={cliente.id} value={cliente.id}>
                    {cliente.nombre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Fecha */}
          <div className="space-y-2">
            <Label htmlFor="fecha">Fecha</Label>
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

          {/* Factura (opcional) */}
          <div className="space-y-2">
            <Label htmlFor="factura">Número de Factura (opcional)</Label>
            <Input
              id="factura"
              value={formData.factura}
              onChange={(e) => handleChange('factura', e.target.value)}
              placeholder="Ej: FAC-2024-001"
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit">
              {transaction ? 'Actualizar' : 'Crear'} Transacción
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
