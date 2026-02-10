
import React from 'react';
import { SafetyFacility } from '../types';
import { SafetyBadge } from './SafetyBadge';

interface FacilityCardProps {
  facility: SafetyFacility;
  onClick: (facility: SafetyFacility) => void;
  isSelected: boolean;
}

export const FacilityCard: React.FC<FacilityCardProps> = ({ facility, onClick, isSelected }) => {
  const formatDate = (dateStr: string) => {
    if (!dateStr || dateStr.length !== 8) return '-';
    return `${dateStr.substring(0, 4)}.${dateStr.substring(4, 6)}.${dateStr.substring(6, 8)}`;
  };

  return (
    <div 
      onClick={() => onClick(facility)}
      className={`p-4 border-b hover:bg-gray-50 cursor-pointer transition-colors ${isSelected ? 'bg-blue-50 border-blue-200 ring-1 ring-blue-100 z-10' : 'bg-white'}`}
    >
      <div className="flex justify-between items-start mb-2">
        <h3 className="text-sm font-bold text-gray-900 line-clamp-1 flex-1 mr-2">{facility.facilNm}</h3>
        <SafetyBadge grade={facility.sfGrade} />
      </div>
      
      <p className="text-xs text-gray-500 mb-2 truncate">{facility.facilAddr}</p>
      
      <div className="grid grid-cols-2 gap-2 mt-2">
        <div className="text-[10px]">
          <span className="text-gray-400 block uppercase tracking-tighter">최종 점검</span>
          <span className="font-medium text-gray-700">{formatDate(facility.lastChckDignYmd)}</span>
        </div>
        <div className="text-[10px]">
          <span className="text-gray-400 block uppercase tracking-tighter">차기 점검</span>
          <span className="font-medium text-gray-700">{formatDate(facility.nextPcchkArrvlYmd)}</span>
        </div>
      </div>
      
      {facility.distance !== undefined && (
        <div className="mt-2 text-[10px] text-blue-600 font-semibold">
          내 위치에서 {facility.distance.toFixed(1)}km
        </div>
      )}
    </div>
  );
};
