import React, { useState, useEffect } from 'react';
import { Login } from './components/Login';
import { Register } from './components/Register';
import { Dashboard } from './components/Dashboard';
import { NewPrediction } from './components/NewPrediction';
import { Result } from './components/Result';
import { History } from './components/History';
import { Navigation } from './components/Navigation';
import { Toaster } from './components/ui/sonner';
import { 
  User, 
  loginUser, 
  registerUser, 
  getCurrentUser, 
  getRememberedUser, 
  saveCurrentUser, 
  logoutUser 
} from './services/auth';

type Page = 'login' | 'register' | 'dashboard' | 'new-prediction' | 'result' | 'history';

interface PredictionData {
  profilePicture: boolean;
  username: string;
  fullName: string;
  description: string;
  hasExternalUrl: boolean;
  privateAccount: boolean;
  numberOfPosts: number;
  numberOfFollowers: number;
  numberOfFollows: number;
}

interface PredictionResult {
  id: string;
  prediction: 'Genuine' | 'Spammer';
  confidence: {
    genuine: number;
    spammer: number;
  };
  data: PredictionData;
  timestamp: Date;
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('login');
  const [user, setUser] = useState<User | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [lastPredictionResult, setLastPredictionResult] = useState<PredictionResult | null>(null);
  const [predictionHistory, setPredictionHistory] = useState<PredictionResult[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Check for existing session on app load
  useEffect(() => {
    const checkExistingSession = () => {
      // First check for current user session
      let existingUser = getCurrentUser();
      
      // If no current session, check for remembered user
      if (!existingUser) {
        existingUser = getRememberedUser();
        if (existingUser) {
          // Re-establish session for remembered user
          saveCurrentUser(existingUser, true);
        }
      }
      
      if (existingUser) {
        setUser(existingUser);
        setCurrentPage('dashboard');
      }
      
      setIsLoading(false);
    };

    checkExistingSession();
  }, []);

  // Apply dark mode class to document
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Real login function
  const handleLogin = async (email: string, password: string, rememberMe: boolean = false) => {
    const result = await loginUser(email, password);
    
    if (result.success && result.user) {
      setUser(result.user);
      saveCurrentUser(result.user, rememberMe);
      setCurrentPage('dashboard');
      return { success: true };
    } else {
      return { success: false, error: result.error || 'Login failed' };
    }
  };

  // Real register function
  const handleRegister = async (username: string, email: string, password: string) => {
    const result = await registerUser(username, email, password);
    
    if (result.success && result.user) {
      setUser(result.user);
      saveCurrentUser(result.user, false); // Don't auto-remember on registration
      setCurrentPage('dashboard');
      return { success: true };
    } else {
      return { success: false, error: result.error || 'Registration failed' };
    }
  };

  const handleLogout = () => {
    logoutUser();
    setUser(null);
    setCurrentPage('login');
  };

  const handlePrediction = async (data: PredictionData) => {
    try {
      // Transform the frontend data to match the backend API format
      const requestData = {
        username: data.username,
        fullname: data.fullName,
        description: data.description,
        external_url: data.hasExternalUrl ? "https://example.com" : "",
        profile_pic: data.profilePicture ? 1 : 0,
        private: data.privateAccount ? 1 : 0,
        posts: data.numberOfPosts,
        followers: data.numberOfFollowers,
        following: data.numberOfFollows
      };

      // Call the backend API
      const response = await fetch('http://localhost:8001/predict', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const apiResult = await response.json();

      // Transform the backend response to match the frontend format
      const result: PredictionResult = {
        id: Date.now().toString(),
        prediction: apiResult.label as 'Genuine' | 'Spammer',
        confidence: {
          genuine: Math.round(apiResult.probabilities.genuine * 100),
          spammer: Math.round(apiResult.probabilities.spammer * 100)
        },
        data,
        timestamp: new Date()
      };

      setLastPredictionResult(result);
      setPredictionHistory(prev => [result, ...prev]);
      setCurrentPage('result');
    } catch (error) {
      console.error('Prediction API error:', error);
      
      // Show error message instead of fallback prediction
      alert(`Failed to connect to the prediction API: ${error}\n\nPlease make sure the FastAPI backend is running on http://localhost:8001`);
      return;
    }
  };

  const navigateTo = (page: Page) => {
    if (page === 'login' && user) {
      handleLogout();
    } else {
      setCurrentPage(page);
    }
  };

  // Show loading screen while checking session
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        {currentPage === 'login' ? (
          <Login 
            onLogin={handleLogin} 
            onNavigateToRegister={() => setCurrentPage('register')}
            isDarkMode={isDarkMode}
            onToggleDarkMode={() => setIsDarkMode(!isDarkMode)}
          />
        ) : (
          <Register 
            onRegister={handleRegister} 
            onNavigateToLogin={() => setCurrentPage('login')}
            isDarkMode={isDarkMode}
            onToggleDarkMode={() => setIsDarkMode(!isDarkMode)}
          />
        )}
        <Toaster />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation 
        user={user!} 
        currentPage={currentPage}
        onNavigate={navigateTo}
        isDarkMode={isDarkMode}
        onToggleDarkMode={() => setIsDarkMode(!isDarkMode)}
      />
      
      <main className="pt-16">
        {currentPage === 'dashboard' && (
          <Dashboard 
            user={user!}
            recentPredictions={predictionHistory.slice(0, 3)}
            onNavigateToNewPrediction={() => setCurrentPage('new-prediction')}
          />
        )}
        {currentPage === 'new-prediction' && (
          <NewPrediction onSubmit={handlePrediction} />
        )}
        {currentPage === 'result' && lastPredictionResult && (
          <Result 
            result={lastPredictionResult}
            onRunAnother={() => setCurrentPage('new-prediction')}
            onViewHistory={() => setCurrentPage('history')}
          />
        )}
        {currentPage === 'history' && (
          <History 
            predictions={predictionHistory}
            onViewDetails={(result) => {
              setLastPredictionResult(result);
              setCurrentPage('result');
            }}
          />
        )}
      </main>
      
      <Toaster />
    </div>
  );
}