
import React from 'react';
import { GRADE_CONFIG } from '../constants';
import { SafetyGrade } from '../types';

interface SafetyBadgeProps {
  grade: string;
}

export const SafetyBadge: React.FC<SafetyBadgeProps> = ({ grade }) => {
  const gChar = grade.charAt(0) as SafetyGrade;
  const config = GRADE_CONFIG[gChar] || GRADE_CONFIG.Unknown;

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-bold ${config.bg} ${config.text} border border-black/5`}>
      {grade}
    </span>
  );
};
