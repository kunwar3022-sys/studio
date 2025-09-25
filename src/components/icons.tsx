import { cn } from '@/lib/utils';
import Image from 'next/image';

export const Logo = ({ className }: { className?: string }) => (
  <div className={cn('relative w-32 h-8', className)}>
    <svg
      viewBox="0 0 550 100"
      xmlns="http://www.w3.org/2000/svg"
      className="absolute inset-0 w-full h-full"
    >
      <text
        x="50%"
        y="50%"
        dy=".35em"
        textAnchor="middle"
        fontFamily="serif"
        fontSize="80"
        fontWeight="bold"
        fill="white"
        style={{ transform: 'translateY(5%)' }}
      >
        HeyPhysis
      </text>
    </svg>
  </div>
);
