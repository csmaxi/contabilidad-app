'use client';

import React, { useState, useMemo } from 'react';
import { useApp } from '@/contexts/AppContext';
import { formatCurrency, formatDate } from '@/lib/storage';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Search, Pencil, Trash2, Mail, Phone, Building, FileText, Eye } from 'lucide-react';
import { Proveedor } from '@/types';
import ProveedorDialog from './ProveedorDialog';
import { Badge } from '@/components/ui/badge';

export default function ProveedoresPage() {
  const { proveedores, deleteProveedor, productos, compras } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProvider, setEditingProvider] = useState<Proveedor | null>(null);
  const [expandedProvider, setExpandedProvider] = useState<string | null>(null);

  // Filtrar proveedores según el término de búsqueda
  const filteredProviders = useMemo(() => {
    if (!searchTerm.trim()) {
      return proveedores;
    }
    
    const term = searchTerm.toLowerCase();
    return proveedores.filter(proveedor => {
      return (
        proveedor.nombre.toLowerCase().includes(term) ||
        proveedor.contacto?.toLowerCase().includes(term) ||
        proveedor.telefono?.toLowerCase().includes(term) ||
        proveedor.cuit?.toLowerCase().includes(term) ||
        proveedor.email?.toLowerCase().includes(term)
      );
    });
  }, [proveedores, searchTerm]);

  // Calcular saldo pendiente y compras por proveedor
  const proveedoresConInfo = useMemo(() => {
    return filteredProviders.map(proveedor => {
      const comprasProveedor = compras.filter(c => c.proveedorId === proveedor.id);
      const comprasPendientes = comprasProveedor.filter(c => c.estado === 'pendiente');
      const saldoPendiente = comprasPendientes.reduce((sum, c) => sum + c.total, 0);
      
      return {
        ...proveedor,
        totalCompras: comprasProveedor.length,
        comprasPendientes: comprasPendientes.length,
        saldoPendiente,
        comprasProveedor
      };
    });
  }, [filteredProviders, compras]);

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
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="pb-6 border-b border-border">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold text-foreground">
              Proveedores
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Lista simple de a quién compras
            </p>
          </div>
          <Button 
            onClick={() => setIsDialogOpen(true)}
            className="bg-primary hover:bg-primary/90 w-full sm:w-auto"
            size="lg"
          >
            <Plus className="h-4 w-4 mr-2" />
            Nuevo Proveedor
          </Button>
        </div>
      </div>

      {/* Búsqueda */}
      <Card className="border border-border">
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar proveedores por nombre, contacto, teléfono o CUIT..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Lista de proveedores */}
      <Card className="border border-border">
        <CardHeader>
          <CardTitle>
            Proveedores ({proveedoresConInfo.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {proveedoresConInfo.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-4">
                {searchTerm ? 'No se encontraron proveedores' : 'No hay proveedores registrados'}
              </p>
              <Button 
                onClick={() => setIsDialogOpen(true)}
                className="bg-primary hover:bg-primary/90"
              >
                <Plus className="h-4 w-4 mr-2" />
                Crear primer proveedor
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {proveedoresConInfo.map((proveedor) => (
                <Card key={proveedor.id} className="hover:shadow-medium transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="p-2 rounded-lg bg-muted/50">
                            <Building className="h-5 w-5 text-muted-foreground" />
                          </div>
                          <div>
                            <h3 className="text-lg font-semibold text-foreground">{proveedor.nombre}</h3>
                            {proveedor.cuit && (
                              <p className="text-sm text-muted-foreground font-mono">CUIT: {proveedor.cuit}</p>
                            )}
                          </div>
                        </div>
                        
                        <div className="grid gap-2 md:grid-cols-2 mb-4">
                          <div className="space-y-1 text-sm">
                            <div className="flex items-center gap-2 text-muted-foreground">
                              <Phone className="h-4 w-4" />
                              <span>{proveedor.telefono}</span>
                            </div>
                            {proveedor.email && (
                              <div className="flex items-center gap-2 text-muted-foreground">
                                <Mail className="h-4 w-4" />
                                <span>{proveedor.email}</span>
                              </div>
                            )}
                            {proveedor.direccion && (
                              <p className="text-muted-foreground">{proveedor.direccion}</p>
                            )}
                          </div>
                          
                          <div className="space-y-2">
                            <div className="flex justify-between items-center">
                              <span className="text-sm text-muted-foreground">Total compras:</span>
                              <span className="font-semibold text-foreground">{proveedor.totalCompras}</span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-sm text-muted-foreground">Compras pendientes:</span>
                              <Badge variant={proveedor.comprasPendientes > 0 ? 'destructive' : 'secondary'}>
                                {proveedor.comprasPendientes}
                              </Badge>
                            </div>
                            <div className="flex justify-between items-center pt-2 border-t border-border">
                              <span className="text-sm font-semibold text-foreground">Saldo pendiente:</span>
                              <span className={`font-semibold ${proveedor.saldoPendiente > 0 ? 'text-red-600' : 'text-green-600'}`}>
                                {formatCurrency(proveedor.saldoPendiente)}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Historial de compras (expandible) */}
                        {proveedor.comprasProveedor.length > 0 && (
                          <div className="mt-4">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setExpandedProvider(
                                expandedProvider === proveedor.id ? null : proveedor.id
                              )}
                              className="w-full"
                            >
                              <Eye className="h-4 w-4 mr-2" />
                              {expandedProvider === proveedor.id ? 'Ocultar' : 'Ver'} Historial de Compras
                            </Button>
                            
                            {expandedProvider === proveedor.id && (
                              <div className="mt-4 space-y-2 max-h-60 overflow-y-auto">
                                {proveedor.comprasProveedor.slice().reverse().map((compra) => (
                                  <div key={compra.id} className="flex items-center justify-between p-3 rounded-lg border border-border bg-card">
                                    <div>
                                      <p className="font-medium text-sm text-foreground">{compra.numero}</p>
                                      <p className="text-xs text-muted-foreground">{formatDate(compra.fecha)}</p>
                                    </div>
                                    <div className="text-right">
                                      <Badge variant={compra.estado === 'pendiente' ? 'secondary' : 'default'}>
                                        {compra.estado === 'pendiente' ? 'Pendiente' : 'Pagado'}
                                      </Badge>
                                      <p className="text-sm font-semibold text-foreground mt-1">
                                        {formatCurrency(compra.total)}
                                      </p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                      
                      <div className="flex items-start gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEdit(proveedor)}
                          title="Editar"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(proveedor.id)}
                          title="Eliminar"
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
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