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
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Cliente, CondicionFiscal } from '@/types';
import { validarCUIT, formatearCUIT, obtenerDescripcionCondicionFiscal } from '@/lib/fiscal';

interface ClienteDialogProps {
  isOpen: boolean;
  onClose: () => void;
  client?: Cliente | null;
}

export default function ClienteDialog({ isOpen, onClose, client }: ClienteDialogProps) {
  const { addCliente, updateCliente } = useApp();
  
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    telefono: '',
    direccion: '',
    cuit: '',
    condicionFiscal: 'consumidor_final' as CondicionFiscal,
    limiteCredito: '',
    descuentoHabitual: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Cargar datos del cliente si estamos editando
  useEffect(() => {
    if (client) {
      setFormData({
        nombre: client.nombre,
        email: client.email,
        telefono: client.telefono,
        direccion: client.direccion,
        cuit: client.cuit || '',
        condicionFiscal: client.condicionFiscal || 'consumidor_final',
        limiteCredito: client.limiteCredito?.toString() || '',
        descuentoHabitual: client.descuentoHabitual?.toString() || '',
      });
    } else {
      // Resetear formulario para nuevo cliente
      setFormData({
        nombre: '',
        email: '',
        telefono: '',
        direccion: '',
        cuit: '',
        condicionFiscal: 'consumidor_final',
        limiteCredito: '',
        descuentoHabitual: '',
      });
    }
    setErrors({});
  }, [client, isOpen]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.nombre.trim()) {
      newErrors.nombre = 'El nombre es requerido';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'El email es requerido';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'El email no es válido';
    }

    if (!formData.telefono.trim()) {
      newErrors.telefono = 'El teléfono es requerido';
    }

    // Validar CUIT si está presente
    if (formData.cuit.trim()) {
      const validacionCUIT = validarCUIT(formData.cuit);
      if (!validacionCUIT.valido) {
        newErrors.cuit = validacionCUIT.error || 'CUIT inválido';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const clienteData = {
      nombre: formData.nombre.trim(),
      email: formData.email.trim(),
      telefono: formData.telefono.trim(),
      direccion: formData.direccion.trim(),
      cuit: formData.cuit.trim() || undefined,
      condicionFiscal: formData.condicionFiscal,
      limiteCredito: formData.limiteCredito ? parseFloat(formData.limiteCredito) : undefined,
      descuentoHabitual: formData.descuentoHabitual ? parseFloat(formData.descuentoHabitual) : undefined,
      activo: true,
    };

    if (client) {
      updateCliente({
        ...client,
        ...clienteData,
      });
    } else {
      addCliente(clienteData);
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

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {client ? 'Editar Cliente' : 'Nuevo Cliente'}
          </DialogTitle>
          <DialogDescription>
            {client 
              ? 'Modifica los datos del cliente'
              : 'Agrega un nuevo cliente a tu base de datos'
            }
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Nombre */}
          <div className="space-y-2">
            <Label htmlFor="nombre">Nombre completo *</Label>
            <Input
              id="nombre"
              value={formData.nombre}
              onChange={(e) => handleChange('nombre', e.target.value)}
              placeholder="Ej: Juan Pérez García"
              className={errors.nombre ? 'border-destructive' : ''}
            />
            {errors.nombre && (
              <p className="text-sm text-destructive">{errors.nombre}</p>
            )}
          </div>

          {/* Email */}
          <div className="space-y-2">
            <Label htmlFor="email">Email *</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => handleChange('email', e.target.value)}
              placeholder="Ej: juan@email.com"
              className={errors.email ? 'border-destructive' : ''}
            />
            {errors.email && (
              <p className="text-sm text-destructive">{errors.email}</p>
            )}
          </div>

          {/* Teléfono */}
          <div className="space-y-2">
            <Label htmlFor="telefono">Teléfono *</Label>
            <Input
              id="telefono"
              value={formData.telefono}
              onChange={(e) => handleChange('telefono', e.target.value)}
              placeholder="Ej: +54 11 1234-5678"
              className={errors.telefono ? 'border-destructive' : ''}
            />
            {errors.telefono && (
              <p className="text-sm text-destructive">{errors.telefono}</p>
            )}
          </div>

          {/* Dirección */}
          <div className="space-y-2">
            <Label htmlFor="direccion">Dirección</Label>
            <Textarea
              id="direccion"
              value={formData.direccion}
              onChange={(e) => handleChange('direccion', e.target.value)}
              placeholder="Ej: Av. Corrientes 1234, CABA"
              rows={3}
            />
          </div>

          {/* CUIT */}
          <div className="space-y-2">
            <Label htmlFor="cuit">CUIT/CUIL</Label>
            <Input
              id="cuit"
              value={formData.cuit}
              onChange={(e) => {
                const valor = e.target.value.replace(/[-\s]/g, '');
                const formateado = valor.length === 11 ? formatearCUIT(valor) : valor;
                handleChange('cuit', formateado);
              }}
              placeholder="Ej: 20-12345678-9"
              className={errors.cuit ? 'border-destructive' : ''}
              maxLength={13}
            />
            {errors.cuit && (
              <p className="text-sm text-destructive">{errors.cuit}</p>
            )}
            <p className="text-xs text-muted-foreground">
              Formato: XX-XXXXXXXX-X
            </p>
          </div>

          {/* Condición Fiscal */}
          <div className="space-y-2">
            <Label htmlFor="condicionFiscal">Condición Fiscal</Label>
            <Select
              value={formData.condicionFiscal}
              onValueChange={(value) => handleChange('condicionFiscal', value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="responsable_inscripto">
                  {obtenerDescripcionCondicionFiscal('responsable_inscripto')}
                </SelectItem>
                <SelectItem value="monotributista">
                  {obtenerDescripcionCondicionFiscal('monotributista')}
                </SelectItem>
                <SelectItem value="consumidor_final">
                  {obtenerDescripcionCondicionFiscal('consumidor_final')}
                </SelectItem>
                <SelectItem value="exento">
                  {obtenerDescripcionCondicionFiscal('exento')}
                </SelectItem>
                <SelectItem value="no_responsable">
                  {obtenerDescripcionCondicionFiscal('no_responsable')}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Límite de Crédito y Descuento */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="limiteCredito">Límite de Crédito ($)</Label>
              <Input
                id="limiteCredito"
                type="number"
                step="0.01"
                min="0"
                value={formData.limiteCredito}
                onChange={(e) => handleChange('limiteCredito', e.target.value)}
                placeholder="0.00"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="descuentoHabitual">Descuento Habitual (%)</Label>
              <Input
                id="descuentoHabitual"
                type="number"
                step="0.01"
                min="0"
                max="100"
                value={formData.descuentoHabitual}
                onChange={(e) => handleChange('descuentoHabitual', e.target.value)}
                placeholder="0"
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit">
              {client ? 'Actualizar' : 'Crear'} Cliente
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
