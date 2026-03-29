import React from 'react';
import { User } from '../types';
import { UserCircleIcon } from 'lucide-react';
interface NavbarProps {
  user: User;
}
export function Navbar({ user }: NavbarProps) {
  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center sticky top-0 z-10">
      <div className="flex items-center gap-2 md:hidden">
        <span className="text-xl font-bold text-blue-600">CFS</span>
      </div>
      <div className="hidden md:block">
        <h2 className="text-xl font-semibold text-gray-800">
          {user.role === 'GTM' ? 'GTM Manager Portal' : 'CU Manager Portal'}
        </h2>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex flex-col items-end">
          <span className="text-sm font-medium text-gray-900">
            {user.email}
          </span>
          <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full font-medium mt-1">
            {user.role === 'GTM' ? 'GTM Manager' : 'CU Manager'}
          </span>
        </div>
        <div className="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-500">
          <UserCircleIcon className="w-6 h-6" />
        </div>
      </div>
    </header>);

}