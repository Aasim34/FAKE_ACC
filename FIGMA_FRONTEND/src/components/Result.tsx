import React, { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './ui/collapsible';
import { Alert, AlertDescription } from './ui/alert';
import { 
  CheckCircle2, 
  AlertTriangle, 
  ChevronDown, 
  ChevronRight, 
  Play, 
  Save, 
  Download,
  Info,
  User,
  Image,
  Link,
  Lock,
  FileText,
  Users,
  Grid3X3
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface PredictionResult {
  id: string;
  prediction: 'Genuine' | 'Spammer';
  confidence: {
    genuine: number;
    spammer: number;
  };
  data: {
    profilePicture: boolean;
    username: string;
    fullName: string;
    description: string;
    hasExternalUrl: boolean;
    privateAccount: boolean;
    numberOfPosts: number;
    numberOfFollowers: number;
    numberOfFollows: number;
  };
  timestamp: Date;
}

interface ResultProps {
  result: PredictionResult;
  onRunAnother: () => void;
  onViewHistory: () => void;
}

export function Result({ result, onRunAnother, onViewHistory }: ResultProps) {
  const [showExplanation, setShowExplanation] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    toast.success('Prediction saved to history');
  };

  const handleExport = () => {
    toast.success('Export feature coming soon!');
  };

  // Generate key indicators based on the data
  const getKeyIndicators = () => {
    const indicators = [];
    
    if (result.data.profilePicture) {
      indicators.push({ text: 'Has profile picture', type: 'positive' as const });
    } else {
      indicators.push({ text: 'No profile picture', type: 'negative' as const });
    }
    
    const usernameNumbers = (result.data.username.match(/\d/g) || []).length;
    if (usernameNumbers === 0) {
      indicators.push({ text: 'No numbers in username', type: 'positive' as const });
    } else if (usernameNumbers > 3) {
      indicators.push({ text: 'Many numbers in username', type: 'negative' as const });
    }
    
    if (result.data.description.length > 20) {
      indicators.push({ text: 'Has detailed bio', type: 'positive' as const });
    } else if (result.data.description.length === 0) {
      indicators.push({ text: 'No bio/description', type: 'negative' as const });
    }
    
    const followerRatio = result.data.numberOfFollows > 0 ? 
      result.data.numberOfFollowers / result.data.numberOfFollows : 0;
    
    if (followerRatio > 0.5 && followerRatio < 5) {
      indicators.push({ text: 'Balanced followers/follows ratio', type: 'positive' as const });
    } else if (followerRatio > 10) {
      indicators.push({ text: 'High followers, low follows', type: 'positive' as const });
    } else if (followerRatio < 0.1) {
      indicators.push({ text: 'Low followers, high follows', type: 'negative' as const });
    }
    
    if (result.data.numberOfPosts > 10) {
      indicators.push({ text: 'Active posting history', type: 'positive' as const });
    } else if (result.data.numberOfPosts < 3) {
      indicators.push({ text: 'Very few posts', type: 'negative' as const });
    }
    
    return indicators.slice(0, 5); // Show top 5 indicators
  };

  const keyIndicators = getKeyIndicators();
  const isGenuine = result.prediction === 'Genuine';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl mb-2">Analysis Result</h1>
        <p className="text-muted-foreground">
          Model confidence based on all provided attributes
        </p>
      </div>

      <div className="space-y-6">
        {/* Main Result Card */}
        <Card>
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              {isGenuine ? (
                <CheckCircle2 className="h-16 w-16 text-success" />
              ) : (
                <AlertTriangle className="h-16 w-16 text-danger" />
              )}
            </div>
            <CardTitle className="text-2xl mb-2">
              Profile Classification
            </CardTitle>
            <div className="flex justify-center">
              <Badge 
                variant={isGenuine ? 'secondary' : 'destructive'}
                className={`text-lg px-4 py-2 ${isGenuine ? 'bg-success text-success-foreground' : ''}`}
              >
                {result.prediction}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm">Genuine Confidence</span>
                  <span className="text-sm">{result.confidence.genuine}%</span>
                </div>
                <Progress value={result.confidence.genuine} className="h-2" />
              </div>
              
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm">Spammer Confidence</span>
                  <span className="text-sm">{result.confidence.spammer}%</span>
                </div>
                <Progress 
                  value={result.confidence.spammer} 
                  className="h-2"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Feature Summary Card */}
        <Card>
          <CardHeader>
            <CardTitle>Feature Summary</CardTitle>
            <CardDescription>
              The profile information used for this analysis
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm">Username</p>
                    <p className="text-sm text-muted-foreground">{result.data.username}</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm">Full Name</p>
                    <p className="text-sm text-muted-foreground">{result.data.fullName}</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <Image className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm">Profile Picture</p>
                    <p className="text-sm text-muted-foreground">
                      {result.data.profilePicture ? 'Yes' : 'No'}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <Link className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm">External URL</p>
                    <p className="text-sm text-muted-foreground">
                      {result.data.hasExternalUrl ? 'Yes' : 'No'}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <Lock className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm">Private Account</p>
                    <p className="text-sm text-muted-foreground">
                      {result.data.privateAccount ? 'Yes' : 'No'}
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <Grid3X3 className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm">Posts</p>
                    <p className="text-sm text-muted-foreground">{result.data.numberOfPosts.toLocaleString()}</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm">Followers</p>
                    <p className="text-sm text-muted-foreground">{result.data.numberOfFollowers.toLocaleString()}</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm">Following</p>
                    <p className="text-sm text-muted-foreground">{result.data.numberOfFollows.toLocaleString()}</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <FileText className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm">Bio/Description</p>
                    <p className="text-sm text-muted-foreground break-words">
                      {result.data.description || 'No description'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Why This Result */}
        <Collapsible open={showExplanation} onOpenChange={setShowExplanation}>
          <CollapsibleTrigger asChild>
            <Card className="cursor-pointer hover:bg-accent/50 transition-colors">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">Why This Result?</CardTitle>
                    <CardDescription>
                      Key indicators that influenced the prediction
                    </CardDescription>
                  </div>
                  {showExplanation ? (
                    <ChevronDown className="h-5 w-5" />
                  ) : (
                    <ChevronRight className="h-5 w-5" />
                  )}
                </div>
              </CardHeader>
            </Card>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <Card className="mt-2">
              <CardContent className="pt-6">
                <div className="space-y-3">
                  {keyIndicators.map((indicator, index) => (
                    <div key={index} className="flex items-center space-x-3">
                      <div className={`w-2 h-2 rounded-full ${
                        indicator.type === 'positive' ? 'bg-success' : 'bg-danger'
                      }`} />
                      <span className="text-sm">{indicator.text}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </CollapsibleContent>
        </Collapsible>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Button onClick={onRunAnother} size="lg" className="flex-1">
            <Play className="h-4 w-4 mr-2" />
            Run Another Prediction
          </Button>
          
          <Button 
            variant="outline" 
            size="lg"
            onClick={handleSave}
            disabled={saved}
          >
            <Save className="h-4 w-4 mr-2" />
            {saved ? 'Saved' : 'Save to History'}
          </Button>
          
          <Button 
            variant="outline" 
            size="lg"
            onClick={handleExport}
          >
            <Download className="h-4 w-4 mr-2" />
            Export PDF
          </Button>
        </div>

        {/* View History Link */}
        <div className="text-center">
          <Button variant="link" onClick={onViewHistory}>
            View All Classifications →
          </Button>
        </div>

        {/* Disclaimer */}
        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription>
            Predictions are model-based estimates and should be used as guidance only. 
            Always verify suspicious accounts through additional investigation.
          </AlertDescription>
        </Alert>
      </div>
    </div>
  );
}