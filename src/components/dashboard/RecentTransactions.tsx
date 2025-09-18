'use client';

import React from 'react';
import Link from 'next/link';
import { useApp } from '@/contexts/AppContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatCurrency, formatDate } from '@/lib/storage';
import { ArrowUpRight, ArrowDownRight, Plus } from 'lucide-react';

export default function RecentTransactions() {
  const { transacciones, getClienteById } = useApp();

  // Obtener las 5 transacciones más recientes
  const recentTransactions = transacciones
    .sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime())
    .slice(0, 5);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Transacciones Recientes</CardTitle>
            <CardDescription>
              Últimas 5 transacciones registradas
            </CardDescription>
          </div>
          <Link href="/transacciones">
            <Button size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Nueva
            </Button>
          </Link>
        </div>
      </CardHeader>
      <CardContent>
        {recentTransactions.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground mb-4">
              No hay transacciones registradas
            </p>
            <Link href="/transacciones">
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Crear primera transacción
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {recentTransactions.map((transaccion) => {
              const cliente = transaccion.clienteId 
                ? getClienteById(transaccion.clienteId)
                : null;
              
              return (
                <div
                  key={transaccion.id}
                  className="flex items-center justify-between p-3 rounded-lg border"
                >
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-full ${
                      transaccion.tipo === 'ingreso' 
                        ? 'bg-green-100 text-green-600' 
                        : 'bg-red-100 text-red-600'
                    }`}>
                      {transaccion.tipo === 'ingreso' ? (
                        <ArrowUpRight className="h-4 w-4" />
                      ) : (
                        <ArrowDownRight className="h-4 w-4" />
                      )}
                    </div>
                    
                    <div className="flex-1">
                      <p className="font-medium text-sm">
                        {transaccion.descripcion}
                      </p>
                      <div className="flex items-center space-x-2 mt-1">
                        <Badge variant="outline" className="text-xs">
                          {transaccion.categoria}
                        </Badge>
                        {cliente && (
                          <span className="text-xs text-muted-foreground">
                            {cliente.nombre}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <p className={`font-semibold ${
                      transaccion.tipo === 'ingreso' 
                        ? 'text-green-600' 
                        : 'text-red-600'
                    }`}>
                      {transaccion.tipo === 'ingreso' ? '+' : '-'}
                      {formatCurrency(transaccion.monto)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(transaccion.fecha)}
                    </p>
                  </div>
                </div>
              );
            })}
            
            <div className="pt-4 border-t">
              <Link href="/transacciones">
                <Button variant="outline" className="w-full">
                  Ver todas las transacciones
                </Button>
              </Link>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
