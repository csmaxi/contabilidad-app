'use client';

import React, { useState, useMemo } from 'react';
import { useApp } from '@/contexts/AppContext';
import { formatCurrency, formatDate } from '@/lib/storage';
import { 
  BarChart3, 
  ShoppingCart, 
  ShoppingBag, 
  Package, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Users, 
  AlertTriangle,
  Calculator,
  Download,
  Calendar,
  Filter
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

export default function EstadisticasPage() {
  const { 
    productos, 
    ventas, 
    compras, 
    clientes, 
    transacciones,
    getResumenFinanciero,
    getClienteById
  } = useApp();
  
  const [selectedPeriod, setSelectedPeriod] = useState<'mes' | 'trimestre' | 'año'>('mes');
  const [fechaDesde, setFechaDesde] = useState('');
  const [fechaHasta, setFechaHasta] = useState('');
  const [categoriaFiltro, setCategoriaFiltro] = useState<string>('todos');

  const resumen = getResumenFinanciero();

  // Estadísticas de Compras
  const comprasStats = {
    pendientes: compras.filter(c => c.estado === 'pendiente').length,
    recibidas: compras.filter(c => c.estado === 'recibida').length,
    total: compras.reduce((sum, c) => sum + c.total, 0),
    mesActual: compras.filter(c => {
      const fecha = new Date(c.fecha);
      const hoy = new Date();
      return fecha.getMonth() === hoy.getMonth() && fecha.getFullYear() === hoy.getFullYear();
    }).reduce((sum, c) => sum + c.total, 0)
  };

  // Estadísticas de Ventas
  const ventasStats = {
    hoy: ventas.filter(v => {
      const fecha = new Date(v.fecha);
      const hoy = new Date();
      return fecha.toDateString() === hoy.toDateString();
    }).reduce((sum, v) => sum + v.total, 0),
    mes: ventas.filter(v => {
      const fecha = new Date(v.fecha);
      const hoy = new Date();
      return fecha.getMonth() === hoy.getMonth() && fecha.getFullYear() === hoy.getFullYear();
    }).reduce((sum, v) => sum + v.total, 0),
    total: ventas.reduce((sum, v) => sum + v.total, 0),
    cantidad: ventas.length
  };

  // Estadísticas de Stock
  const stockStats = {
    total: productos.filter(p => p.activo).length,
    stockBajo: productos.filter(p => p.activo && p.stock <= p.stockMinimo && p.stock > 0).length,
    agotados: productos.filter(p => p.activo && p.stock === 0).length,
    valorTotal: productos.filter(p => p.activo).reduce((sum, p) => sum + (p.stock * p.precioCompra), 0),
    valorVenta: productos.filter(p => p.activo).reduce((sum, p) => sum + (p.stock * p.precioVenta), 0)
  };

  // Cálculos por período
  const periodData = useMemo(() => {
    const hoy = new Date();
    let fechaInicio: Date;
    
    switch (selectedPeriod) {
      case 'mes':
        fechaInicio = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
        break;
      case 'trimestre':
        const mesActual = hoy.getMonth();
        const inicioTrimestre = Math.floor(mesActual / 3) * 3;
        fechaInicio = new Date(hoy.getFullYear(), inicioTrimestre, 1);
        break;
      case 'año':
        fechaInicio = new Date(hoy.getFullYear(), 0, 1);
        break;
    }

    const transaccionesPeriodo = transacciones.filter(t => new Date(t.fecha) >= fechaInicio);
    const ventasPeriodo = ventas.filter(v => new Date(v.fecha) >= fechaInicio);
    const comprasPeriodo = compras.filter(c => new Date(c.fecha) >= fechaInicio);

    const ingresosPeriodo = transaccionesPeriodo
      .filter(t => t.tipo === 'ingreso')
      .reduce((sum, t) => sum + t.monto, 0);
    
    const gastosPeriodo = transaccionesPeriodo
      .filter(t => t.tipo === 'gasto')
      .reduce((sum, t) => sum + t.monto, 0);

    return {
      ingresos: ingresosPeriodo,
      gastos: gastosPeriodo,
      beneficio: ingresosPeriodo - gastosPeriodo,
      ventas: ventasPeriodo.length,
      compras: comprasPeriodo.length,
      transacciones: transaccionesPeriodo.length
    };
  }, [transacciones, ventas, compras, selectedPeriod]);

  // Top clientes
  const topClientes = useMemo(() => {
    const clienteVentas: { [key: string]: number } = {};
    
    ventas.forEach(v => {
      if (v.clienteId) {
        clienteVentas[v.clienteId] = (clienteVentas[v.clienteId] || 0) + v.total;
      }
    });

    return Object.entries(clienteVentas)
      .map(([clienteId, total]) => ({
        cliente: getClienteById(clienteId),
        total
      }))
      .filter(item => item.cliente)
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);
  }, [ventas, getClienteById]);

  // Productos más vendidos
  const productosMasVendidos = useMemo(() => {
    const ventasPorProducto: { [key: string]: { cantidad: number; ingresos: number } } = {};
    
    ventas.forEach(venta => {
      venta.items.forEach(item => {
        if (!ventasPorProducto[item.productoId]) {
          ventasPorProducto[item.productoId] = { cantidad: 0, ingresos: 0 };
        }
        ventasPorProducto[item.productoId].cantidad += item.cantidad;
        ventasPorProducto[item.productoId].ingresos += item.total;
      });
    });

    return Object.entries(ventasPorProducto)
      .map(([productoId, datos]) => {
        const producto = productos.find(p => p.id === productoId);
        return {
          productoId,
          nombre: producto?.nombre || 'Producto eliminado',
          cantidadVendida: datos.cantidad,
          ingresos: datos.ingresos
        };
      })
      .sort((a, b) => b.cantidadVendida - a.cantidadVendida)
      .slice(0, 5);
  }, [ventas, productos]);

  // Función para exportar informe
  const handleExportReport = () => {
    const contenido = `
REPORTE DE ESTADÍSTICAS
Fecha: ${new Date().toLocaleDateString('es-AR')}
Período: ${selectedPeriod}

RESUMEN GENERAL
Ingresos Totales: ${formatCurrency(resumen.ingresos)}
Gastos Totales: ${formatCurrency(resumen.gastos)}
Beneficio Total: ${formatCurrency(resumen.beneficio)}

ESTADÍSTICAS DE VENTAS
Ventas Hoy: ${formatCurrency(ventasStats.hoy)}
Ventas del Mes: ${formatCurrency(ventasStats.mes)}
Total Ventas: ${ventasStats.cantidad}
Ticket Promedio: ${ventasStats.cantidad > 0 ? formatCurrency(ventasStats.total / ventasStats.cantidad) : '$0'}

ESTADÍSTICAS DE COMPRAS
Órdenes Pendientes: ${comprasStats.pendientes}
Órdenes Recibidas: ${comprasStats.recibidas}
Total Histórico: ${formatCurrency(comprasStats.total)}
Este Mes: ${formatCurrency(comprasStats.mesActual)}

ESTADÍSTICAS DE STOCK
Total Productos: ${stockStats.total}
Stock Bajo: ${stockStats.stockBajo}
Agotados: ${stockStats.agotados}
Valor Inventario: ${formatCurrency(stockStats.valorTotal)}

TOP 5 CLIENTES
${topClientes.map((item, index) => 
  `${index + 1}. ${item.cliente!.nombre} - ${formatCurrency(item.total)}`
).join('\n')}

PRODUCTOS MÁS VENDIDOS
${productosMasVendidos.map((item, index) => 
  `${index + 1}. ${item.nombre} - ${item.cantidadVendida} unidades - ${formatCurrency(item.ingresos)}`
).join('\n')}
    `;
    
    const blob = new Blob([contenido], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `informe-estadisticas-${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="pb-6 border-b border-border">
        <div className="flex items-center justify-between gap-3 mb-2">
          <div>
            <h1 className="text-3xl font-semibold text-foreground">
              Estadísticas / Reportes
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Ver rendimiento y evolución del negocio
            </p>
          </div>
          <Button onClick={handleExportReport} variant="outline" size="lg">
            <Download className="h-5 w-5 mr-2" />
            Exportar Informe
          </Button>
        </div>
      </div>

      {/* Filtros Rápidos */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filtros Rápidos
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Período</label>
              <div className="flex gap-2">
                {(['mes', 'trimestre', 'año'] as const).map((periodo) => (
                  <Button
                    key={periodo}
                    onClick={() => setSelectedPeriod(periodo)}
                    variant={selectedPeriod === periodo ? 'default' : 'outline'}
                    size="sm"
                    className="flex-1 capitalize"
                  >
                    {periodo}
                  </Button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Fecha Desde</label>
              <Input
                type="date"
                value={fechaDesde}
                onChange={(e) => setFechaDesde(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Fecha Hasta</label>
              <Input
                type="date"
                value={fechaHasta}
                onChange={(e) => setFechaHasta(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Categoría</label>
              <select
                value={categoriaFiltro}
                onChange={(e) => setCategoriaFiltro(e.target.value)}
                className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm"
              >
                <option value="todos">Todas</option>
                <option value="ventas">Ventas</option>
                <option value="compras">Compras</option>
                <option value="stock">Stock</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Resumen General */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="hover:shadow-medium transition-shadow">
          <CardContent className="p-6 text-center">
            <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900/30 inline-flex mb-3">
              <TrendingUp className="h-5 w-5 text-green-600 dark:text-green-500" />
            </div>
            <div className="text-2xl font-semibold mb-1 text-foreground">
              {formatCurrency(resumen.ingresos)}
            </div>
            <h3 className="text-sm font-semibold text-foreground mb-1">Ingresos Totales</h3>
            <p className="text-xs text-muted-foreground">Acumulado histórico</p>
          </CardContent>
        </Card>
        
        <Card className="hover:shadow-medium transition-shadow">
          <CardContent className="p-6 text-center">
            <div className="p-2 rounded-lg bg-red-100 dark:bg-red-900/30 inline-flex mb-3">
              <TrendingDown className="h-5 w-5 text-red-600 dark:text-red-500" />
            </div>
            <div className="text-2xl font-semibold mb-1 text-foreground">
              {formatCurrency(resumen.gastos)}
            </div>
            <h3 className="text-sm font-semibold text-foreground mb-1">Gastos Totales</h3>
            <p className="text-xs text-muted-foreground">Acumulado histórico</p>
          </CardContent>
        </Card>
        
        <Card className="hover:shadow-medium transition-shadow">
          <CardContent className="p-6 text-center">
            <div className={cn(
              "p-2 rounded-lg inline-flex mb-3",
              resumen.beneficio >= 0 
                ? "bg-green-100 dark:bg-green-900/30" 
                : "bg-red-100 dark:bg-red-900/30"
            )}>
              <DollarSign className={cn(
                "h-5 w-5",
                resumen.beneficio >= 0 
                  ? "text-green-600 dark:text-green-500" 
                  : "text-red-600 dark:text-red-500"
              )} />
            </div>
            <div className={cn(
              "text-2xl font-semibold mb-1",
              resumen.beneficio >= 0 ? 'text-foreground' : 'text-destructive'
            )}>
              {formatCurrency(resumen.beneficio)}
            </div>
            <h3 className="text-sm font-semibold text-foreground mb-1">Beneficio Total</h3>
            <p className="text-xs text-muted-foreground">{resumen.beneficio >= 0 ? "Ganancia" : "Pérdida"}</p>
          </CardContent>
        </Card>
        
        <Card className="hover:shadow-medium transition-shadow">
          <CardContent className="p-6 text-center">
            <div className="p-2 rounded-lg bg-muted/50 inline-flex mb-3">
              <Users className="h-5 w-5 text-muted-foreground" />
            </div>
            <div className="text-2xl font-semibold mb-1 text-foreground">
              {clientes.filter(c => c.activo).length}
            </div>
            <h3 className="text-sm font-semibold text-foreground mb-1">Clientes Activos</h3>
            <p className="text-xs text-muted-foreground">Base de clientes</p>
          </CardContent>
        </Card>
      </div>

      {/* Resumen del Período */}
      <Card>
        <CardHeader>
          <CardTitle>Resumen del {selectedPeriod.charAt(0).toUpperCase() + selectedPeriod.slice(1)}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-3">
            <div className="text-center p-4 rounded-lg bg-muted/30">
              <div className="text-2xl font-semibold mb-2 text-foreground">
                {formatCurrency(periodData.ingresos)}
              </div>
              <p className="text-sm text-muted-foreground">Ingresos del {selectedPeriod}</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-muted/30">
              <div className="text-2xl font-semibold mb-2 text-foreground">
                {formatCurrency(periodData.gastos)}
              </div>
              <p className="text-sm text-muted-foreground">Gastos del {selectedPeriod}</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-muted/30">
              <div className={cn(
                "text-2xl font-semibold mb-2",
                periodData.beneficio >= 0 ? 'text-foreground' : 'text-destructive'
              )}>
                {formatCurrency(periodData.beneficio)}
              </div>
              <p className="text-sm text-muted-foreground">Beneficio del {selectedPeriod}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Estadísticas de Compras */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5" />
            Estadísticas de Compras
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            <div className="text-center p-4 rounded-lg bg-muted/30">
              <div className="text-2xl font-semibold text-foreground mb-1">
                {comprasStats.pendientes}
              </div>
              <p className="text-sm text-muted-foreground">Órdenes Pendientes</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-muted/30">
              <div className="text-2xl font-semibold text-foreground mb-1">
                {comprasStats.recibidas}
              </div>
              <p className="text-sm text-muted-foreground">Órdenes Recibidas</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-muted/30">
              <div className="text-2xl font-semibold text-foreground mb-1">
                {formatCurrency(comprasStats.total)}
              </div>
              <p className="text-sm text-muted-foreground">Total Histórico</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-muted/30">
              <div className="text-2xl font-semibold text-foreground mb-1">
                {formatCurrency(comprasStats.mesActual)}
              </div>
              <p className="text-sm text-muted-foreground">Este Mes</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Estadísticas de Ventas */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5" />
            Estadísticas de Ventas
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            <div className="text-center p-4 rounded-lg bg-muted/30">
              <div className="text-2xl font-semibold text-foreground mb-1">
                {formatCurrency(ventasStats.hoy)}
              </div>
              <p className="text-sm text-muted-foreground">Ventas Hoy</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-muted/30">
              <div className="text-2xl font-semibold text-foreground mb-1">
                {formatCurrency(ventasStats.mes)}
              </div>
              <p className="text-sm text-muted-foreground">Ventas del Mes</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-muted/30">
              <div className="text-2xl font-semibold text-foreground mb-1">
                {ventasStats.cantidad}
              </div>
              <p className="text-sm text-muted-foreground">Total Ventas</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-muted/30">
              <div className="text-2xl font-semibold text-foreground mb-1">
                {ventasStats.cantidad > 0 ? formatCurrency(ventasStats.total / ventasStats.cantidad) : '$0'}
              </div>
              <p className="text-sm text-muted-foreground">Ticket Promedio</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Estadísticas de Stock */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Estadísticas de Stock
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-5">
            <div className="text-center p-4 rounded-lg bg-muted/30">
              <Package className="h-6 w-6 mx-auto mb-2 text-muted-foreground" />
              <div className="text-2xl font-semibold text-foreground mb-1">{stockStats.total}</div>
              <p className="text-sm text-muted-foreground">Total Productos</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-muted/30 border-amber-200 dark:border-amber-900/50">
              <AlertTriangle className="h-6 w-6 mx-auto mb-2 text-amber-600 dark:text-amber-500" />
              <div className="text-2xl font-semibold text-foreground mb-1">{stockStats.stockBajo}</div>
              <p className="text-sm text-muted-foreground">Stock Bajo</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-muted/30 border-red-200 dark:border-red-900/50">
              <Package className="h-6 w-6 mx-auto mb-2 text-red-600 dark:text-red-500" />
              <div className="text-2xl font-semibold text-foreground mb-1">{stockStats.agotados}</div>
              <p className="text-sm text-muted-foreground">Agotados</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-muted/30">
              <TrendingUp className="h-6 w-6 mx-auto mb-2 text-muted-foreground" />
              <div className="text-lg font-semibold text-foreground mb-1">
                {formatCurrency(stockStats.valorTotal)}
              </div>
              <p className="text-sm text-muted-foreground">Valor Compra</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-muted/30">
              <BarChart3 className="h-6 w-6 mx-auto mb-2 text-muted-foreground" />
              <div className="text-lg font-semibold text-foreground mb-1">
                {formatCurrency(stockStats.valorVenta)}
              </div>
              <p className="text-sm text-muted-foreground">Valor Venta</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Gráficos Simples */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Gráfico de Ventas por Mes */}
        <Card>
          <CardHeader>
            <CardTitle>Ventas por Mes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Array.from({ length: 6 }, (_, i) => {
                const fecha = new Date();
                fecha.setMonth(fecha.getMonth() - (5 - i));
                const mes = fecha.toLocaleDateString('es-AR', { month: 'short' });
                const ventasMes = ventas.filter(v => {
                  const fechaVenta = new Date(v.fecha);
                  return fechaVenta.getMonth() === fecha.getMonth() && 
                         fechaVenta.getFullYear() === fecha.getFullYear();
                }).reduce((sum, v) => sum + v.total, 0);
                const maxVenta = Math.max(...Array.from({ length: 6 }, (_, j) => {
                  const fechaTemp = new Date();
                  fechaTemp.setMonth(fechaTemp.getMonth() - (5 - j));
                  return ventas.filter(v => {
                    const fechaVenta = new Date(v.fecha);
                    return fechaVenta.getMonth() === fechaTemp.getMonth() && 
                           fechaVenta.getFullYear() === fechaTemp.getFullYear();
                  }).reduce((sum, v) => sum + v.total, 0);
                }));
                const porcentaje = maxVenta > 0 ? (ventasMes / maxVenta) * 100 : 0;
                
                return (
                  <div key={i} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium">{mes}</span>
                      <span className="text-muted-foreground">{formatCurrency(ventasMes)}</span>
                    </div>
                    <div className="h-4 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-green-500 transition-all"
                        style={{ width: `${porcentaje}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Gráfico de Compras por Mes */}
        <Card>
          <CardHeader>
            <CardTitle>Compras por Mes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Array.from({ length: 6 }, (_, i) => {
                const fecha = new Date();
                fecha.setMonth(fecha.getMonth() - (5 - i));
                const mes = fecha.toLocaleDateString('es-AR', { month: 'short' });
                const comprasMes = compras.filter(c => {
                  const fechaCompra = new Date(c.fecha);
                  return fechaCompra.getMonth() === fecha.getMonth() && 
                         fechaCompra.getFullYear() === fecha.getFullYear();
                }).reduce((sum, c) => sum + c.total, 0);
                const maxCompra = Math.max(...Array.from({ length: 6 }, (_, j) => {
                  const fechaTemp = new Date();
                  fechaTemp.setMonth(fechaTemp.getMonth() - (5 - j));
                  return compras.filter(c => {
                    const fechaCompra = new Date(c.fecha);
                    return fechaCompra.getMonth() === fechaTemp.getMonth() && 
                           fechaCompra.getFullYear() === fechaTemp.getFullYear();
                  }).reduce((sum, c) => sum + c.total, 0);
                }));
                const porcentaje = maxCompra > 0 ? (comprasMes / maxCompra) * 100 : 0;
                
                return (
                  <div key={i} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium">{mes}</span>
                      <span className="text-muted-foreground">{formatCurrency(comprasMes)}</span>
                    </div>
                    <div className="h-4 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-red-500 transition-all"
                        style={{ width: `${porcentaje}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Productos Más Vendidos */}
      <Card>
        <CardHeader>
          <CardTitle>Productos Más Vendidos</CardTitle>
        </CardHeader>
        <CardContent>
          {productosMasVendidos.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              No hay datos de productos vendidos disponibles
            </p>
          ) : (
            <div className="space-y-3">
              {productosMasVendidos.map((item, index) => {
                const maxVendido = productosMasVendidos[0]?.cantidadVendida || 1;
                const porcentaje = (item.cantidadVendida / maxVendido) * 100;
                
                return (
                  <div 
                    key={item.productoId}
                    className="space-y-2"
                  >
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center font-semibold text-primary">
                          {index + 1}
                        </div>
                        <div>
                          <p className="font-semibold text-foreground">{item.nombre}</p>
                          <p className="text-sm text-muted-foreground">
                            {item.cantidadVendida} unidades vendidas
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-foreground">
                          {formatCurrency(item.ingresos)}
                        </p>
                      </div>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-primary transition-all"
                        style={{ width: `${porcentaje}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Top Clientes */}
      <Card>
        <CardHeader>
          <CardTitle>Clientes Principales</CardTitle>
        </CardHeader>
        <CardContent>
          {topClientes.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              No hay datos de clientes disponibles
            </p>
          ) : (
            <div className="space-y-3">
              {topClientes.map((item, index) => {
                const maxCliente = topClientes[0]?.total || 1;
                const porcentaje = (item.total / maxCliente) * 100;
                
                return (
                  <div 
                    key={item.cliente!.id}
                    className="space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-muted/50 flex items-center justify-center font-semibold text-foreground">
                          {index + 1}
                        </div>
                        <div>
                          <h4 className="font-semibold text-foreground">{item.cliente!.nombre}</h4>
                          <p className="text-sm text-muted-foreground">{item.cliente!.email}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-lg text-foreground">
                          {formatCurrency(item.total)}
                        </div>
                      </div>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-blue-500 transition-all"
                        style={{ width: `${porcentaje}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Análisis por Categorías */}
      <Card>
        <CardHeader>
          <CardTitle>Análisis por Categorías</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {(['Ventas Mostrador', 'Compra Mercadería', 'Servicios', 'Alquiler', 'Impuestos'] as const).map((categoria) => {
              const transaccionesCategoria = transacciones.filter(t => t.categoria === categoria);
              const total = transaccionesCategoria.reduce((sum, t) => 
                t.tipo === 'ingreso' ? sum + t.monto : sum - t.monto, 0
              );
              const cantidad = transaccionesCategoria.length;
              
              if (cantidad === 0) return null;
              
              return (
                <div 
                  key={categoria}
                  className="flex items-center justify-between p-4 rounded-lg border border-border bg-card hover:shadow-soft transition-shadow"
                >
                  <div>
                    <h4 className="font-semibold text-foreground">{categoria}</h4>
                    <p className="text-sm text-muted-foreground">{cantidad} transacciones</p>
                  </div>
                  <div className="text-right">
                    <div className={cn(
                      "font-semibold text-lg",
                      total >= 0 ? 'text-green-600' : 'text-red-600'
                    )}>
                      {formatCurrency(Math.abs(total))}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {total >= 0 ? 'Ingreso' : 'Gasto'}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

