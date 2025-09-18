'use client';

import React, { useState, useMemo } from 'react';
import { useApp } from '@/contexts/AppContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Search, Pencil, Trash2, Mail, Phone } from 'lucide-react';
import { Proveedor } from '@/types';
import ProveedorDialog from './ProveedorDialog';

export default function ProveedoresPage() {
  const { proveedores, deleteProveedor, productos } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProvider, setEditingProvider] = useState<Proveedor | null>(null);

  // Filtrar proveedores
  const filteredProviders = useMemo(() => {
    return proveedores.filter((proveedor) => 
      proveedor.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      proveedor.contacto.toLowerCase().includes(searchTerm.toLowerCase()) ||
      proveedor.telefono.includes(searchTerm)
    ).sort((a, b) => a.nombre.localeCompare(b.nombre));
  }, [proveedores, searchTerm]);

  const handleEdit = (proveedor: Proveedor) => {
    setEditingProvider(proveedor);
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    // Verificar si el proveedor tiene productos asociados
    const hasProducts = productos.some(p => p.proveedorId === id);
    
    if (hasProducts) {
      alert('No se puede eliminar este proveedor porque tiene productos asociados.');
      return;
    }

    const proveedor = proveedores.find(p => p.id === id);
    if (proveedor && confirm(`¿Estás seguro de que quieres eliminar "${proveedor.nombre}"?`)) {
      deleteProveedor(id);
    }
  };

  const handleDialogClose = () => {
    setIsDialogOpen(false);
    setEditingProvider(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-gray-200 pb-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Proveedores</h1>
            <p className="text-gray-600">
              Gestiona tu red de proveedores
            </p>
          </div>
          <Button 
            onClick={() => setIsDialogOpen(true)}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            Nuevo Proveedor
          </Button>
        </div>
      </div>

      {/* Búsqueda */}
      <Card className="border border-gray-200">
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Buscar proveedores..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Lista de proveedores */}
      <Card className="border border-gray-200">
        <CardHeader>
          <CardTitle>
            Proveedores ({filteredProviders.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredProviders.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 mb-4">
                {searchTerm ? 'No se encontraron proveedores' : 'No hay proveedores registrados'}
              </p>
              <Button 
                onClick={() => setIsDialogOpen(true)}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Plus className="h-4 w-4 mr-2" />
                Crear primer proveedor
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-2 font-medium text-gray-700">Empresa</th>
                    <th className="text-left py-3 px-2 font-medium text-gray-700">Contacto</th>
                    <th className="text-left py-3 px-2 font-medium text-gray-700">Teléfono</th>
                    <th className="text-left py-3 px-2 font-medium text-gray-700">Email</th>
                    <th className="text-center py-3 px-2 font-medium text-gray-700">Estado</th>
                    <th className="text-center py-3 px-2 font-medium text-gray-700">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProviders.map((proveedor) => (
                    <tr key={proveedor.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-2">
                        <div>
                          <p className="font-medium text-gray-900">{proveedor.nombre}</p>
                          {proveedor.direccion && (
                            <p className="text-sm text-gray-500">{proveedor.direccion}</p>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-2 text-gray-600">
                        {proveedor.contacto}
                      </td>
                      <td className="py-3 px-2 text-gray-600">
                        <div className="flex items-center gap-1">
                          <Phone className="h-4 w-4" />
                          {proveedor.telefono}
                        </div>
                      </td>
                      <td className="py-3 px-2 text-gray-600">
                        {proveedor.email ? (
                          <div className="flex items-center gap-1">
                            <Mail className="h-4 w-4" />
                            {proveedor.email}
                          </div>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                      <td className="py-3 px-2 text-center">
                        <span className={`inline-block px-2 py-1 text-xs rounded-full ${
                          proveedor.activo 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {proveedor.activo ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td className="py-3 px-2">
                        <div className="flex items-center justify-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(proveedor)}
                            className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(proveedor.id)}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialog para crear/editar proveedor */}
      <ProveedorDialog
        isOpen={isDialogOpen}
        onClose={handleDialogClose}
        provider={editingProvider}
      />
    </div>
  );
}