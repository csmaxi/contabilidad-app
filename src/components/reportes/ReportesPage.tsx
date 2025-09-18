'use client';

import React, { useState, useMemo } from 'react';
import { useApp } from '@/contexts/AppContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { formatCurrency } from '@/lib/storage';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Download, Calendar, TrendingUp, TrendingDown } from 'lucide-react';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

export default function ReportesPage() {
  const { transacciones, facturas, clientes } = useApp();
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [reportType, setReportType] = useState('general');


  // Filtrar datos por fechas si están definidas
  const filteredTransactions = useMemo(() => {
    if (!dateFrom && !dateTo) return transacciones;
    
    return transacciones.filter(t => {
      const transactionDate = new Date(t.fecha);
      const fromDate = dateFrom ? new Date(dateFrom) : null;
      const toDate = dateTo ? new Date(dateTo) : null;
      
      if (fromDate && transactionDate < fromDate) return false;
      if (toDate && transactionDate > toDate) return false;
      
      return true;
    });
  }, [transacciones, dateFrom, dateTo]);

  // Datos para gráfico de ingresos vs gastos por categoría
  const categoryData = useMemo(() => {
    const categories: { [key: string]: { ingresos: number; gastos: number } } = {};
    
    filteredTransactions.forEach(t => {
      if (!categories[t.categoria]) {
        categories[t.categoria] = { ingresos: 0, gastos: 0 };
      }
      if (t.tipo === 'ingreso') {
        categories[t.categoria].ingresos += t.monto;
      } else {
        categories[t.categoria].gastos += t.monto;
      }
    });

    return Object.entries(categories).map(([category, data]) => ({
      categoria: category,
      ingresos: data.ingresos,
      gastos: data.gastos,
      neto: data.ingresos - data.gastos,
    }));
  }, [filteredTransactions]);

  // Datos para gráfico circular de gastos por categoría
  const expensesByCategory = useMemo(() => {
    const expenses: { [key: string]: number } = {};
    
    filteredTransactions
      .filter(t => t.tipo === 'gasto')
      .forEach(t => {
        expenses[t.categoria] = (expenses[t.categoria] || 0) + t.monto;
      });

    return Object.entries(expenses).map(([name, value]) => ({
      name,
      value,
    }));
  }, [filteredTransactions]);

  // Datos para evolución mensual
  const monthlyEvolution = useMemo(() => {
    const monthlyData: { [key: string]: { ingresos: number; gastos: number } } = {};
    
    filteredTransactions.forEach(t => {
      const date = new Date(t.fecha);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      
      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = { ingresos: 0, gastos: 0 };
      }
      
      if (t.tipo === 'ingreso') {
        monthlyData[monthKey].ingresos += t.monto;
      } else {
        monthlyData[monthKey].gastos += t.monto;
      }
    });

    return Object.entries(monthlyData)
      .map(([month, data]) => ({
        mes: new Date(month + '-01').toLocaleDateString('es-ES', { 
          month: 'short', 
          year: 'numeric' 
        }),
        ingresos: data.ingresos,
        gastos: data.gastos,
        beneficio: data.ingresos - data.gastos,
      }))
      .sort((a, b) => a.mes.localeCompare(b.mes));
  }, [filteredTransactions]);

  // Top clientes por ingresos
  const topClients = useMemo(() => {
    const clientRevenue: { [key: string]: number } = {};
    
    filteredTransactions
      .filter(t => t.tipo === 'ingreso' && t.clienteId)
      .forEach(t => {
        clientRevenue[t.clienteId!] = (clientRevenue[t.clienteId!] || 0) + t.monto;
      });

    return Object.entries(clientRevenue)
      .map(([clientId, revenue]) => {
        const client = clientes.find(c => c.id === clientId);
        return {
          id: clientId,
          nombre: client?.nombre || 'Cliente eliminado',
          ingresos: revenue,
        };
      })
      .sort((a, b) => b.ingresos - a.ingresos)
      .slice(0, 5);
  }, [filteredTransactions, clientes]);

  // Estadísticas de facturas
  const invoiceStats = useMemo(() => {
    const stats = {
      total: facturas.length,
      pendientes: facturas.filter(f => f.estado === 'pendiente').length,
      vencidas: facturas.filter(f => 
        f.estado === 'pendiente' && new Date(f.fechaVencimiento) < new Date()
      ).length,
      promedioPago: 0,
      totalPendiente: facturas
        .filter(f => f.estado === 'pendiente')
        .reduce((sum, f) => sum + f.total, 0),
    };

    // Calcular promedio de días para el pago
    const paidInvoices = facturas.filter(f => f.estado === 'pagada');
    if (paidInvoices.length > 0) {
      const totalDays = paidInvoices.reduce((sum, f) => {
        const daysDiff = Math.floor(
          (new Date(f.fechaVencimiento).getTime() - new Date(f.fecha).getTime()) / (1000 * 60 * 60 * 24)
        );
        return sum + daysDiff;
      }, 0);
      stats.promedioPago = Math.round(totalDays / paidInvoices.length);
    }

    return stats;
  }, [facturas]);

  const exportReport = () => {
    // TODO: Implementar exportación a CSV/PDF
    alert('Funcionalidad de exportación próximamente disponible');
  };

  const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{color: string; dataKey: string; value: number}>; label?: string }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background border border-border rounded-lg p-3 shadow-md">
          <p className="font-medium">{label}</p>
          {payload.map((entry, index: number) => (
            <p key={index} style={{ color: entry.color }} className="text-sm">
              {`${entry.dataKey}: ${formatCurrency(entry.value)}`}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Reportes Financieros</h1>
          <p className="text-muted-foreground">
            Analiza el rendimiento de tu negocio
          </p>
        </div>
        <Button onClick={exportReport}>
          <Download className="h-4 w-4 mr-2" />
          Exportar Reporte
        </Button>
      </div>

      {/* Filtros */}
      <Card>
        <CardHeader>
          <CardTitle>Filtros de Reporte</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            <div className="space-y-2">
              <Label htmlFor="dateFrom">Desde</Label>
              <Input
                id="dateFrom"
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="dateTo">Hasta</Label>
              <Input
                id="dateTo"
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <Label>Tipo de Reporte</Label>
              <Select value={reportType} onValueChange={setReportType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="general">General</SelectItem>
                  <SelectItem value="ingresos">Solo Ingresos</SelectItem>
                  <SelectItem value="gastos">Solo Gastos</SelectItem>
                  <SelectItem value="clientes">Por Clientes</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex items-end">
              <Button 
                variant="outline" 
                onClick={() => {
                  setDateFrom('');
                  setDateTo('');
                  setReportType('general');
                }}
              >
                Limpiar Filtros
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Resumen general */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ingresos del Período</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(
                filteredTransactions
                  .filter(t => t.tipo === 'ingreso')
                  .reduce((sum, t) => sum + t.monto, 0)
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Gastos del Período</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {formatCurrency(
                filteredTransactions
                  .filter(t => t.tipo === 'gasto')
                  .reduce((sum, t) => sum + t.monto, 0)
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Facturas Pendientes</CardTitle>
            <Calendar className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {formatCurrency(invoiceStats.totalPendiente)}
            </div>
            <p className="text-xs text-muted-foreground">
              {invoiceStats.pendientes} facturas
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Promedio de Pago</CardTitle>
            <Calendar className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {invoiceStats.promedioPago} días
            </div>
            <p className="text-xs text-muted-foreground">
              Tiempo promedio de cobro
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Gráficos */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Evolución mensual */}
        <Card>
          <CardHeader>
            <CardTitle>Evolución Mensual</CardTitle>
            <CardDescription>Ingresos vs Gastos por mes</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyEvolution}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis dataKey="mes" fontSize={12} />
                  <YAxis fontSize={12} tickFormatter={(value) => formatCurrency(value)} />
                  <Tooltip content={<CustomTooltip />} />
                  <Line 
                    type="monotone" 
                    dataKey="ingresos" 
                    stroke="#10b981" 
                    strokeWidth={2}
                    name="Ingresos"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="gastos" 
                    stroke="#ef4444" 
                    strokeWidth={2}
                    name="Gastos"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Gastos por categoría */}
        <Card>
          <CardHeader>
            <CardTitle>Distribución de Gastos</CardTitle>
            <CardDescription>Gastos por categoría</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={expensesByCategory}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {expensesByCategory.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Análisis por categorías */}
      <Card>
        <CardHeader>
          <CardTitle>Análisis por Categorías</CardTitle>
          <CardDescription>Comparación de ingresos y gastos por categoría</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis dataKey="categoria" fontSize={12} />
                <YAxis fontSize={12} tickFormatter={(value) => formatCurrency(value)} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="ingresos" fill="#10b981" name="Ingresos" />
                <Bar dataKey="gastos" fill="#ef4444" name="Gastos" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Top clientes */}
      <Card>
        <CardHeader>
          <CardTitle>Top 5 Clientes por Ingresos</CardTitle>
        </CardHeader>
        <CardContent>
          {topClients.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">
              No hay datos de clientes para mostrar
            </p>
          ) : (
            <div className="space-y-4">
              {topClients.map((client, index) => (
                <div key={client.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-semibold">
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium">{client.nombre}</p>
                      <p className="text-sm text-muted-foreground">Cliente</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-green-600">
                      {formatCurrency(client.ingresos)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
