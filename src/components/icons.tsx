import { cn } from '@/lib/utils';

export const Logo = ({ className }: { className?: string }) => (
  <div className={cn('inline-block font-headline', className)}>
    <span className="font-normal">Hey</span>
    <span className="font-bold">Physis</span>
  </div>
);
