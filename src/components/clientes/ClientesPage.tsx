'use client';

import React, { useState } from 'react';
import { useApp } from '@/contexts/AppContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus, Search, Pencil, Trash2, Mail, Phone, MapPin } from 'lucide-react';
import { formatDate } from '@/lib/storage';
import { Cliente } from '@/types';
import ClienteDialog from './ClienteDialog';

export default function ClientesPage() {
  const { clientes, deleteCliente, transacciones, facturas } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Cliente | null>(null);

  // Filtrar clientes
  const filteredClients = clientes.filter((cliente) => 
    cliente.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cliente.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cliente.telefono.includes(searchTerm)
  ).sort((a, b) => a.nombre.localeCompare(b.nombre));

  const handleEdit = (cliente: Cliente) => {
    setEditingClient(cliente);
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    // Verificar si el cliente tiene transacciones o facturas asociadas
    const hasTransactions = transacciones.some(t => t.clienteId === id);
    const hasInvoices = facturas.some(f => f.clienteId === id);
    
    if (hasTransactions || hasInvoices) {
      alert('No se puede eliminar este cliente porque tiene transacciones o facturas asociadas.');
      return;
    }

    if (confirm('¿Estás seguro de que quieres eliminar este cliente?')) {
      deleteCliente(id);
    }
  };

  const handleDialogClose = () => {
    setIsDialogOpen(false);
    setEditingClient(null);
  };

  // Obtener estadísticas del cliente
  const getClientStats = (clienteId: string) => {
    const clientTransactions = transacciones.filter(t => t.clienteId === clienteId);
    const clientInvoices = facturas.filter(f => f.clienteId === clienteId);
    
    const totalIngresos = clientTransactions
      .filter(t => t.tipo === 'ingreso')
      .reduce((sum, t) => sum + t.monto, 0);
    
    const facturasPendientes = clientInvoices
      .filter(f => f.estado === 'pendiente')
      .reduce((sum, f) => sum + f.total, 0);

    return {
      transacciones: clientTransactions.length,
      facturas: clientInvoices.length,
      ingresos: totalIngresos,
      pendiente: facturasPendientes,
    };
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Clientes</h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            Gestiona tu base de datos de clientes
          </p>
        </div>
        <Button onClick={() => setIsDialogOpen(true)} className="w-full sm:w-auto">
          <Plus className="h-4 w-4 mr-2" />
          Nuevo Cliente
        </Button>
      </div>

      {/* Resumen */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg sm:text-xl">Resumen</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
            <div className="text-center">
              <div className="text-xl sm:text-2xl font-bold text-blue-600">
                {clientes.length}
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground">Total Clientes</p>
            </div>
            <div className="text-center">
              <div className="text-xl sm:text-2xl font-bold text-green-600">
                {clientes.filter(c => {
                  const stats = getClientStats(c.id);
                  return stats.transacciones > 0;
                }).length}
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground">Clientes Activos</p>
            </div>
            <div className="text-center">
              <div className="text-xl sm:text-2xl font-bold text-orange-600">
                {facturas.filter(f => f.estado === 'pendiente').length}
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground">Facturas Pendientes</p>
            </div>
            <div className="text-center">
              <div className="text-xl sm:text-2xl font-bold text-purple-600">
                {clientes.filter(c => {
                  const oneMonthAgo = new Date();
                  oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
                  return new Date(c.fechaCreacion) > oneMonthAgo;
                }).length}
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground">Nuevos (30 días)</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Búsqueda */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar clientes por nombre, email o teléfono..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Lista de clientes */}
      <div className="grid gap-4 sm:gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        {filteredClients.length === 0 ? (
          <Card className="col-span-full">
            <CardContent className="pt-6">
              <div className="text-center py-8">
                <p className="text-muted-foreground mb-4">
                  {searchTerm ? 'No se encontraron clientes' : 'No hay clientes registrados'}
                </p>
                <Button onClick={() => setIsDialogOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  {searchTerm ? 'Crear nuevo cliente' : 'Crear primer cliente'}
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          filteredClients.map((cliente) => {
            const stats = getClientStats(cliente.id);
            
            return (
              <Card key={cliente.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{cliente.nombre}</CardTitle>
                      <div className="flex items-center space-x-2 mt-2">
                        {stats.transacciones > 0 ? (
                          <Badge variant="default" className="bg-green-100 text-green-800">
                            Activo
                          </Badge>
                        ) : (
                          <Badge variant="secondary">
                            Inactivo
                          </Badge>
                        )}
                        {stats.pendiente > 0 && (
                          <Badge variant="outline" className="border-orange-200 text-orange-800">
                            Pendiente
                          </Badge>
                        )}
                      </div>
                    </div>
                    <div className="flex space-x-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(cliente)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(cliente.id)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-3">
                  {/* Información de contacto */}
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2 text-sm">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">{cliente.email}</span>
                    </div>
                    
                    <div className="flex items-center space-x-2 text-sm">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">{cliente.telefono}</span>
                    </div>
                    
                    {cliente.direccion && (
                      <div className="flex items-center space-x-2 text-sm">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <span className="text-muted-foreground text-xs">
                          {cliente.direccion}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Estadísticas */}
                  <div className="pt-3 border-t">
                    <div className="grid grid-cols-2 gap-4 text-center">
                      <div>
                        <div className="text-lg font-semibold text-blue-600">
                          {stats.transacciones}
                        </div>
                        <p className="text-xs text-muted-foreground">Transacciones</p>
                      </div>
                      <div>
                        <div className="text-lg font-semibold text-purple-600">
                          {stats.facturas}
                        </div>
                        <p className="text-xs text-muted-foreground">Facturas</p>
                      </div>
                    </div>
                  </div>

                  {/* Fecha de creación */}
                  <div className="text-xs text-muted-foreground pt-2 border-t">
                    Cliente desde: {formatDate(cliente.fechaCreacion)}
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* Dialog para crear/editar cliente */}
      <ClienteDialog
        isOpen={isDialogOpen}
        onClose={handleDialogClose}
        client={editingClient}
      />
    </div>
  );
}
