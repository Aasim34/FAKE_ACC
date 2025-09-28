import React from 'react';
import { Button } from './ui/button';
import { Avatar, AvatarFallback } from './ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from './ui/dropdown-menu';
import { Moon, Sun, Shield, Home, Plus, History, LogOut } from 'lucide-react';

interface NavigationProps {
  user: {
    id: string;
    username: string;
    email: string;
  };
  currentPage: string;
  onNavigate: (page: 'dashboard' | 'new-prediction' | 'history' | 'login') => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
}

export function Navigation({ user, currentPage, onNavigate, isDarkMode, onToggleDarkMode }: NavigationProps) {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border-subtle" style={{ boxShadow: 'var(--shadow-card)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-10">
            <div className="flex items-center space-x-3">
              <div className="p-1.5 bg-primary/10 rounded-lg">
                <Shield className="h-6 w-6 text-primary" />
              </div>
              <span className="text-xl font-semibold text-text-primary">Spam Detector</span>
            </div>
            
            <div className="hidden md:flex items-center space-x-1">
              <Button 
                variant={currentPage === 'dashboard' ? 'default' : 'ghost'}
                onClick={() => onNavigate('dashboard')}
                className={`flex items-center space-x-2 h-9 px-3 ${
                  currentPage === 'dashboard' 
                    ? 'bg-primary text-primary-foreground hover:bg-primary-hover' 
                    : 'text-text-secondary hover:text-text-primary hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
              >
                <Home className="h-4 w-4" />
                <span>Home</span>
              </Button>
              
              <Button 
                variant={currentPage === 'new-prediction' ? 'default' : 'ghost'}
                onClick={() => onNavigate('new-prediction')}
                className={`flex items-center space-x-2 h-9 px-3 ${
                  currentPage === 'new-prediction' 
                    ? 'bg-primary text-primary-foreground hover:bg-primary-hover' 
                    : 'text-text-secondary hover:text-text-primary hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
              >
                <Plus className="h-4 w-4" />
                <span>New Prediction</span>
              </Button>
              
              <Button 
                variant={currentPage === 'history' ? 'default' : 'ghost'}
                onClick={() => onNavigate('history')}
                className={`flex items-center space-x-2 h-9 px-3 ${
                  currentPage === 'history' 
                    ? 'bg-primary text-primary-foreground hover:bg-primary-hover' 
                    : 'text-text-secondary hover:text-text-primary hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
              >
                <History className="h-4 w-4" />
                <span>History</span>
              </Button>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={onToggleDarkMode}
              className="rounded-full h-9 w-9 text-text-secondary hover:text-text-primary hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-9 w-9 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-primary/10 text-primary font-medium">
                      {user?.username?.slice(0, 2).toUpperCase() || 'U'}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <div className="flex flex-col space-y-1 p-3 border-b border-border-subtle">
                  <p className="text-sm font-medium text-text-primary">{user?.username}</p>
                  <p className="text-xs text-text-muted">{user?.email}</p>
                </div>
                <DropdownMenuItem 
                  onClick={() => onNavigate('login')}
                  className="flex items-center space-x-2 text-text-secondary hover:text-text-primary m-1"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden flex justify-around py-3 border-t border-border-subtle bg-background/95">
          <Button 
            variant={currentPage === 'dashboard' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => onNavigate('dashboard')}
            className={`flex flex-col items-center space-y-1.5 h-auto py-2 px-3 ${
              currentPage === 'dashboard' 
                ? 'bg-primary text-primary-foreground' 
                : 'text-text-muted hover:text-text-primary'
            }`}
          >
            <Home className="h-4 w-4" />
            <span className="text-xs font-medium">Home</span>
          </Button>
          
          <Button 
            variant={currentPage === 'new-prediction' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => onNavigate('new-prediction')}
            className={`flex flex-col items-center space-y-1.5 h-auto py-2 px-3 ${
              currentPage === 'new-prediction' 
                ? 'bg-primary text-primary-foreground' 
                : 'text-text-muted hover:text-text-primary'
            }`}
          >
            <Plus className="h-4 w-4" />
            <span className="text-xs font-medium">Predict</span>
          </Button>
          
          <Button 
            variant={currentPage === 'history' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => onNavigate('history')}
            className={`flex flex-col items-center space-y-1.5 h-auto py-2 px-3 ${
              currentPage === 'history' 
                ? 'bg-primary text-primary-foreground' 
                : 'text-text-muted hover:text-text-primary'
            }`}
          >
            <History className="h-4 w-4" />
            <span className="text-xs font-medium">History</span>
          </Button>
        </div>
      </div>
    </nav>
  );
}