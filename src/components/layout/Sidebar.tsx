'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  Home, 
  ShoppingCart, 
  ShoppingBag, 
  Package,
  Calculator
} from 'lucide-react';
import { cn } from '@/lib/utils';

const navigation = [
  {
    name: 'Inicio',
    href: '/',
    icon: Home,
  },
  {
    name: 'Compra',
    href: '/compra',
    icon: ShoppingCart,
  },
  {
    name: 'Venta',
    href: '/venta',
    icon: ShoppingBag,
  },
  {
    name: 'Stock',
    href: '/stock',
    icon: Package,
  },
  {
    name: 'Contabilidad',
    href: '/contabilidad',
    icon: Calculator,
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="flex h-full w-56 flex-col bg-gray-800 border-r-2 border-gray-600">
      {/* Logo */}
      <div className="flex h-20 items-center px-6 border-b-2 border-gray-600 bg-gray-900">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gray-600 border-2 border-gray-400 rounded flex items-center justify-center font-bold text-lg text-white">
            F
          </div>
          <span className="text-xl font-bold text-white font-mono">
            FerreSystem
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-2">
        {navigation.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                'flex items-center px-4 py-3 text-sm font-semibold rounded border transition-all duration-200',
                isActive
                  ? 'bg-gray-200 text-gray-900 border-gray-900'
                  : 'text-gray-300 hover:text-white hover:bg-gray-700 border-gray-600'
              )}
            >
              <Icon className="mr-3 h-5 w-5" />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-6 py-4 border-t-2 border-gray-600 bg-gray-900">
        <p className="text-xs text-center text-gray-400 font-mono">
          © 2024 FerreSystem v1.0
        </p>
      </div>
    </div>
  );
}