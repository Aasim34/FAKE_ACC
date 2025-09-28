import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Checkbox } from './ui/checkbox';
import { Alert, AlertDescription } from './ui/alert';
import { Shield, Moon, Sun } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface LoginProps {
  onLogin: (email: string, password: string, rememberMe: boolean) => Promise<{ success: boolean; error?: string }>;
  onNavigateToRegister: () => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
}

export function Login({ onLogin, onNavigateToRegister, isDarkMode, onToggleDarkMode }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }

    setIsLoading(true);
    
    try {
      const result = await onLogin(email, password, rememberMe);
      
      if (result.success) {
        toast.success('Successfully logged in!');
      } else {
        setError(result.error || 'Login failed');
        toast.error('Login failed');
      }
    } catch (error) {
      setError('An unexpected error occurred');
      toast.error('Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 sm:px-6 lg:px-8">
      <div className="absolute top-6 right-6">
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggleDarkMode}
          className="rounded-full"
        >
          {isDarkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </Button>
      </div>

      <Card className="w-full max-w-md p-8" style={{ boxShadow: 'var(--shadow-card)' }}>
        <CardHeader className="space-y-6 text-center pb-8">
          <div className="flex items-center justify-center space-x-3 mb-2">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Shield className="h-8 w-8 text-primary" />
            </div>
            <span className="text-2xl font-semibold text-text-primary">Spam Detector</span>
          </div>
          <div className="space-y-2">
            <CardTitle className="text-3xl font-semibold text-text-primary tracking-tight">Welcome back</CardTitle>
            <CardDescription className="text-text-secondary">
              Enter your credentials to access your account
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <Alert variant="destructive" className="border-danger/20 bg-danger/5">
                <AlertDescription className="text-danger">{error}</AlertDescription>
              </Alert>
            )}
            
            <div className="space-y-3">
              <Label htmlFor="email" className="text-sm font-medium text-text-primary">Email Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-12 bg-input-background border-border-subtle focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>
            
            <div className="space-y-3">
              <Label htmlFor="password" className="text-sm font-medium text-text-primary">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="h-12 bg-input-background border-border-subtle focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Checkbox
                  id="remember"
                  checked={rememberMe}
                  onCheckedChange={(checked) => setRememberMe(checked as boolean)}
                  className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                />
                <Label htmlFor="remember" className="text-sm font-medium text-text-secondary">
                  Remember me
                </Label>
              </div>
              <Button variant="link" className="px-0 text-primary hover:text-primary-hover">
                Forgot password?
              </Button>
            </div>
            
            <Button 
              type="submit" 
              className="w-full h-12 bg-primary hover:bg-primary-hover text-primary-foreground font-medium" 
              disabled={isLoading}
            >
              {isLoading ? 'Signing in...' : 'Sign in'}
            </Button>
            
            <div className="text-center pt-4">
              <span className="text-sm text-text-secondary">
                Don't have an account?{' '}
              </span>
              <Button 
                variant="link" 
                className="px-0 text-primary hover:text-primary-hover font-medium"
                onClick={onNavigateToRegister}
              >
                Create account
              </Button>
            </div>
          </form>

          <div className="mt-8 p-4 bg-background-muted border border-border-subtle rounded-lg">
            <p className="text-sm text-text-muted text-center">
              <strong>Note:</strong> Create an account to get started, or use any existing registered credentials.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}