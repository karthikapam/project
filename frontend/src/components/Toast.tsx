import React, { useEffect } from 'react';
import { CheckCircleIcon, XIcon } from 'lucide-react';
interface ToastProps {
  show: boolean;
  message: string;
  onClose: () => void;
}
export function Toast({ show, message, onClose }: ToastProps) {
  useEffect(() => {
    if (show) {
      const timer = setTimeout(() => {
        onClose();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [show, onClose]);
  if (!show) return null;
  return (
    <div className="fixed top-4 right-4 z-50 flex items-center gap-3 bg-green-600 text-white px-4 py-3 rounded-lg shadow-lg transform transition-all duration-300 translate-y-0 opacity-100">
      <CheckCircleIcon className="w-5 h-5" />
      <span className="font-medium">{message}</span>
      <button
        onClick={onClose}
        className="ml-2 text-green-200 hover:text-white transition-colors"
        aria-label="Close notification">
        
        <XIcon className="w-4 h-4" />
      </button>
    </div>);

}