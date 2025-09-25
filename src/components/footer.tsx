import Link from 'next/link';
import { Logo } from './icons';

export function AppFooter() {
  return (
    <footer style={{ backgroundColor: '#462d23' }} className="text-slate-200">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="flex items-center">
            <Logo className="text-lg text-slate-50 h-8" />
          </div>
          <p className="text-sm text-slate-300 mt-4 md:mt-0">
            &copy; {new Date().getFullYear()} Hey Physis. All rights reserved.
          </p>
          <div className="flex items-center space-x-4 mt-4 md:mt-0">
            <Link href="#" className="text-sm text-slate-300 hover:text-white">
              Privacy
            </Link>
            <Link href="#" className="text-sm text-slate-300 hover:text-white">
              Contact
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
