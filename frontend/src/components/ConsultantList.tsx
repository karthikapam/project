import React from 'react';
import { Consultant } from '../types';
import { MapPinIcon, MessageSquarePlusIcon } from 'lucide-react';
interface ConsultantListProps {
  consultants: Consultant[];
  onSelectConsultant?: (consultant: Consultant) => void;
  actionLabel?: string;
}
export function ConsultantList({
  consultants,
  onSelectConsultant,
  actionLabel = 'Give Feedback'
}: ConsultantListProps) {
  if (consultants.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-xl border border-gray-200 border-dashed">
        <p className="text-gray-500">
          No consultants found for this selection.
        </p>
      </div>);

  }
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {consultants.map((consultant) =>
      <div
        key={consultant.id}
        className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow flex flex-col h-full">
        
          <div className="flex-1">
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center text-xl font-bold mb-4">
              {consultant.name.charAt(0)}
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-1">
              {consultant.name}
            </h3>
            <div className="flex items-center text-gray-500 text-sm mb-6">
              <MapPinIcon className="w-4 h-4 mr-1" />
              {consultant.country}
            </div>
          </div>

          {onSelectConsultant &&
        <button
          onClick={() => onSelectConsultant(consultant)}
          className="w-full flex items-center justify-center gap-2 bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white py-2.5 px-4 rounded-lg font-medium transition-colors">
          
              <MessageSquarePlusIcon className="w-4 h-4" />
              {actionLabel}
            </button>
        }
        </div>
      )}
    </div>);

}