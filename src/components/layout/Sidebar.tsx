'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  Home, 
  Package, 
  Users, 
  Building,
  FileText, 
  DollarSign,
  BarChart3
} from 'lucide-react';
import { cn } from '@/lib/utils';

const navigation = [
  {
    name: 'Inicio',
    href: '/',
    icon: Home,
  },
  {
    name: 'Productos',
    href: '/productos',
    icon: Package,
  },
  {
    name: 'Proveedores',
    href: '/proveedores',
    icon: Building,
  },
  {
    name: 'Clientes',
    href: '/clientes',
    icon: Users,
  },
  {
    name: 'Facturas',
    href: '/facturas',
    icon: FileText,
  },
  {
    name: 'Transacciones',
    href: '/transacciones',
    icon: DollarSign,
  },
  {
    name: 'Reportes',
    href: '/reportes',
    icon: BarChart3,
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="flex h-full w-60 flex-col bg-white border-r border-gray-200 shadow-sm">
      {/* Logo */}
      <div className="flex h-16 items-center px-6 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center">
            <Package className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-semibold text-gray-900">FerreGest</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-1">
        {navigation.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                'flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors',
                isActive
                  ? 'bg-blue-100 text-blue-700 border-r-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              )}
            >
              <Icon className="mr-3 h-5 w-5" />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-gray-200">
        <p className="text-xs text-gray-500">
          © 2024 FerreGest
        </p>
      </div>
    </div>
  );
}