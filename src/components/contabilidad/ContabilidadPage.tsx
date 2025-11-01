'use client';

import React, { useState, useMemo } from 'react';
import { useApp } from '@/contexts/AppContext';
import { formatCurrency, formatDate } from '@/lib/storage';
import { Calculator, Trash2, FileText, Download, TrendingUp, TrendingDown, DollarSign, Receipt } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';

export default function ContabilidadPage() {
  const { 
    transacciones, 
    ventas, 
    compras, 
    addTransaccion,
    deleteTransaccion,
  } = useApp();
  
  const [showTransactions, setShowTransactions] = useState(true);
  const [showAddTransaction, setShowAddTransaction] = useState(false);
  const [newTransaction, setNewTransaction] = useState({
    tipo: 'gasto' as 'ingreso' | 'gasto',
    descripcion: '',
    monto: '',
    categoria: ''
  });

  // Calcular resumen contable
  const resumen = useMemo(() => {
    const totalVentas = ventas.reduce((sum, v) => sum + v.total, 0);
    const totalCompras = compras.reduce((sum, c) => sum + c.total, 0);
    const gananciaBruta = totalVentas - totalCompras;
    
    const ivaVentas = ventas.reduce((sum, v) => sum + (v.impuestos || 0), 0);
    const ivaCompras = compras.reduce((sum, c) => sum + (c.impuestos || 0), 0);
    const impuestosNetos = ivaVentas - ivaCompras;
    
    const ingresos = transacciones
      .filter(t => t.tipo === 'ingreso')
      .reduce((sum, t) => sum + t.monto, 0);
    
    const egresos = transacciones
      .filter(t => t.tipo === 'gasto')
      .reduce((sum, t) => sum + t.monto, 0);
    
    const saldoActual = ingresos - egresos;
    
    return {
      totalVentas,
      totalCompras,
      gananciaBruta,
      impuestosNetos,
      ingresos,
      egresos,
      saldoActual
    };
  }, [ventas, compras, transacciones]);

  const handleAddTransaction = () => {
    if (!newTransaction.descripcion || !newTransaction.monto || !newTransaction.categoria) {
      alert('Completa todos los campos');
      return;
    }

    const transactionData = {
      tipo: newTransaction.tipo,
      descripcion: newTransaction.descripcion,
      monto: Number(newTransaction.monto),
      categoria: newTransaction.categoria,
      fecha: new Date()
    };

    addTransaccion(transactionData);
    setNewTransaction({
      tipo: 'gasto',
      descripcion: '',
      monto: '',
      categoria: ''
    });
    setShowAddTransaction(false);
    alert('Movimiento agregado exitosamente');
  };

  const handleDeleteTransaction = (transactionId: string) => {
    if (confirm('¿Estás seguro de eliminar este movimiento?')) {
      deleteTransaccion(transactionId);
    }
  };

  const handleExportData = () => {
    const data = {
      resumen,
      ventas: ventas.map(v => ({
        numero: v.numero,
        fecha: formatDate(v.fecha),
        total: v.total,
        impuestos: v.impuestos
      })),
      compras: compras.map(c => ({
        numero: c.numero,
        fecha: formatDate(c.fecha),
        total: c.total,
        impuestos: c.impuestos
      })),
      transacciones: transacciones.map(t => ({
        fecha: formatDate(t.fecha),
        tipo: t.tipo,
        descripcion: t.descripcion,
        categoria: t.categoria,
        monto: t.monto
      }))
    };

    const contenido = `
REPORTE CONTABLE
Fecha: ${new Date().toLocaleDateString('es-AR')}

RESUMEN GENERAL
Total Ventas: ${formatCurrency(resumen.totalVentas)}
Total Compras: ${formatCurrency(resumen.totalCompras)}
Ganancia Bruta: ${formatCurrency(resumen.gananciaBruta)}
Impuestos Netos (IVA Ventas - IVA Compras): ${formatCurrency(resumen.impuestosNetos)}

MOVIMIENTOS DE CAJA/BANCO
Ingresos: ${formatCurrency(resumen.ingresos)}
Egresos: ${formatCurrency(resumen.egresos)}
Saldo Actual: ${formatCurrency(resumen.saldoActual)}

VENTAS
${ventas.map(v => `${v.numero} | ${formatDate(v.fecha)} | ${formatCurrency(v.total)}`).join('\n')}

COMPRAS
${compras.map(c => `${c.numero} | ${formatDate(c.fecha)} | ${formatCurrency(c.total)}`).join('\n')}

MOVIMIENTOS
${transacciones.map(t => `${formatDate(t.fecha)} | ${t.tipo} | ${t.descripcion} | ${formatCurrency(t.monto)}`).join('\n')}
    `;
    
    const blob = new Blob([contenido], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reporte-contable-${new Date().toISOString().split('T')[0]}.txt`;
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
              Contabilidad
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Visión general del negocio sin requerir conocimientos contables
            </p>
          </div>
          <Button onClick={handleExportData} variant="outline" size="lg">
            <Download className="h-5 w-5 mr-2" />
            Exportar Datos
          </Button>
        </div>
      </div>

      {/* Resumen General */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="hover:shadow-medium transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">Total Ventas</p>
                <p className="text-2xl font-semibold text-foreground">
                  {formatCurrency(resumen.totalVentas)}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-green-100 dark:bg-green-900/30">
                <TrendingUp className="h-6 w-6 text-green-600 dark:text-green-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-medium transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">Total Compras</p>
                <p className="text-2xl font-semibold text-foreground">
                  {formatCurrency(resumen.totalCompras)}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-red-100 dark:bg-red-900/30">
                <TrendingDown className="h-6 w-6 text-red-600 dark:text-red-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-medium transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">Ganancia Bruta</p>
                <p className={cn(
                  "text-2xl font-semibold",
                  resumen.gananciaBruta >= 0 ? 'text-green-600' : 'text-red-600'
                )}>
                  {formatCurrency(resumen.gananciaBruta)}
                </p>
              </div>
              <div className={cn(
                "p-3 rounded-lg",
                resumen.gananciaBruta >= 0 
                  ? "bg-green-100 dark:bg-green-900/30" 
                  : "bg-red-100 dark:bg-red-900/30"
              )}>
                <DollarSign className={cn(
                  "h-6 w-6",
                  resumen.gananciaBruta >= 0 
                    ? "text-green-600 dark:text-green-500" 
                    : "text-red-600 dark:text-red-500"
                )} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-medium transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">Impuestos Netos</p>
                <p className="text-2xl font-semibold text-foreground">
                  {formatCurrency(resumen.impuestosNetos)}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  IVA Ventas - IVA Compras
                </p>
              </div>
              <div className="p-3 rounded-lg bg-blue-100 dark:bg-blue-900/30">
                <Receipt className="h-6 w-6 text-blue-600 dark:text-blue-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Movimientos de Caja o Banco */}
      <Card>
        <CardHeader>
          <CardTitle>Movimientos de Caja o Banco</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3 mb-6">
            <div className="text-center p-6 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800">
              <p className="text-sm font-medium text-muted-foreground mb-2">Ingresos</p>
              <p className="text-3xl font-semibold text-green-600 dark:text-green-500">
                {formatCurrency(resumen.ingresos)}
              </p>
            </div>
            <div className="text-center p-6 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
              <p className="text-sm font-medium text-muted-foreground mb-2">Egresos</p>
              <p className="text-3xl font-semibold text-red-600 dark:text-red-500">
                {formatCurrency(resumen.egresos)}
              </p>
            </div>
            <div className="text-center p-6 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
              <p className="text-sm font-medium text-muted-foreground mb-2">Saldo Actual</p>
              <p className={cn(
                "text-3xl font-semibold",
                resumen.saldoActual >= 0 ? 'text-green-600 dark:text-green-500' : 'text-red-600 dark:text-red-500'
              )}>
                {formatCurrency(resumen.saldoActual)}
              </p>
            </div>
          </div>

          <div className="flex justify-between items-center mb-4">
            <Button onClick={() => setShowAddTransaction(!showAddTransaction)} variant="outline">
              {showAddTransaction ? 'Cancelar' : 'Agregar'} Movimiento
            </Button>
            <Button onClick={() => setShowTransactions(!showTransactions)} variant="outline">
              {showTransactions ? 'Ocultar' : 'Ver'} Movimientos
            </Button>
          </div>

          {/* Agregar Movimiento */}
          {showAddTransaction && (
            <Card className="border-primary/20 mb-6">
              <CardHeader>
                <CardTitle>Nuevo Movimiento</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Tipo</Label>
                    <select
                      value={newTransaction.tipo}
                      onChange={(e) => setNewTransaction(prev => ({ ...prev, tipo: e.target.value as any }))}
                      className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-soft transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                    >
                      <option value="ingreso">Ingreso</option>
                      <option value="gasto">Gasto</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label>Categoría</Label>
                    <select
                      value={newTransaction.categoria}
                      onChange={(e) => setNewTransaction(prev => ({ ...prev, categoria: e.target.value }))}
                      className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-soft transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                    >
                      <option value="">Seleccionar categoría</option>
                      {newTransaction.tipo === 'ingreso' ? (
                        <>
                          <option value="Ventas Mostrador">Ventas Mostrador</option>
                          <option value="Servicios">Servicios</option>
                          <option value="Otros ingresos">Otros ingresos</option>
                        </>
                      ) : (
                        <>
                          <option value="Compra Mercadería">Compra Mercadería</option>
                          <option value="Alquiler">Alquiler</option>
                          <option value="Servicios">Servicios</option>
                          <option value="Impuestos">Impuestos</option>
                          <option value="Otros gastos">Otros gastos</option>
                        </>
                      )}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label>Descripción</Label>
                    <Input
                      type="text"
                      value={newTransaction.descripcion}
                      onChange={(e) => setNewTransaction(prev => ({ ...prev, descripcion: e.target.value }))}
                      placeholder="Descripción del movimiento"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Monto</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={newTransaction.monto}
                      onChange={(e) => setNewTransaction(prev => ({ ...prev, monto: e.target.value }))}
                      placeholder="0.00"
                    />
                  </div>
                </div>
                <div className="mt-6 text-center">
                  <Button onClick={handleAddTransaction} size="lg">
                    Agregar Movimiento
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Lista de Movimientos */}
          {showTransactions && (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Fecha</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Descripción</TableHead>
                    <TableHead>Categoría</TableHead>
                    <TableHead className="text-right">Monto</TableHead>
                    <TableHead className="text-center">Acción</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transacciones.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                        No hay movimientos registrados
                      </TableCell>
                    </TableRow>
                  ) : (
                    transacciones.slice().reverse().map((transaccion) => (
                      <TableRow key={transaccion.id} className="hover:bg-muted/50">
                        <TableCell className="font-medium">
                          {formatDate(transaccion.fecha)}
                        </TableCell>
                        <TableCell>
                          <Badge variant={transaccion.tipo === 'ingreso' ? 'default' : 'secondary'}>
                            {transaccion.tipo === 'ingreso' ? 'Ingreso' : 'Gasto'}
                          </Badge>
                        </TableCell>
                        <TableCell>{transaccion.descripcion}</TableCell>
                        <TableCell className="text-muted-foreground">{transaccion.categoria}</TableCell>
                        <TableCell className={cn(
                          "text-right font-semibold",
                          transaccion.tipo === 'ingreso' ? 'text-green-600' : 'text-red-600'
                        )}>
                          {transaccion.tipo === 'ingreso' ? '+' : '-'}
                          {formatCurrency(transaccion.monto)}
                        </TableCell>
                        <TableCell className="text-center">
                          <Button 
                            onClick={() => handleDeleteTransaction(transaccion.id)} 
                            variant="ghost" 
                            size="icon"
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
