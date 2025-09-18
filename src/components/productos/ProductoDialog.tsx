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
import { Producto } from '@/types';

interface ProductoDialogProps {
  isOpen: boolean;
  onClose: () => void;
  product?: Producto | null;
}

export default function ProductoDialog({ isOpen, onClose, product }: ProductoDialogProps) {
  const { addProducto, updateProducto, categorias, proveedores } = useApp();
  
  const [formData, setFormData] = useState({
    codigo: '',
    codigoBarras: '',
    nombre: '',
    descripcion: '',
    categoriaId: '',
    proveedorId: '',
    precioCompra: '',
    precioVenta: '',
    stock: '',
    stockMinimo: '',
    stockMaximo: '',
    unidadMedida: 'unidad' as 'unidad' | 'metro' | 'kilo' | 'litro' | 'caja' | 'paquete',
    ubicacion: '',
    pasillo: '',
    estante: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (product) {
      setFormData({
        codigo: product.codigo,
        codigoBarras: product.codigoBarras || '',
        nombre: product.nombre,
        descripcion: product.descripcion || '',
        categoriaId: product.categoriaId,
        proveedorId: product.proveedorId || 'sin_proveedor',
        precioCompra: product.precioCompra.toString(),
        precioVenta: product.precioVenta.toString(),
        stock: product.stock.toString(),
        stockMinimo: product.stockMinimo.toString(),
        stockMaximo: product.stockMaximo?.toString() || '',
        unidadMedida: product.unidadMedida,
        ubicacion: product.ubicacion || '',
        pasillo: product.pasillo || '',
        estante: product.estante || '',
      });
    } else {
      setFormData({
        codigo: '',
        codigoBarras: '',
        nombre: '',
        descripcion: '',
        categoriaId: '',
        proveedorId: 'sin_proveedor',
        precioCompra: '',
        precioVenta: '',
        stock: '',
        stockMinimo: '',
        stockMaximo: '',
        unidadMedida: 'unidad',
        ubicacion: '',
        pasillo: '',
        estante: '',
      });
    }
    setErrors({});
  }, [product, isOpen]);

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.codigo.trim()) {
      newErrors.codigo = 'El código es obligatorio';
    }
    if (!formData.nombre.trim()) {
      newErrors.nombre = 'El nombre es obligatorio';
    }
    if (!formData.categoriaId) {
      newErrors.categoriaId = 'La categoría es obligatoria';
    }
    if (!formData.precioCompra || isNaN(Number(formData.precioCompra)) || Number(formData.precioCompra) <= 0) {
      newErrors.precioCompra = 'El precio de compra debe ser un número válido mayor a 0';
    }
    if (!formData.precioVenta || isNaN(Number(formData.precioVenta)) || Number(formData.precioVenta) <= 0) {
      newErrors.precioVenta = 'El precio de venta debe ser un número válido mayor a 0';
    }
    if (!formData.stock || isNaN(Number(formData.stock)) || Number(formData.stock) < 0) {
      newErrors.stock = 'El stock debe ser un número válido mayor o igual a 0';
    }
    if (!formData.stockMinimo || isNaN(Number(formData.stockMinimo)) || Number(formData.stockMinimo) < 0) {
      newErrors.stockMinimo = 'El stock mínimo debe ser un número válido mayor o igual a 0';
    }

    // Validar que precio de venta sea mayor al de compra
    if (Number(formData.precioVenta) <= Number(formData.precioCompra)) {
      newErrors.precioVenta = 'El precio de venta debe ser mayor al precio de compra';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    const precioCompra = Number(formData.precioCompra);
    const precioVenta = Number(formData.precioVenta);
    const margenGanancia = precioCompra > 0 ? ((precioVenta - precioCompra) / precioCompra) * 100 : 0;

    const productData = {
      codigo: formData.codigo.trim(),
      codigoBarras: formData.codigoBarras.trim() || undefined,
      nombre: formData.nombre.trim(),
      descripcion: formData.descripcion.trim() || undefined,
      categoriaId: formData.categoriaId,
      proveedorId: formData.proveedorId && formData.proveedorId !== 'sin_proveedor' ? formData.proveedorId : undefined,
      precioCompra,
      precioVenta,
      margenGanancia,
      stock: Number(formData.stock),
      stockMinimo: Number(formData.stockMinimo),
      stockMaximo: formData.stockMaximo ? Number(formData.stockMaximo) : undefined,
      unidadMedida: formData.unidadMedida,
      ubicacion: formData.ubicacion.trim() || undefined,
      pasillo: formData.pasillo.trim() || undefined,
      estante: formData.estante.trim() || undefined,
      activo: true,
    };

    if (product) {
      updateProducto({
        ...product,
        ...productData,
      });
    } else {
      addProducto(productData);
    }

    onClose();
  };

  const margenGanancia = () => {
    const compra = Number(formData.precioCompra);
    const venta = Number(formData.precioVenta);
    if (compra > 0 && venta > 0) {
      return ((venta - compra) / compra) * 100;
    }
    return 0;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {product ? 'Editar Producto' : 'Nuevo Producto'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Información básica */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Información Básica</h3>
              
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="codigo">Código *</Label>
                  <Input
                    id="codigo"
                    value={formData.codigo}
                    onChange={(e) => handleChange('codigo', e.target.value)}
                    placeholder="Ej: MART001"
                  />
                  {errors.codigo && <p className="text-sm text-red-600">{errors.codigo}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="codigoBarras">Código de Barras</Label>
                  <Input
                    id="codigoBarras"
                    value={formData.codigoBarras}
                    onChange={(e) => handleChange('codigoBarras', e.target.value)}
                    placeholder="Código de barras"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="nombre">Nombre *</Label>
                <Input
                  id="nombre"
                  value={formData.nombre}
                  onChange={(e) => handleChange('nombre', e.target.value)}
                  placeholder="Nombre del producto"
                />
                {errors.nombre && <p className="text-sm text-red-600">{errors.nombre}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="descripcion">Descripción</Label>
                <Textarea
                  id="descripcion"
                  value={formData.descripcion}
                  onChange={(e) => handleChange('descripcion', e.target.value)}
                  placeholder="Descripción del producto"
                  rows={3}
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="categoriaId">Categoría *</Label>
                  <Select
                    value={formData.categoriaId}
                    onValueChange={(value) => handleChange('categoriaId', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar categoría" />
                    </SelectTrigger>
                    <SelectContent>
                      {categorias.filter(c => c.activa).map((categoria) => (
                        <SelectItem key={categoria.id} value={categoria.id}>
                          {categoria.icono} {categoria.nombre}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.categoriaId && <p className="text-sm text-red-600">{errors.categoriaId}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="proveedorId">Proveedor</Label>
                  <Select
                    value={formData.proveedorId}
                    onValueChange={(value) => handleChange('proveedorId', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar proveedor" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sin_proveedor">Sin proveedor</SelectItem>
                      {proveedores.filter(p => p.activo).map((proveedor) => (
                        <SelectItem key={proveedor.id} value={proveedor.id}>
                          {proveedor.nombre}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Precios y stock */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Precios y Stock</h3>
              
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="precioCompra">Precio de Compra *</Label>
                  <Input
                    id="precioCompra"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.precioCompra}
                    onChange={(e) => handleChange('precioCompra', e.target.value)}
                    placeholder="0.00"
                  />
                  {errors.precioCompra && <p className="text-sm text-red-600">{errors.precioCompra}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="precioVenta">Precio de Venta *</Label>
                  <Input
                    id="precioVenta"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.precioVenta}
                    onChange={(e) => handleChange('precioVenta', e.target.value)}
                    placeholder="0.00"
                  />
                  {errors.precioVenta && <p className="text-sm text-red-600">{errors.precioVenta}</p>}
                </div>
              </div>

              {/* Margen de ganancia calculado */}
              {formData.precioCompra && formData.precioVenta && (
                <div className="p-3 bg-green-50 rounded-lg">
                  <p className="text-sm text-green-800">
                    <strong>Margen de Ganancia: {margenGanancia().toFixed(1)}%</strong>
                  </p>
                  <p className="text-xs text-green-600">
                    Ganancia por unidad: ${(Number(formData.precioVenta) - Number(formData.precioCompra)).toFixed(2)}
                  </p>
                </div>
              )}

              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="stock">Stock Actual *</Label>
                  <Input
                    id="stock"
                    type="number"
                    min="0"
                    value={formData.stock}
                    onChange={(e) => handleChange('stock', e.target.value)}
                    placeholder="0"
                  />
                  {errors.stock && <p className="text-sm text-red-600">{errors.stock}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="stockMinimo">Stock Mínimo *</Label>
                  <Input
                    id="stockMinimo"
                    type="number"
                    min="0"
                    value={formData.stockMinimo}
                    onChange={(e) => handleChange('stockMinimo', e.target.value)}
                    placeholder="0"
                  />
                  {errors.stockMinimo && <p className="text-sm text-red-600">{errors.stockMinimo}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="stockMaximo">Stock Máximo</Label>
                  <Input
                    id="stockMaximo"
                    type="number"
                    min="0"
                    value={formData.stockMaximo}
                    onChange={(e) => handleChange('stockMaximo', e.target.value)}
                    placeholder="0"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="unidadMedida">Unidad de Medida</Label>
                <Select
                  value={formData.unidadMedida}
                  onValueChange={(value) => handleChange('unidadMedida', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="unidad">Unidad</SelectItem>
                    <SelectItem value="metro">Metro</SelectItem>
                    <SelectItem value="kilo">Kilogramo</SelectItem>
                    <SelectItem value="litro">Litro</SelectItem>
                    <SelectItem value="caja">Caja</SelectItem>
                    <SelectItem value="paquete">Paquete</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Ubicación */}
              <div className="space-y-4">
                <h4 className="font-medium">Ubicación en Tienda</h4>
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="space-y-2">
                    <Label htmlFor="ubicacion">Ubicación</Label>
                    <Input
                      id="ubicacion"
                      value={formData.ubicacion}
                      onChange={(e) => handleChange('ubicacion', e.target.value)}
                      placeholder="Ej: A1-B2"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="pasillo">Pasillo</Label>
                    <Input
                      id="pasillo"
                      value={formData.pasillo}
                      onChange={(e) => handleChange('pasillo', e.target.value)}
                      placeholder="Ej: Pasillo A"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="estante">Estante</Label>
                    <Input
                      id="estante"
                      value={formData.estante}
                      onChange={(e) => handleChange('estante', e.target.value)}
                      placeholder="Ej: Estante 2"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-4 border-t">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit">
              {product ? 'Actualizar' : 'Crear'} Producto
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
