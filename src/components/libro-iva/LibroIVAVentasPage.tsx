'use client';

import React, { useState, useMemo } from 'react';
import { useApp } from '@/contexts/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { formatCurrency, formatDate } from '@/lib/storage';
import { obtenerDescripcionTipoComprobante, formatearNumeroComprobante } from '@/lib/fiscal';
import { Factura, TipoComprobante } from '@/types';
import { FileText, Download, Calendar, Search } from 'lucide-react';

export default function LibroIVAVentasPage() {
  const { facturas, clientes, getClienteById } = useApp();
  
  const [fechaDesde, setFechaDesde] = useState(() => {
    const hoy = new Date();
    return new Date(hoy.getFullYear(), hoy.getMonth(), 1).toISOString().split('T')[0];
  });
  
  const [fechaHasta, setFechaHasta] = useState(() => {
    const hoy = new Date();
    return new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0).toISOString().split('T')[0];
  });
  
  const [tipoComprobante, setTipoComprobante] = useState<string>('todos');
  const [searchTerm, setSearchTerm] = useState('');

  // Filtrar facturas según los criterios
  const facturasFiltradas = useMemo(() => {
    let filtradas = facturas.filter(factura => {
      const fechaFactura = new Date(factura.fecha);
      const desde = new Date(fechaDesde);
      const hasta = new Date(fechaHasta);
      hasta.setHours(23, 59, 59, 999);
      
      const enRango = fechaFactura >= desde && fechaFactura <= hasta;
      const tipoMatch = tipoComprobante === 'todos' || factura.tipoComprobante === tipoComprobante;
      
      const cliente = getClienteById(factura.clienteId);
      const matchSearch = !searchTerm || 
        factura.numero.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (cliente?.nombre.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (cliente?.cuit?.includes(searchTerm));
      
      return enRango && tipoMatch && matchSearch && factura.estado !== 'anulada';
    });
    
    return filtradas.sort((a, b) => new Date(a.fecha).getTime() - new Date(b.fecha).getTime());
  }, [facturas, fechaDesde, fechaHasta, tipoComprobante, searchTerm, getClienteById]);

  // Calcular totales
  const totales = useMemo(() => {
    return facturasFiltradas.reduce((acc, factura) => {
      acc.baseImponible += factura.baseImponible || factura.subtotal;
      acc.importeIVA += factura.importeIVA || 0;
      acc.total += factura.total;
      return acc;
    }, { baseImponible: 0, importeIVA: 0, total: 0 });
  }, [facturasFiltradas]);

  // Exportar a CSV
  const exportarCSV = () => {
    const headers = [
      'Fecha',
      'Punto Venta',
      'Número Comprobante',
      'Tipo',
      'Cliente',
      'CUIT',
      'Condición Fiscal',
      'Base Imponible',
      'Alicuota IVA',
      'Importe IVA',
      'Total',
      'Estado'
    ];

    const rows = facturasFiltradas.map(factura => {
      const cliente = getClienteById(factura.clienteId);
      const numeroFormateado = factura.puntoVenta && factura.numeroComprobante
        ? formatearNumeroComprobante(`${factura.puntoVenta.toString().padStart(4, '0')}-${factura.numeroComprobante.toString().padStart(8, '0')}`)
        : factura.numero;

      return [
        formatDate(factura.fecha),
        factura.puntoVenta?.toString() || '',
        numeroFormateado,
        factura.tipoComprobante,
        cliente?.nombre || '',
        cliente?.cuit || '',
        cliente?.condicionFiscal || '',
        (factura.baseImponible || factura.subtotal).toFixed(2),
        `${factura.alicuotaIVA || 21}%`,
        (factura.importeIVA || 0).toFixed(2),
        factura.total.toFixed(2),
        factura.estado
      ];
    });

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `libro_iva_ventas_${fechaDesde}_${fechaHasta}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Libro IVA Ventas</h1>
          <p className="text-muted-foreground">
            Registro de comprobantes fiscales emitidos según normativa AFIP
          </p>
        </div>
        <Button onClick={exportarCSV}>
          <Download className="h-4 w-4 mr-2" />
          Exportar CSV
        </Button>
      </div>

      {/* Filtros */}
      <Card>
        <CardHeader>
          <CardTitle>Filtros</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <Label htmlFor="fechaDesde">Fecha Desde</Label>
              <Input
                id="fechaDesde"
                type="date"
                value={fechaDesde}
                onChange={(e) => setFechaDesde(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="fechaHasta">Fecha Hasta</Label>
              <Input
                id="fechaHasta"
                type="date"
                value={fechaHasta}
                onChange={(e) => setFechaHasta(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tipoComprobante">Tipo Comprobante</Label>
              <Select value={tipoComprobante} onValueChange={setTipoComprobante}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos</SelectItem>
                  <SelectItem value="A">Factura A</SelectItem>
                  <SelectItem value="B">Factura B</SelectItem>
                  <SelectItem value="C">Factura C</SelectItem>
                  <SelectItem value="E">Factura E</SelectItem>
                  <SelectItem value="M">Factura M</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="search">Buscar</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search"
                  placeholder="Número, cliente, CUIT..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Resumen */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Base Imponible</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totales.baseImponible)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">IVA Percibido</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{formatCurrency(totales.importeIVA)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Facturado</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totales.total)}</div>
          </CardContent>
        </Card>
      </div>

      {/* Tabla de Registros */}
      <Card>
        <CardHeader>
          <CardTitle>
            Registros ({facturasFiltradas.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {facturasFiltradas.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                No hay registros para el período seleccionado
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b border-gray-300 bg-gray-50">
                    <th className="text-left p-3 text-sm font-semibold">Fecha</th>
                    <th className="text-left p-3 text-sm font-semibold">Punto Venta</th>
                    <th className="text-left p-3 text-sm font-semibold">Número</th>
                    <th className="text-left p-3 text-sm font-semibold">Tipo</th>
                    <th className="text-left p-3 text-sm font-semibold">Cliente</th>
                    <th className="text-left p-3 text-sm font-semibold">CUIT</th>
                    <th className="text-left p-3 text-sm font-semibold">Condición Fiscal</th>
                    <th className="text-right p-3 text-sm font-semibold">Base Imponible</th>
                    <th className="text-right p-3 text-sm font-semibold">Alicuota IVA</th>
                    <th className="text-right p-3 text-sm font-semibold">Importe IVA</th>
                    <th className="text-right p-3 text-sm font-semibold">Total</th>
                    <th className="text-left p-3 text-sm font-semibold">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {facturasFiltradas.map((factura) => {
                    const cliente = getClienteById(factura.clienteId);
                    const numeroFormateado = factura.puntoVenta && factura.numeroComprobante
                      ? formatearNumeroComprobante(`${factura.puntoVenta.toString().padStart(4, '0')}-${factura.numeroComprobante.toString().padStart(8, '0')}`)
                      : factura.numero;

                    return (
                      <tr key={factura.id} className="border-b border-gray-200 hover:bg-gray-50">
                        <td className="p-3 text-sm">{formatDate(factura.fecha)}</td>
                        <td className="p-3 text-sm">{factura.puntoVenta?.toString().padStart(4, '0') || '-'}</td>
                        <td className="p-3 text-sm font-mono">{numeroFormateado}</td>
                        <td className="p-3 text-sm">
                          <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs font-semibold">
                            {factura.tipoComprobante}
                          </span>
                        </td>
                        <td className="p-3 text-sm">{cliente?.nombre || 'Cliente eliminado'}</td>
                        <td className="p-3 text-sm font-mono">{cliente?.cuit || '-'}</td>
                        <td className="p-3 text-sm">{cliente?.condicionFiscal || '-'}</td>
                        <td className="p-3 text-sm text-right">{formatCurrency(factura.baseImponible || factura.subtotal)}</td>
                        <td className="p-3 text-sm text-right">{factura.alicuotaIVA || 21}%</td>
                        <td className="p-3 text-sm text-right font-semibold text-green-600">
                          {formatCurrency(factura.importeIVA || 0)}
                        </td>
                        <td className="p-3 text-sm text-right font-semibold">{formatCurrency(factura.total)}</td>
                        <td className="p-3 text-sm">
                          <span className={`px-2 py-1 rounded text-xs ${
                            factura.estado === 'pagada' ? 'bg-green-100 text-green-800' :
                            factura.estado === 'pendiente' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {factura.estado}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-gray-400 bg-gray-100 font-semibold">
                    <td colSpan={7} className="p-3 text-sm text-right">TOTALES:</td>
                    <td className="p-3 text-sm text-right">{formatCurrency(totales.baseImponible)}</td>
                    <td className="p-3 text-sm text-right">-</td>
                    <td className="p-3 text-sm text-right text-green-600">{formatCurrency(totales.importeIVA)}</td>
                    <td className="p-3 text-sm text-right">{formatCurrency(totales.total)}</td>
                    <td className="p-3"></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}


