'use client';

import React, { useState, useMemo } from 'react';
import { useApp } from '@/contexts/AppContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Search, Pencil, Trash2, AlertTriangle } from 'lucide-react';
import { formatCurrency } from '@/lib/storage';
import { Producto } from '@/types';
import ProductoDialog from './ProductoDialog';

export default function ProductosPage() {
  const { 
    productos, 
    categorias, 
    deleteProducto, 
    getCategoriaById 
  } = useApp();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategoria, setFilterCategoria] = useState<string>('todos');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Producto | null>(null);

  // Filtrar productos
  const filteredProducts = useMemo(() => {
    return productos
      .filter(producto => {
        const matchesSearch = 
          producto.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
          producto.codigo.toLowerCase().includes(searchTerm.toLowerCase());
        
        const matchesCategoria = filterCategoria === 'todos' || producto.categoriaId === filterCategoria;
        
        return matchesSearch && matchesCategoria && producto.activo;
      })
      .sort((a, b) => a.nombre.localeCompare(b.nombre));
  }, [productos, searchTerm, filterCategoria]);

  const handleEdit = (producto: Producto) => {
    setEditingProduct(producto);
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    const producto = productos.find(p => p.id === id);
    if (!producto) return;
    
    if (confirm(`¿Estás seguro de que quieres eliminar "${producto.nombre}"?`)) {
      deleteProducto(id);
    }
  };

  const handleDialogClose = () => {
    setIsDialogOpen(false);
    setEditingProduct(null);
  };

  const getStockStatus = (producto: Producto) => {
    if (producto.stock === 0) return { status: 'Agotado', color: 'text-red-600' };
    if (producto.stock <= producto.stockMinimo) return { status: 'Stock Bajo', color: 'text-orange-600' };
    return { status: 'Normal', color: 'text-green-600' };
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="border-b border-gray-200 pb-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold text-gray-900">Productos</h1>
            <p className="text-sm sm:text-base text-gray-600">
              Gestiona tu inventario de productos
            </p>
          </div>
          <Button 
            onClick={() => setIsDialogOpen(true)}
            className="bg-blue-600 hover:bg-blue-700 w-full sm:w-auto"
          >
            <Plus className="h-4 w-4 mr-2" />
            Nuevo Producto
          </Button>
        </div>
      </div>

      {/* Filtros */}
      <Card className="border border-gray-200">
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Buscar productos..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <Select value={filterCategoria} onValueChange={setFilterCategoria}>
              <SelectTrigger className="w-full sm:w-[200px]">
                <SelectValue placeholder="Categoría" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todas las categorías</SelectItem>
                {categorias.filter(c => c.activa).map((categoria) => (
                  <SelectItem key={categoria.id} value={categoria.id}>
                    {categoria.nombre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Lista de productos */}
      <Card className="border border-gray-200">
        <CardHeader>
          <CardTitle className="text-lg sm:text-xl">
            Productos ({filteredProducts.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredProducts.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 mb-4">
                {searchTerm || filterCategoria !== 'todos'
                  ? 'No se encontraron productos'
                  : 'No hay productos registrados'}
              </p>
              <Button 
                onClick={() => setIsDialogOpen(true)}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Plus className="h-4 w-4 mr-2" />
                Crear primer producto
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto -mx-4 sm:mx-0">
              <div className="inline-block min-w-full align-middle">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left py-3 px-2 sm:px-4 font-medium text-gray-700 text-xs sm:text-sm">Código</th>
                      <th className="text-left py-3 px-2 sm:px-4 font-medium text-gray-700 text-xs sm:text-sm">Producto</th>
                      <th className="hidden md:table-cell text-left py-3 px-2 sm:px-4 font-medium text-gray-700 text-xs sm:text-sm">Categoría</th>
                      <th className="text-right py-3 px-2 sm:px-4 font-medium text-gray-700 text-xs sm:text-sm">Stock</th>
                      <th className="text-right py-3 px-2 sm:px-4 font-medium text-gray-700 text-xs sm:text-sm">Precio</th>
                      <th className="hidden sm:table-cell text-center py-3 px-2 sm:px-4 font-medium text-gray-700 text-xs sm:text-sm">Estado</th>
                      <th className="text-center py-3 px-2 sm:px-4 font-medium text-gray-700 text-xs sm:text-sm">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredProducts.map((producto) => {
                      const categoria = getCategoriaById(producto.categoriaId);
                      const stockStatus = getStockStatus(producto);
                      
                      return (
                        <tr key={producto.id} className="hover:bg-gray-50">
                          <td className="py-3 px-2 sm:px-4 font-mono text-xs sm:text-sm text-gray-600 whitespace-nowrap">
                            {producto.codigo}
                          </td>
                          <td className="py-3 px-2 sm:px-4">
                            <div>
                              <p className="font-medium text-gray-900 text-xs sm:text-sm">{producto.nombre}</p>
                              {producto.descripcion && (
                                <p className="text-xs text-gray-500 hidden sm:block">{producto.descripcion}</p>
                              )}
                              <p className="text-xs text-gray-500 sm:hidden md:hidden">
                                {categoria?.nombre || 'Sin categoría'}
                              </p>
                            </div>
                          </td>
                          <td className="hidden md:table-cell py-3 px-2 sm:px-4 text-xs sm:text-sm text-gray-600">
                            {categoria?.nombre || 'Sin categoría'}
                          </td>
                          <td className="py-3 px-2 sm:px-4 text-right">
                            <div className="flex items-center justify-end gap-1">
                              <span className="font-medium text-xs sm:text-sm">{producto.stock}</span>
                              {producto.stock <= producto.stockMinimo && (
                                <AlertTriangle className="h-4 w-4 text-orange-500 flex-shrink-0" />
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-2 sm:px-4 text-right font-medium text-xs sm:text-sm whitespace-nowrap">
                            {formatCurrency(producto.precioVenta)}
                          </td>
                          <td className="hidden sm:table-cell py-3 px-2 sm:px-4 text-center">
                            <span className={`text-xs sm:text-sm font-medium ${stockStatus.color}`}>
                              {stockStatus.status}
                            </span>
                          </td>
                          <td className="py-3 px-2 sm:px-4">
                            <div className="flex items-center justify-center gap-1 sm:gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleEdit(producto)}
                                className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 h-8 w-8 p-0"
                              >
                                <Pencil className="h-3 w-3 sm:h-4 sm:w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDelete(producto.id)}
                                className="text-red-600 hover:text-red-700 hover:bg-red-50 h-8 w-8 p-0"
                              >
                                <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialog para crear/editar producto */}
      <ProductoDialog
        isOpen={isDialogOpen}
        onClose={handleDialogClose}
        product={editingProduct}
      />
    </div>
  );
}