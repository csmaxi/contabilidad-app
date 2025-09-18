'use client';

import React from 'react';
import { useApp } from '@/contexts/AppContext';
import { formatCurrency } from '@/lib/storage';
import { 
  ShoppingCart, 
  ShoppingBag, 
  Package,
  Calculator,
  TrendingUp,
  AlertTriangle
} from 'lucide-react';

const StatCard = ({ title, value, icon: Icon, subtitle }: {
  title: string;
  value: string | number;
  icon: React.ComponentType<{className?: string}>;
  subtitle?: string;
}) => (
  <div className="p-6 border-2 border-gray-300 bg-white shadow-md">
    <div className="flex items-center justify-between mb-4">
      <h3 className="text-lg font-bold text-gray-800 font-mono">
        {title}
      </h3>
      <Icon className="h-8 w-8 text-gray-600" />
    </div>
    <div className="text-3xl font-bold mb-2 text-gray-900 font-mono">
      {value}
    </div>
    {subtitle && (
      <p className="text-sm text-gray-600">
        {subtitle}
      </p>
    )}
  </div>
);

const InfoCard = ({ children }: { children: React.ReactNode }) => (
  <div className="p-8 border-2 border-gray-300 bg-white shadow-md text-center">
    {children}
  </div>
);

export default function Dashboard() {
  const { 
    getResumenFinanciero, 
    getResumenInventario, 
    loading 
  } = useApp();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-300 border-t-gray-900"></div>
      </div>
    );
  }

  const resumen = getResumenFinanciero();
  const resumenInventario = getResumenInventario();

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center border-b-2 border-gray-300 pb-6">
        <h1 className="text-4xl font-bold mb-2 text-gray-900 font-mono">
          FERRE SYSTEM
        </h1>
        <p className="text-lg text-gray-600 font-mono">
          Sistema de Gestión para Ferreterías
        </p>
      </div>

      {/* Resumen Principal */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="INGRESOS"
          value={formatCurrency(resumen.ingresos)}
          icon={TrendingUp}
          subtitle="Total acumulado"
        />
        <StatCard
          title="GASTOS"
          value={formatCurrency(resumen.gastos)}
          icon={ShoppingCart}
          subtitle="Total gastado"
        />
        <StatCard
          title="PRODUCTOS"
          value={resumenInventario.totalProductos}
          icon={Package}
          subtitle="En inventario"
        />
        <StatCard
          title="BENEFICIO"
          value={formatCurrency(resumen.beneficio)}
          icon={Calculator}
          subtitle={resumen.beneficio >= 0 ? "Ganancia" : "Pérdida"}
        />
      </div>

      {/* Alertas de Stock */}
      {resumenInventario.productosStockBajo > 0 && (
        <div className="p-6 border-2 border-gray-400 bg-gray-100">
          <div className="flex items-center gap-4">
            <AlertTriangle className="h-12 w-12 text-gray-700" />
            <div>
              <h3 className="text-xl font-bold mb-2 text-gray-900 font-mono">
                ATENCIÓN: Stock Bajo
              </h3>
              <p className="text-lg text-gray-700">
                Tienes {resumenInventario.productosStockBajo} productos que necesitan reposición
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Secciones Principales */}
      <div className="grid gap-6 md:grid-cols-2">
        <InfoCard>
          <ShoppingCart className="h-16 w-16 mx-auto mb-4 text-gray-600" />
          <h3 className="text-2xl font-bold mb-2 text-gray-900 font-mono">
            GESTIÓN DE COMPRAS
          </h3>
          <p className="text-gray-600">
            Administra las compras a proveedores
          </p>
        </InfoCard>

        <InfoCard>
          <ShoppingBag className="h-16 w-16 mx-auto mb-4 text-gray-600" />
          <h3 className="text-2xl font-bold mb-2 text-gray-900 font-mono">
            GESTIÓN DE VENTAS
          </h3>
          <p className="text-gray-600">
            Registra y controla las ventas
          </p>
        </InfoCard>
      </div>

      {/* Valor del Inventario */}
      <InfoCard>
        <Package className="h-20 w-20 mx-auto mb-4 text-gray-600" />
        <h3 className="text-3xl font-bold mb-4 text-gray-900 font-mono">
          VALOR TOTAL DEL INVENTARIO
        </h3>
        <div className="text-5xl font-bold text-gray-900 font-mono">
          {formatCurrency(resumenInventario.valorInventario)}
        </div>
      </InfoCard>
    </div>
  );
}