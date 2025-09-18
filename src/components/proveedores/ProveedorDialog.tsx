'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/contexts/AppContext';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Proveedor } from '@/types';

interface ProveedorDialogProps {
  isOpen: boolean;
  onClose: () => void;
  provider?: Proveedor | null;
}

export default function ProveedorDialog({ isOpen, onClose, provider }: ProveedorDialogProps) {
  const { addProveedor, updateProveedor } = useApp();
  
  const [formData, setFormData] = useState({
    nombre: '',
    contacto: '',
    telefono: '',
    email: '',
    direccion: '',
    cuit: '',
    condicionFiscal: '',
    tiempoEntrega: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (provider) {
      setFormData({
        nombre: provider.nombre,
        contacto: provider.contacto,
        telefono: provider.telefono,
        email: provider.email || '',
        direccion: provider.direccion || '',
        cuit: provider.cuit || '',
        condicionFiscal: provider.condicionFiscal || 'sin_especificar',
        tiempoEntrega: provider.tiempoEntrega?.toString() || '',
      });
    } else {
      setFormData({
        nombre: '',
        contacto: '',
        telefono: '',
        email: '',
        direccion: '',
        cuit: '',
        condicionFiscal: 'sin_especificar',
        tiempoEntrega: '',
      });
    }
    setErrors({});
  }, [provider, isOpen]);

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.nombre.trim()) {
      newErrors.nombre = 'El nombre es obligatorio';
    }
    if (!formData.contacto.trim()) {
      newErrors.contacto = 'El contacto es obligatorio';
    }
    if (!formData.telefono.trim()) {
      newErrors.telefono = 'El teléfono es obligatorio';
    }
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'El email debe tener un formato válido';
    }
    if (formData.tiempoEntrega && (isNaN(Number(formData.tiempoEntrega)) || Number(formData.tiempoEntrega) < 0)) {
      newErrors.tiempoEntrega = 'El tiempo de entrega debe ser un número válido';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    const providerData = {
      nombre: formData.nombre.trim(),
      contacto: formData.contacto.trim(),
      telefono: formData.telefono.trim(),
      email: formData.email.trim() || undefined,
      direccion: formData.direccion.trim() || undefined,
      cuit: formData.cuit.trim() || undefined,
      condicionFiscal: formData.condicionFiscal && formData.condicionFiscal !== 'sin_especificar' ? formData.condicionFiscal : undefined,
      tiempoEntrega: formData.tiempoEntrega ? Number(formData.tiempoEntrega) : undefined,
      activo: true,
    };

    if (provider) {
      updateProveedor({
        ...provider,
        ...providerData,
      });
    } else {
      addProveedor(providerData);
    }

    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {provider ? 'Editar Proveedor' : 'Nuevo Proveedor'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Información básica */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Información Básica</h3>
              
              <div className="space-y-2">
                <Label htmlFor="nombre">Nombre de la Empresa *</Label>
                <Input
                  id="nombre"
                  value={formData.nombre}
                  onChange={(e) => handleChange('nombre', e.target.value)}
                  placeholder="Nombre de la empresa"
                />
                {errors.nombre && <p className="text-sm text-red-600">{errors.nombre}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="contacto">Persona de Contacto *</Label>
                <Input
                  id="contacto"
                  value={formData.contacto}
                  onChange={(e) => handleChange('contacto', e.target.value)}
                  placeholder="Nombre del contacto"
                />
                {errors.contacto && <p className="text-sm text-red-600">{errors.contacto}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="telefono">Teléfono *</Label>
                <Input
                  id="telefono"
                  value={formData.telefono}
                  onChange={(e) => handleChange('telefono', e.target.value)}
                  placeholder="+54 11 1234-5678"
                />
                {errors.telefono && <p className="text-sm text-red-600">{errors.telefono}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  placeholder="contacto@empresa.com"
                />
                {errors.email && <p className="text-sm text-red-600">{errors.email}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="direccion">Dirección</Label>
                <Textarea
                  id="direccion"
                  value={formData.direccion}
                  onChange={(e) => handleChange('direccion', e.target.value)}
                  placeholder="Dirección completa"
                  rows={3}
                />
              </div>
            </div>

            {/* Información fiscal y comercial */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Información Fiscal y Comercial</h3>
              
              <div className="space-y-2">
                <Label htmlFor="cuit">CUIT</Label>
                <Input
                  id="cuit"
                  value={formData.cuit}
                  onChange={(e) => handleChange('cuit', e.target.value)}
                  placeholder="20-12345678-9"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="condicionFiscal">Condición Fiscal</Label>
                <Select
                  value={formData.condicionFiscal}
                  onValueChange={(value) => handleChange('condicionFiscal', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar condición fiscal" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sin_especificar">Sin especificar</SelectItem>
                    <SelectItem value="responsable_inscripto">Responsable Inscripto</SelectItem>
                    <SelectItem value="monotributista">Monotributista</SelectItem>
                    <SelectItem value="exento">Exento</SelectItem>
                    <SelectItem value="no_responsable">No Responsable</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="tiempoEntrega">Tiempo de Entrega (días)</Label>
                <Input
                  id="tiempoEntrega"
                  type="number"
                  min="0"
                  value={formData.tiempoEntrega}
                  onChange={(e) => handleChange('tiempoEntrega', e.target.value)}
                  placeholder="Días de entrega promedio"
                />
                {errors.tiempoEntrega && <p className="text-sm text-red-600">{errors.tiempoEntrega}</p>}
              </div>

              <div className="p-4 bg-blue-50 rounded-lg">
                <h4 className="font-medium text-blue-900 mb-2">Información Adicional</h4>
                <div className="text-sm text-blue-800 space-y-1">
                  <p>• El tiempo de entrega se usa para planificar compras</p>
                  <p>• La condición fiscal ayuda con la facturación</p>
                  <p>• Todos los campos son opcionales excepto los marcados con *</p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-4 border-t">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit">
              {provider ? 'Actualizar' : 'Crear'} Proveedor
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
