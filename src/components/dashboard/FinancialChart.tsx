'use client';

import React, { useMemo } from 'react';
import { useApp } from '@/contexts/AppContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { formatCurrency } from '@/lib/storage';

export default function FinancialChart() {
  const { transacciones } = useApp();

  const chartData = useMemo(() => {
    // Agrupar transacciones por mes
    const monthlyData: { [key: string]: { ingresos: number; gastos: number } } = {};
    
    transacciones.forEach((transaccion) => {
      const date = new Date(transaccion.fecha);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      
      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = { ingresos: 0, gastos: 0 };
      }
      
      if (transaccion.tipo === 'ingreso') {
        monthlyData[monthKey].ingresos += transaccion.monto;
      } else {
        monthlyData[monthKey].gastos += transaccion.monto;
      }
    });

    // Convertir a formato de gráfico y ordenar por fecha
    return Object.entries(monthlyData)
      .map(([month, data]) => ({
        month: new Date(month + '-01').toLocaleDateString('es-ES', { 
          month: 'short', 
          year: 'numeric' 
        }),
        ingresos: data.ingresos,
        gastos: data.gastos,
        beneficio: data.ingresos - data.gastos,
      }))
      .sort((a, b) => a.month.localeCompare(b.month))
      .slice(-6); // Últimos 6 meses
  }, [transacciones]);

  const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{color: string; dataKey: string; value: number}>; label?: string }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background border border-border rounded-lg p-3 shadow-md">
          <p className="font-medium">{`${label}`}</p>
          {payload.map((entry, index: number) => (
            <p key={index} style={{ color: entry.color }} className="text-sm">
              {`${entry.dataKey === 'ingresos' ? 'Ingresos' : 
                 entry.dataKey === 'gastos' ? 'Gastos' : 'Beneficio'}: ${formatCurrency(entry.value)}`}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Evolución Financiera</CardTitle>
        <CardDescription>
          Ingresos vs Gastos por mes (últimos 6 meses)
        </CardDescription>
      </CardHeader>
      <CardContent>
        {chartData.length === 0 ? (
          <div className="flex items-center justify-center h-64 text-muted-foreground">
            <p>No hay datos suficientes para mostrar el gráfico</p>
          </div>
        ) : (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis 
                  dataKey="month" 
                  fontSize={12}
                  tick={{ fill: 'hsl(var(--muted-foreground))' }}
                />
                <YAxis 
                  fontSize={12}
                  tick={{ fill: 'hsl(var(--muted-foreground))' }}
                  tickFormatter={(value) => formatCurrency(value)}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar 
                  dataKey="ingresos" 
                  fill="#10b981" 
                  name="Ingresos"
                  radius={[2, 2, 0, 0]}
                />
                <Bar 
                  dataKey="gastos" 
                  fill="#ef4444" 
                  name="Gastos"
                  radius={[2, 2, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
