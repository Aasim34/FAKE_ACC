import React from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { KPICard } from './KPICard';
import { Plus, Activity, Clock, CheckCircle2, AlertTriangle, Shield, BarChart3, TrendingUp } from 'lucide-react';

interface PredictionResult {
  id: string;
  prediction: 'Genuine' | 'Spammer';
  confidence: {
    genuine: number;
    spammer: number;
  };
  data: {
    username: string;
    fullName: string;
  };
  timestamp: Date;
}

interface DashboardProps {
  user: {
    username: string;
  };
  recentPredictions: PredictionResult[];
  onNavigateToNewPrediction: () => void;
}

export function Dashboard({ user, recentPredictions, onNavigateToNewPrediction }: DashboardProps) {
  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  const genuineCount = recentPredictions.filter(p => p.prediction === 'Genuine').length;
  const spammerCount = recentPredictions.filter(p => p.prediction === 'Spammer').length;
  const weeklyCount = recentPredictions.filter(p => {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return p.timestamp > weekAgo;
  }).length;

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Section */}
        <div className="mb-10">
          <h1 className="text-4xl font-semibold text-text-primary mb-3 tracking-tight">
            Welcome back, {user.username}!
          </h1>
          <p className="text-lg text-text-secondary max-w-2xl">
            Monitor Instagram profiles and detect potential spam accounts with AI-powered analysis.
          </p>
        </div>

        {/* KPI Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <KPICard
            title="New Prediction"
            value=""
            description="Analyze an Instagram profile"
            icon={Plus}
            variant="primary"
            onClick={onNavigateToNewPrediction}
          />
          
          <KPICard
            title="Total Predictions"
            value={recentPredictions.length.toString()}
            description="All-time classifications"
            icon={BarChart3}
            trend={weeklyCount > 0 ? {
              value: 12,
              direction: 'up',
              label: 'this week'
            } : undefined}
          />
          
          <KPICard
            title="Genuine Profiles"
            value={genuineCount.toString()}
            description="Verified as authentic"
            icon={CheckCircle2}
            variant="success"
          />
          
          <KPICard
            title="Model Accuracy"
            value="94.2%"
            description="Current model performance"
            icon={Shield}
            variant="primary"
            trend={{
              value: 2.1,
              direction: 'up',
              label: 'vs last version'
            }}
          />
        </div>

        {/* Model Status Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <Card className="p-6" style={{ boxShadow: 'var(--shadow-card)' }}>
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center space-x-3">
                <Activity className="h-6 w-6 text-success" />
                <span>Model Status</span>
              </CardTitle>
              <CardDescription>
                Current AI model information and performance metrics
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-text-secondary">Status</span>
                <Badge className="bg-success/10 text-success border-success/20">
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  Active
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-text-secondary">Version</span>
                <span className="text-sm font-medium text-text-primary">v2.1.0</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-text-secondary">Last Trained</span>
                <span className="text-sm font-medium text-text-primary">2 days ago</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-text-secondary">Accuracy</span>
                <span className="text-sm font-semibold text-success">94.2%</span>
              </div>
            </CardContent>
          </Card>

          <Card className="p-6" style={{ boxShadow: 'var(--shadow-card)' }}>
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center space-x-3">
                <TrendingUp className="h-6 w-6 text-primary" />
                <span>Quick Statistics</span>
              </CardTitle>
              <CardDescription>
                Your recent activity and prediction breakdown
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-text-secondary">Total Predictions</span>
                <span className="text-lg font-semibold text-text-primary">{recentPredictions.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-text-secondary">Genuine Profiles</span>
                <span className="text-lg font-semibold text-success">{genuineCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-text-secondary">Spam Profiles</span>
                <span className="text-lg font-semibold text-danger">{spammerCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-text-secondary">This Week</span>
                <span className="text-lg font-semibold text-primary">{weeklyCount}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Classifications */}
        <Card className="p-6" style={{ boxShadow: 'var(--shadow-card)' }}>
          <CardHeader className="pb-6">
            <CardTitle className="text-xl font-semibold text-text-primary">Recent Classifications</CardTitle>
            <CardDescription className="text-text-secondary">
              Your latest profile analyses and predictions
            </CardDescription>
          </CardHeader>
          <CardContent>
            {recentPredictions.length === 0 ? (
              <div className="text-center py-12">
                <div className="mx-auto w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-6">
                  <AlertTriangle className="h-8 w-8 text-text-muted" />
                </div>
                <h3 className="text-lg font-semibold text-text-primary mb-2">No classifications yet</h3>
                <p className="text-text-secondary mb-6 max-w-sm mx-auto">
                  Start by analyzing your first Instagram profile to detect if it's genuine or spam
                </p>
                <Button 
                  onClick={onNavigateToNewPrediction}
                  size="lg"
                  className="bg-primary hover:bg-primary-hover"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Start Analysis
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {recentPredictions.map((prediction, index) => (
                  <div 
                    key={prediction.id} 
                    className="flex items-center justify-between p-4 border border-border-subtle rounded-lg hover:border-border-default transition-colors bg-background-elevated"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <div className="flex-1">
                      <div className="flex items-center space-x-3">
                        <div>
                          <p className="font-medium text-text-primary">@{prediction.data.username}</p>
                          <p className="text-sm text-text-secondary">{prediction.data.fullName}</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-6">
                      <Badge 
                        className={
                          prediction.prediction === 'Genuine' 
                            ? 'bg-success/10 text-success border-success/20' 
                            : 'bg-danger/10 text-danger border-danger/20'
                        }
                      >
                        {prediction.prediction}
                      </Badge>
                      
                      <div className="text-right">
                        <p className="text-sm font-semibold text-text-primary">
                          {prediction.prediction === 'Genuine' 
                            ? prediction.confidence.genuine 
                            : prediction.confidence.spammer}% confidence
                        </p>
                        <p className="text-xs text-text-muted">
                          {formatTimeAgo(prediction.timestamp)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
                
                {recentPredictions.length >= 3 && (
                  <div className="text-center pt-6 border-t border-border-subtle">
                    <Button variant="outline" size="sm" className="font-medium">
                      View All History
                    </Button>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}