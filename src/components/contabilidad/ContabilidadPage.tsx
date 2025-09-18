'use client';

import React, { useState, useMemo } from 'react';
import { useApp } from '@/contexts/AppContext';
import { formatCurrency, formatDate } from '@/lib/storage';
import { Calculator, TrendingUp, TrendingDown, DollarSign, Users, Plus, Trash2, FileText, BarChart3 } from 'lucide-react';

const Button = ({ onClick, children, variant = "primary", className = "" }: {
  onClick: () => void;
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "danger";
  className?: string;
}) => {
  const baseClass = "px-4 py-2 font-bold border-2 transition-all duration-200";
  const variantClass = variant === "primary" ? "bg-gray-900 text-white border-gray-900 hover:bg-gray-700" :
                     variant === "secondary" ? "bg-white text-gray-900 border-gray-900 hover:bg-gray-100" :
                     "bg-white text-red-600 border-red-600 hover:bg-red-50";
  
  return (
    <button
      onClick={onClick}
      className={`${baseClass} ${variantClass} ${className}`}
    >
      {children}
    </button>
  );
};

const Card = ({ children, className = "" }: {
  children: React.ReactNode;
  className?: string;
}) => (
  <div className={`p-6 border-2 border-gray-300 bg-white shadow-md ${className}`}>
    {children}
  </div>
);

export default function ContabilidadPage() {
  const { 
    transacciones, 
    ventas, 
    compras, 
    clientes, 
    facturas,
    getResumenFinanciero, 
    getClienteById,
    addTransaccion,
    deleteTransaccion,
    addFactura,
    deleteFactura
  } = useApp();
  
  const [selectedPeriod, setSelectedPeriod] = useState<'mes' | 'trimestre' | 'año'>('mes');
  const [showTransactions, setShowTransactions] = useState(false);
  const [showInvoices, setShowInvoices] = useState(false);
  const [showAddTransaction, setShowAddTransaction] = useState(false);
  const [newTransaction, setNewTransaction] = useState({
    tipo: 'gasto' as 'ingreso' | 'gasto',
    descripcion: '',
    monto: '',
    categoria: ''
  });

  const resumen = getResumenFinanciero();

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
    alert('Transacción agregada exitosamente');
  };

  const handleDeleteTransaction = (transactionId: string) => {
    if (confirm('¿Estás seguro de eliminar esta transacción?')) {
      deleteTransaccion(transactionId);
    }
  };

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

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center border-b-2 border-gray-300 pb-6">
        <div className="flex items-center justify-center gap-4 mb-4">
          <Calculator className="h-12 w-12 text-gray-600" />
          <h1 className="text-4xl font-bold text-gray-900 font-mono">
            CONTABILIDAD
          </h1>
        </div>
        <p className="text-lg text-gray-600 font-mono">
          Control financiero, reportes y análisis de resultados
        </p>
      </div>

      {/* Selector de Período */}
      <Card>
        <h3 className="text-xl font-bold mb-4 text-center text-gray-900 font-mono">
          PERÍODO DE ANÁLISIS
        </h3>
        <div className="flex justify-center gap-4">
          {(['mes', 'trimestre', 'año'] as const).map((periodo) => (
            <button
              key={periodo}
              onClick={() => setSelectedPeriod(periodo)}
              className={`px-6 py-3 border-2 font-bold transition-all ${
                selectedPeriod === periodo ? 'bg-gray-900 text-white border-gray-900' : 'bg-white text-gray-900 border-gray-300'
              }`}
              style={{ textTransform: 'uppercase' }}
            >
              {periodo}
            </button>
          ))}
        </div>
      </Card>

      {/* Resumen General */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <div className="p-6 border-2 border-gray-300 bg-white text-center">
          <TrendingUp className="h-10 w-10 mx-auto mb-3 text-gray-600" />
          <div className="text-3xl font-bold mb-2 text-gray-900 font-mono">
            {formatCurrency(resumen.ingresos)}
          </div>
          <h3 className="text-lg font-bold text-gray-800">INGRESOS TOTALES</h3>
          <p className="text-sm text-gray-600">Acumulado histórico</p>
        </div>
        
        <div className="p-6 border-2 border-gray-300 bg-white text-center">
          <TrendingDown className="h-10 w-10 mx-auto mb-3 text-gray-600" />
          <div className="text-3xl font-bold mb-2 text-gray-900 font-mono">
            {formatCurrency(resumen.gastos)}
          </div>
          <h3 className="text-lg font-bold text-gray-800">GASTOS TOTALES</h3>
          <p className="text-sm text-gray-600">Acumulado histórico</p>
        </div>
        
        <div className="p-6 border-2 border-gray-300 bg-white text-center">
          <DollarSign className="h-10 w-10 mx-auto mb-3 text-gray-600" />
          <div className={`text-3xl font-bold mb-2 font-mono ${
            resumen.beneficio >= 0 ? 'text-gray-900' : 'text-gray-600'
          }`}>
            {formatCurrency(resumen.beneficio)}
          </div>
          <h3 className="text-lg font-bold text-gray-800">BENEFICIO TOTAL</h3>
          <p className="text-sm text-gray-600">{resumen.beneficio >= 0 ? "Ganancia" : "Pérdida"}</p>
        </div>
        
        <div className="p-6 border-2 border-gray-300 bg-white text-center">
          <Users className="h-10 w-10 mx-auto mb-3 text-gray-600" />
          <div className="text-3xl font-bold mb-2 text-gray-900 font-mono">
            {clientes.filter(c => c.activo).length}
          </div>
          <h3 className="text-lg font-bold text-gray-800">CLIENTES ACTIVOS</h3>
          <p className="text-sm text-gray-600">Base de clientes</p>
        </div>
      </div>

      {/* Resumen del Período */}
      <Card>
        <h3 className="text-2xl font-bold mb-6 text-center text-gray-900 font-mono">
          RESUMEN DEL {selectedPeriod.toUpperCase()}
        </h3>
        <div className="grid gap-6 md:grid-cols-3">
          <div className="text-center">
            <div className="text-3xl font-bold mb-2 text-gray-900 font-mono">
              {formatCurrency(periodData.ingresos)}
            </div>
            <p className="text-gray-700">Ingresos del {selectedPeriod}</p>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold mb-2 text-gray-900 font-mono">
              {formatCurrency(periodData.gastos)}
            </div>
            <p className="text-gray-700">Gastos del {selectedPeriod}</p>
          </div>
          <div className="text-center">
            <div className={`text-3xl font-bold mb-2 font-mono ${
              periodData.beneficio >= 0 ? 'text-gray-900' : 'text-gray-600'
            }`}>
              {formatCurrency(periodData.beneficio)}
            </div>
            <p className="text-gray-700">Beneficio del {selectedPeriod}</p>
          </div>
        </div>
      </Card>

      {/* Controles */}
      <div className="flex gap-4 flex-wrap">
        <Button onClick={() => setShowAddTransaction(!showAddTransaction)}>
          {showAddTransaction ? 'Cancelar' : 'Agregar'} Transacción
        </Button>
        <Button onClick={() => setShowTransactions(!showTransactions)} variant="secondary">
          {showTransactions ? 'Ocultar' : 'Ver'} Transacciones
        </Button>
        <Button onClick={() => setShowInvoices(!showInvoices)} variant="secondary">
          {showInvoices ? 'Ocultar' : 'Ver'} Facturas
        </Button>
      </div>

      {/* Agregar Transacción */}
      {showAddTransaction && (
        <Card className="border-gray-400">
          <h3 className="text-xl font-bold mb-4 text-gray-900 font-mono">
            NUEVA TRANSACCIÓN
          </h3>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="block font-bold mb-1 text-gray-800">Tipo:</label>
              <select
                value={newTransaction.tipo}
                onChange={(e) => setNewTransaction(prev => ({ ...prev, tipo: e.target.value as any }))}
                className="w-full p-2 border-2 border-gray-300"
              >
                <option value="ingreso">Ingreso</option>
                <option value="gasto">Gasto</option>
              </select>
            </div>
            <div>
              <label className="block font-bold mb-1 text-gray-800">Categoría:</label>
              <select
                value={newTransaction.categoria}
                onChange={(e) => setNewTransaction(prev => ({ ...prev, categoria: e.target.value }))}
                className="w-full p-2 border-2 border-gray-300"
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
            <div>
              <label className="block font-bold mb-1 text-gray-800">Descripción:</label>
              <input
                type="text"
                value={newTransaction.descripcion}
                onChange={(e) => setNewTransaction(prev => ({ ...prev, descripcion: e.target.value }))}
                className="w-full p-2 border-2 border-gray-300"
                placeholder="Descripción de la transacción"
              />
            </div>
            <div>
              <label className="block font-bold mb-1 text-gray-800">Monto:</label>
              <input
                type="number"
                step="0.01"
                value={newTransaction.monto}
                onChange={(e) => setNewTransaction(prev => ({ ...prev, monto: e.target.value }))}
                className="w-full p-2 border-2 border-gray-300"
                placeholder="0.00"
              />
            </div>
          </div>
          <div className="mt-4 text-center">
            <Button onClick={handleAddTransaction}>
              AGREGAR TRANSACCIÓN
            </Button>
          </div>
        </Card>
      )}

      {/* Top Clientes */}
      <Card>
        <h3 className="text-2xl font-bold mb-6 text-center text-gray-900 font-mono">
          TOP 5 CLIENTES
        </h3>
        {topClientes.length === 0 ? (
          <p className="text-center text-lg text-gray-600">
            No hay datos de clientes disponibles
          </p>
        ) : (
          <div className="space-y-4">
            {topClientes.map((item, index) => (
              <div 
                key={item.cliente!.id}
                className="flex items-center justify-between p-4 border border-gray-300 bg-gray-50"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 border-2 border-gray-400 bg-gray-200 flex items-center justify-center font-bold text-lg text-gray-900">
                    {index + 1}
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900">{item.cliente!.nombre}</h4>
                    <p className="text-sm text-gray-600">{item.cliente!.email}</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-lg text-gray-900 font-mono">
                    {formatCurrency(item.total)}
                  </div>
                  <p className="text-sm text-gray-600">Total facturado</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Transacciones */}
      {showTransactions && (
        <Card>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-bold text-gray-900 font-mono">
              ÚLTIMAS TRANSACCIONES
            </h3>
            <Button onClick={() => setShowTransactions(false)} variant="secondary">
              Ocultar
            </Button>
          </div>
          
          {transacciones.length === 0 ? (
            <p className="text-center text-lg text-gray-600">
              No hay transacciones registradas
            </p>
          ) : (
            <div className="space-y-3">
              {transacciones.slice(-10).reverse().map((transaccion) => (
                <div 
                  key={transaccion.id}
                  className="flex items-center justify-between p-3 border border-gray-300 bg-gray-50"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${
                      transaccion.tipo === 'ingreso' ? 'bg-green-500' : 'bg-red-500'
                    }`} />
                    <div>
                      <span className="font-medium text-gray-900">
                        {transaccion.descripcion}
                      </span>
                      <div className="text-sm text-gray-600">
                        {formatDate(transaccion.fecha)} | {transaccion.categoria}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className={`font-bold text-lg ${
                      transaccion.tipo === 'ingreso' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {transaccion.tipo === 'ingreso' ? '+' : '-'}
                      {formatCurrency(transaccion.monto)}
                    </div>
                    <Button onClick={() => handleDeleteTransaction(transaccion.id)} variant="danger">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Facturas */}
      {showInvoices && (
        <Card>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-bold text-gray-900 font-mono">
              FACTURAS
            </h3>
            <Button onClick={() => setShowInvoices(false)} variant="secondary">
              Ocultar
            </Button>
          </div>
          
          {facturas.length === 0 ? (
            <p className="text-center text-lg text-gray-600">
              No hay facturas registradas
            </p>
          ) : (
            <div className="space-y-3">
              {facturas.map((factura) => {
                const cliente = getClienteById(factura.clienteId);
                return (
                  <div 
                    key={factura.id}
                    className="flex items-center justify-between p-4 border border-gray-300 bg-gray-50"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-4 mb-2">
                        <span className="font-bold text-gray-900">{factura.numero}</span>
                        <span className="text-sm text-gray-600">{formatDate(factura.fecha)}</span>
                        <span className="text-sm text-gray-600">
                          Cliente: {cliente?.nombre || 'Cliente eliminado'}
                        </span>
                      </div>
                      <div className="text-sm text-gray-600">
                        Vencimiento: {formatDate(factura.fechaVencimiento)} | 
                        {factura.items.length} items | {formatCurrency(factura.total)}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-3 py-1 text-sm font-bold border ${
                        factura.estado === 'pendiente' ? 'bg-yellow-100 text-yellow-800 border-yellow-300' :
                        factura.estado === 'pagada' ? 'bg-green-100 text-green-800 border-green-300' :
                        'bg-red-100 text-red-800 border-red-300'
                      }`}>
                        {factura.estado.toUpperCase()}
                      </span>
                      <Button variant="secondary">
                        <FileText className="h-4 w-4" />
                      </Button>
                      <Button onClick={() => deleteFactura(factura.id)} variant="danger">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      )}

      {/* Análisis por Categorías */}
      <Card>
        <h3 className="text-2xl font-bold mb-6 text-center text-gray-900 font-mono">
          ANÁLISIS POR CATEGORÍAS
        </h3>
        <div className="space-y-4">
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
                className="flex items-center justify-between p-4 border border-gray-300 bg-gray-50"
              >
                <div>
                  <h4 className="font-bold text-gray-900">{categoria}</h4>
                  <p className="text-sm text-gray-600">{cantidad} transacciones</p>
                </div>
                <div className="text-right">
                  <div className={`font-bold text-lg font-mono ${
                    total >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {formatCurrency(Math.abs(total))}
                  </div>
                  <p className="text-sm text-gray-600">
                    {total >= 0 ? 'Ingreso' : 'Gasto'}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}