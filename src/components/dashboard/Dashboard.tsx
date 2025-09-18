'use client';

import React from 'react';
import { useApp } from '@/contexts/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency } from '@/lib/storage';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Package,
  AlertTriangle,
  Users
} from 'lucide-react';

export default function Dashboard() {
  const { 
    getResumenFinanciero, 
    getResumenInventario, 
    facturas,
    clientes,
    alertas,
    loading 
  } = useApp();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const resumen = getResumenFinanciero();
  const resumenInventario = getResumenInventario();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-gray-200 pb-4">
        <h1 className="text-2xl font-semibold text-gray-900">Panel Principal</h1>
        <p className="text-gray-600">
          Resumen general de tu ferretería
        </p>
      </div>

      {/* Resumen Financiero */}
      <div>
        <h2 className="text-lg font-medium text-gray-900 mb-4">Resumen Financiero</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="border border-gray-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                Total Ingresos
              </CardTitle>
              <TrendingUp className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {formatCurrency(resumen.ingresos)}
              </div>
            </CardContent>
          </Card>

          <Card className="border border-gray-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                Total Gastos
              </CardTitle>
              <TrendingDown className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {formatCurrency(resumen.gastos)}
              </div>
            </CardContent>
          </Card>

          <Card className="border border-gray-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                Beneficio Neto
              </CardTitle>
              <DollarSign className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${
                resumen.beneficio >= 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                {formatCurrency(resumen.beneficio)}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Resumen de Inventario */}
      <div>
        <h2 className="text-lg font-medium text-gray-900 mb-4">Inventario</h2>
        <div className="grid gap-4 md:grid-cols-4">
          <Card className="border border-gray-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                Total Productos
              </CardTitle>
              <Package className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {resumenInventario.totalProductos}
              </div>
            </CardContent>
          </Card>

          <Card className="border border-gray-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                Valor Inventario
              </CardTitle>
              <DollarSign className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {formatCurrency(resumenInventario.valorInventario)}
              </div>
            </CardContent>
          </Card>

          <Card className="border border-gray-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                Stock Bajo
              </CardTitle>
              <AlertTriangle className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">
                {resumenInventario.productosStockBajo}
              </div>
            </CardContent>
          </Card>

          <Card className="border border-gray-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                Total Clientes
              </CardTitle>
              <Users className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {clientes.filter(c => c.activo).length}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Productos con Stock Bajo */}
      {resumenInventario.productosStockBajo > 0 && (
        <div>
          <h2 className="text-lg font-medium text-gray-900 mb-4">Atención Requerida</h2>
          <Card className="border border-orange-200 bg-orange-50">
            <CardHeader>
              <CardTitle className="text-orange-800 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                Productos con Stock Bajo
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-orange-700">
                Tienes {resumenInventario.productosStockBajo} productos que requieren reposición.
              </p>
              <p className="text-sm text-orange-600 mt-1">
                Ve a la sección de Productos para revisar el inventario.
              </p>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}