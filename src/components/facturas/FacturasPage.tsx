'use client';

import React, { useState } from 'react';
import { useApp } from '@/contexts/AppContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Search, Pencil, Trash2, Eye, FileText } from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/storage';
import { Factura } from '@/types';
import FacturaDialog from './FacturaDialog';

export default function FacturasPage() {
  const { facturas, deleteFactura, getClienteById } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('todas');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<Factura | null>(null);

  // Filtrar facturas
  const filteredInvoices = facturas.filter((factura) => {
    const cliente = getClienteById(factura.clienteId);
    const matchesSearch = factura.numero.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (cliente && cliente.nombre.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus = filterStatus === 'todas' || factura.estado === filterStatus;
    
    return matchesSearch && matchesStatus;
  }).sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());

  const handleEdit = (factura: Factura) => {
    setEditingInvoice(factura);
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('¿Estás seguro de que quieres eliminar esta factura?')) {
      deleteFactura(id);
    }
  };

  const handleDialogClose = () => {
    setIsDialogOpen(false);
    setEditingInvoice(null);
  };

  // Calcular totales
  const totales = {
    todas: facturas.length,
    pendientes: facturas.filter(f => f.estado === 'pendiente').length,
    pagadas: facturas.filter(f => f.estado === 'pagada').length,
    vencidas: facturas.filter(f => f.estado === 'vencida').length,
    montoTotal: facturas.reduce((sum, f) => sum + f.total, 0),
    montoPendiente: facturas.filter(f => f.estado === 'pendiente').reduce((sum, f) => sum + f.total, 0),
  };

  const getStatusColor = (estado: string) => {
    switch (estado) {
      case 'pendiente':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'pagada':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'vencida':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusLabel = (estado: string) => {
    switch (estado) {
      case 'pendiente':
        return 'Pendiente';
      case 'pagada':
        return 'Pagada';
      case 'vencida':
        return 'Vencida';
      default:
        return estado;
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Facturas</h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            Gestiona todas tus facturas y cobros
          </p>
        </div>
        <Button onClick={() => setIsDialogOpen(true)} className="w-full sm:w-auto">
          <Plus className="h-4 w-4 mr-2" />
          Nueva Factura
        </Button>
      </div>

      {/* Resumen */}
      <div className="grid gap-4 grid-cols-2 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium text-blue-600">
              Total Facturas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl sm:text-2xl font-bold">{totales.todas}</div>
            <p className="text-xs text-muted-foreground truncate">
              Facturado: {formatCurrency(totales.montoTotal)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium text-yellow-600">
              Pendientes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl sm:text-2xl font-bold text-yellow-600">{totales.pendientes}</div>
            <p className="text-xs text-muted-foreground truncate">
              Por cobrar: {formatCurrency(totales.montoPendiente)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium text-green-600">
              Pagadas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl sm:text-2xl font-bold text-green-600">{totales.pagadas}</div>
            <p className="text-xs text-muted-foreground">
              Cobradas este mes
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium text-red-600">
              Vencidas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl sm:text-2xl font-bold text-red-600">{totales.vencidas}</div>
            <p className="text-xs text-muted-foreground">
              Requieren seguimiento
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filtros */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar por número de factura o cliente..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Estado" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todas">Todas</SelectItem>
                <SelectItem value="pendiente">Pendientes</SelectItem>
                <SelectItem value="pagada">Pagadas</SelectItem>
                <SelectItem value="vencida">Vencidas</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Lista de facturas */}
      <Card>
        <CardHeader>
          <CardTitle>
            Facturas ({filteredInvoices.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredInvoices.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground mb-4">
                {searchTerm || filterStatus !== 'todas' 
                  ? 'No se encontraron facturas con los filtros aplicados' 
                  : 'No hay facturas registradas'}
              </p>
              <Button onClick={() => setIsDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Crear primera factura
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredInvoices.map((factura) => {
                const cliente = getClienteById(factura.clienteId);
                const isVencida = factura.estado === 'pendiente' && 
                                 new Date(factura.fechaVencimiento) < new Date();
                
                return (
                  <div
                    key={factura.id}
                    className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-lg border hover:bg-accent/50 transition-colors"
                  >
                    <div className="flex items-start sm:items-center space-x-4 flex-1 min-w-0">
                      <div className="flex flex-col min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <h3 className="font-medium text-sm sm:text-base">{factura.numero}</h3>
                          <Badge className={getStatusColor(isVencida ? 'vencida' : factura.estado)}>
                            {getStatusLabel(isVencida ? 'vencida' : factura.estado)}
                          </Badge>
                        </div>
                        
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-muted-foreground">
                          <span className="truncate">Cliente: {cliente?.nombre || 'Cliente eliminado'}</span>
                          <span className="whitespace-nowrap">Fecha: {formatDate(factura.fecha)}</span>
                          <span className="whitespace-nowrap hidden sm:inline">Vencimiento: {formatDate(factura.fechaVencimiento)}</span>
                          <span className="whitespace-nowrap">{factura.items.length} item{factura.items.length !== 1 ? 's' : ''}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between sm:justify-end gap-4 w-full sm:w-auto">
                      <div className="text-left sm:text-right">
                        <div className="text-base sm:text-lg font-semibold">
                          {formatCurrency(factura.total)}
                        </div>
                        <div className="text-xs sm:text-sm text-muted-foreground hidden sm:block">
                          Subtotal: {formatCurrency(factura.subtotal)}
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-1 sm:space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {/* TODO: Ver factura */}}
                          className="h-8 w-8 p-0"
                        >
                          <Eye className="h-3 w-3 sm:h-4 sm:w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(factura)}
                          className="h-8 w-8 p-0"
                        >
                          <Pencil className="h-3 w-3 sm:h-4 sm:w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(factura.id)}
                          className="text-destructive hover:text-destructive h-8 w-8 p-0"
                        >
                          <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialog para crear/editar factura */}
      <FacturaDialog
        isOpen={isDialogOpen}
        onClose={handleDialogClose}
        invoice={editingInvoice}
      />
    </div>
  );
}
