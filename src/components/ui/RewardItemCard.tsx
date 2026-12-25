import React from 'react';
import { PaperCard } from './PaperCard';
import { ChunkyButton } from './ChunkyButton';

interface RewardItemCardProps {
  name: string;
  origin: string;
  description: string;
  price: number;
  owned: boolean;
  canAfford: boolean;
  awningVariant?: 'teal' | 'orange' | 'jungle';
  icon: React.ReactNode;
  onBuy: () => void;
}

export const RewardItemCard: React.FC<RewardItemCardProps> = ({
  name,
  origin,
  description,
  price,
  owned,
  canAfford,
  awningVariant = 'teal',
  icon,
  onBuy,
}) => {
  return (
    <PaperCard awningVariant={awningVariant} interactive className="flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center justify-center h-28 rounded-2xl bg-[#8fd3f4]/25 border border-[#1d2433]/15 mb-3.5 relative overflow-hidden">
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-5 bg-[#2f8f4e]/15" />
          <div className="relative z-10 transition-transform duration-200 hover:scale-105">
            {icon}
          </div>
        </div>

        <p className="text-xs font-bold text-[#0f7c8c] mb-0.5">{origin}</p>
        <h3 className="font-display font-extrabold text-lg text-[#1d2433] leading-snug">
          {name}
        </h3>
        <p className="text-sm text-[#1d2433]/80 mt-1.5 leading-relaxed">
          {description}
        </p>
      </div>

      <div className="mt-4 pt-3 border-t-2 border-[#1d2433]/10 flex items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 font-display font-extrabold text-base text-[#1d2433] tabular-nums">
          <span
            aria-hidden="true"
            className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#e8a317] border border-[#1d2433]/15 text-[10px]"
          >
            ★
          </span>
          <span>{price} Coins</span>
        </div>

        {owned ? (
          <span className="font-display font-bold text-sm text-[#2f8f4e]">
            In Keepsakes ✓
          </span>
        ) : (
          <ChunkyButton
            size="sm"
            variant={canAfford ? 'gold' : 'cream'}
            disabled={!canAfford}
            onClick={onBuy}
          >
            {canAfford ? 'Collect' : 'Need Coins'}
          </ChunkyButton>
        )}
      </div>
    </PaperCard>
  );
};
