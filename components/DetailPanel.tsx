
import React from 'react';
import { SafetyFacility } from '../types';
import { SafetyBadge } from './SafetyBadge';
import { GRADE_CONFIG } from '../constants';

interface DetailPanelProps {
  facility: SafetyFacility | null;
  onClose: () => void;
}

export const DetailPanel: React.FC<DetailPanelProps> = ({ facility, onClose }) => {
  if (!facility) return null;

  const formatDate = (dateStr: string) => {
    if (!dateStr || dateStr.length !== 8) return '-';
    return `${dateStr.substring(0, 4)}년 ${dateStr.substring(4, 6)}월 ${dateStr.substring(6, 8)}일`;
  };

  return (
    <div className="fixed inset-0 lg:static lg:w-96 bg-white shadow-2xl z-[1000] flex flex-col h-full border-l overflow-hidden animate-in slide-in-from-right duration-300">
      <div className="p-4 border-b flex justify-between items-center bg-white sticky top-0">
        <h2 className="text-lg font-bold text-gray-900 truncate pr-4">시설물 상세정보</h2>
        <button 
          onClick={onClose}
          className="p-2 hover:bg-gray-100 rounded-full transition-colors"
        >
          <svg className="w-6 h-6 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        <div>
          <div className="mb-2">
            <SafetyBadge grade={facility.sfGrade} />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 leading-tight">{facility.facilNm}</h1>
          <p className="text-sm text-gray-500 mt-2">{facility.facilAddr}</p>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <DetailItem label="시설물 번호" value={facility.facilNo} />
          <DetailItem label="시설물 구분" value={facility.facilGbn} />
          <DetailItem label="시설물 종류" value={facility.facilKind} />
          <DetailItem label="시설물 종별" value={facility.facilClass} />
          <DetailItem label="준공 일자" value={formatDate(facility.cplYmd)} />
          <DetailItem label="최종 점검 진단일" value={formatDate(facility.lastChckDignYmd)} />
          <DetailItem label="차기 정밀 점검 도래일" value={formatDate(facility.nextPcchkArrvlYmd)} />
        </div>

        <div className="pt-4 space-y-3">
          <button 
            className="w-full py-3 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
            onClick={() => window.open(`https://map.kakao.com/link/to/${facility.facilNm},${facility.gisY},${facility.gisX}`, '_blank')}
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            길찾기
          </button>
        </div>
      </div>
      
      <div className="p-4 bg-gray-50 text-[10px] text-gray-400 border-t">
        데이터 출처: 국토안전관리원 공공데이터 (일 1회 갱신)
      </div>
    </div>
  );
};

const DetailItem: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="flex flex-col space-y-1">
    <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{label}</span>
    <span className="text-sm text-gray-700 font-medium">{value || '-'}</span>
  </div>
);
