import { Camera, LogIn, LogOut, User as UserIcon } from 'lucide-react';
import { User } from 'firebase/auth';

interface HeaderProps {
  user: User | null;
  onLogin: () => void;
  onLogout: () => void;
  currentView: string;
  onViewChange: (view: string) => void;
  isClientActive: boolean;
}

export default function Header({
  user,
  onLogin,
  onLogout,
  currentView,
  onViewChange,
  isClientActive,
}: HeaderProps) {
  return (
    <header className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md shadow-sm h-16 flex justify-between items-center px-4 md:px-16 border-b border-gray-100">
      <div className="flex items-center gap-3">
        <div 
          onClick={() => onViewChange('landing')}
          className="flex items-center gap-2 cursor-pointer text-amber-700 hover:opacity-80 transition-opacity"
        >
          <Camera className="w-6 h-6 text-amber-600" />
          <h1 className="font-serif text-xl md:text-2xl font-bold tracking-tight">Magizh Studio</h1>
        </div>
      </div>

      <nav className="hidden md:flex gap-8 items-center text-sm font-medium">
        <button
          onClick={() => onViewChange('landing')}
          className={`transition-colors ${
            currentView === 'landing' ? 'text-amber-700 font-bold' : 'text-gray-600 hover:text-amber-700'
          }`}
        >
          Home
        </button>
        {isClientActive && (
          <>
            <button
              onClick={() => onViewChange('swipe')}
              className={`transition-colors ${
                currentView === 'swipe' ? 'text-amber-700 font-bold' : 'text-gray-600 hover:text-amber-700'
              }`}
            >
              Swipe Select
            </button>
            <button
              onClick={() => onViewChange('review')}
              className={`transition-colors ${
                currentView === 'review' ? 'text-amber-700 font-bold' : 'text-gray-600 hover:text-amber-700'
              }`}
            >
              Review Selection
            </button>
          </>
        )}
        <button
          onClick={() => onViewChange('dashboard')}
          className={`transition-colors ${
            currentView === 'dashboard' ? 'text-amber-700 font-bold' : 'text-gray-600 hover:text-amber-700'
          }`}
        >
          Studio Dashboard
        </button>
      </nav>

      <div className="flex items-center gap-4">
        {user ? (
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-xs text-gray-500 font-medium">
              {user.displayName || user.email}
            </span>
            {user.photoURL ? (
              <img
                src={user.photoURL}
                alt="Profile"
                className="w-8 h-8 rounded-full border border-amber-200"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center text-amber-700">
                <UserIcon className="w-4 h-4" />
              </div>
            )}
            <button
              onClick={onLogout}
              className="text-gray-500 hover:text-red-600 transition-colors p-1"
              title="Sign Out"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        ) : (
          <button
            onClick={onLogin}
            className="flex items-center gap-2 bg-amber-600 text-white px-5 py-2 rounded-full font-sans text-sm font-semibold hover:bg-amber-700 transition-all active:scale-95 shadow-sm shadow-amber-600/15"
          >
            <LogIn className="w-4 h-4" />
            <span>Studio Login</span>
          </button>
        )}
      </div>
    </header>
  );
}
