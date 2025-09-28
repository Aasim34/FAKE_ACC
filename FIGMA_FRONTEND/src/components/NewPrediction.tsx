import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Switch } from './ui/switch';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './ui/collapsible';
import { Alert, AlertDescription } from './ui/alert';
import { ChevronDown, ChevronRight, Loader2, Info } from 'lucide-react';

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

interface NewPredictionProps {
  onSubmit: (data: PredictionData) => void;
}

export function NewPrediction({ onSubmit }: NewPredictionProps) {
  const [formData, setFormData] = useState<PredictionData>({
    profilePicture: true,
    username: '',
    fullName: '',
    description: '',
    hasExternalUrl: false,
    privateAccount: false,
    numberOfPosts: 0,
    numberOfFollowers: 0,
    numberOfFollows: 0,
  });
  
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.username.trim()) {
      newErrors.username = 'Username is required';
    }
    
    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full name is required';
    }
    
    if (formData.numberOfPosts < 0) {
      newErrors.numberOfPosts = 'Number of posts cannot be negative';
    }
    
    if (formData.numberOfFollowers < 0) {
      newErrors.numberOfFollowers = 'Number of followers cannot be negative';
    }
    
    if (formData.numberOfFollows < 0) {
      newErrors.numberOfFollows = 'Number of follows cannot be negative';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    
    // Simulate API call delay
    setTimeout(() => {
      onSubmit(formData);
      setIsLoading(false);
    }, 1500);
  };

  const handleReset = () => {
    setFormData({
      profilePicture: true,
      username: '',
      fullName: '',
      description: '',
      hasExternalUrl: false,
      privateAccount: false,
      numberOfPosts: 0,
      numberOfFollowers: 0,
      numberOfFollows: 0,
    });
    setErrors({});
  };

  // Derived features for advanced section
  const derivedFeatures = {
    fullnameWords: formData.fullName.trim().split(/\s+/).filter(word => word.length > 0).length,
    usernameNums: (formData.username.match(/\d/g) || []).length,
    usernameLength: formData.username.length,
    fullnameNums: (formData.fullName.match(/\d/g) || []).length,
    fullnameLength: formData.fullName.length,
    nameEqualsUsername: formData.fullName.toLowerCase().replace(/\s/g, '') === formData.username.toLowerCase(),
    descriptionLength: formData.description.length,
  };

  return (
    <div className="min-h-screen bg-background pt-24 pb-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="mb-8">
          <ol className="flex items-center space-x-2 text-sm text-text-muted">
            <li>Home</li>
            <li>/</li>
            <li className="text-text-primary font-medium">New Prediction</li>
          </ol>
        </nav>

        <div className="mb-10">
          <h1 className="text-4xl font-semibold text-text-primary mb-4 tracking-tight">
            Classify Instagram Profile
          </h1>
          <p className="text-lg text-text-secondary max-w-2xl">
            Enter profile details to evaluate authenticity using our AI model. Our advanced algorithm analyzes multiple factors to determine if a profile is genuine or spam.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <Card className="p-6" style={{ boxShadow: 'var(--shadow-card)' }}>
            <CardHeader className="pb-6">
              <CardTitle className="text-xl font-semibold text-text-primary">Profile Information</CardTitle>
              <CardDescription className="text-text-secondary">
                Provide the basic profile details for analysis
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 pt-0">
              {/* Profile Picture Toggle */}
              <div className="flex items-center justify-between p-4 border border-border-subtle rounded-lg bg-background-elevated">
                <div className="space-y-1">
                  <Label htmlFor="profile-picture" className="text-sm font-medium text-text-primary">Profile Picture</Label>
                  <p className="text-sm text-text-secondary">
                    Does this account have a profile picture?
                  </p>
                </div>
                <Switch
                  id="profile-picture"
                  checked={formData.profilePicture}
                  onCheckedChange={(checked) => 
                    setFormData(prev => ({ ...prev, profilePicture: checked }))
                  }
                  className="data-[state=checked]:bg-primary"
                />
              </div>

              {/* Username */}
              <div className="space-y-3">
                <Label htmlFor="username" className="text-sm font-medium text-text-primary">
                  Username <span className="text-danger">*</span>
                </Label>
                <Input
                  id="username"
                  type="text"
                  placeholder="e.g., johndoe123"
                  value={formData.username}
                  onChange={(e) => setFormData(prev => ({ ...prev, username: e.target.value }))}
                  className={`h-12 bg-input-background border-border-subtle focus:border-primary focus:ring-2 focus:ring-primary/20 ${
                    errors.username ? 'border-danger focus:border-danger focus:ring-danger/20' : ''
                  }`}
                />
                {errors.username && (
                  <p className="text-sm text-danger font-medium">{errors.username}</p>
                )}
              </div>

              {/* Full Name */}
              <div className="space-y-3">
                <Label htmlFor="full-name" className="text-sm font-medium text-text-primary">
                  Full Name <span className="text-danger">*</span>
                </Label>
                <Input
                  id="full-name"
                  type="text"
                  placeholder="e.g., John Doe"
                  value={formData.fullName}
                  onChange={(e) => setFormData(prev => ({ ...prev, fullName: e.target.value }))}
                  className={`h-12 bg-input-background border-border-subtle focus:border-primary focus:ring-2 focus:ring-primary/20 ${
                    errors.fullName ? 'border-danger focus:border-danger focus:ring-danger/20' : ''
                  }`}
                />
                {errors.fullName && (
                  <p className="text-sm text-danger font-medium">{errors.fullName}</p>
                )}
              </div>

              {/* Description */}
              <div className="space-y-3">
                <Label htmlFor="description" className="text-sm font-medium text-text-primary">Bio/Description</Label>
                <Textarea
                  id="description"
                  placeholder="Enter the profile bio or description..."
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  rows={4}
                  className="bg-input-background border-border-subtle focus:border-primary focus:ring-2 focus:ring-primary/20 resize-none"
                />
                <p className="text-sm text-text-muted">
                  {formData.description.length} characters
                </p>
              </div>

              {/* Toggle Options */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* External URL Toggle */}
                <div className="flex items-center justify-between p-4 border border-border-subtle rounded-lg bg-background-elevated">
                  <div className="space-y-1">
                    <Label htmlFor="external-url" className="text-sm font-medium text-text-primary">Has External URL</Label>
                    <p className="text-sm text-text-secondary">
                      External link in bio?
                    </p>
                  </div>
                  <Switch
                    id="external-url"
                    checked={formData.hasExternalUrl}
                    onCheckedChange={(checked) => 
                      setFormData(prev => ({ ...prev, hasExternalUrl: checked }))
                    }
                    className="data-[state=checked]:bg-primary"
                  />
                </div>

                {/* Private Account Toggle */}
                <div className="flex items-center justify-between p-4 border border-border-subtle rounded-lg bg-background-elevated">
                  <div className="space-y-1">
                    <Label htmlFor="private-account" className="text-sm font-medium text-text-primary">Private Account</Label>
                    <p className="text-sm text-text-secondary">
                      Is this private?
                    </p>
                  </div>
                  <Switch
                    id="private-account"
                    checked={formData.privateAccount}
                    onCheckedChange={(checked) => 
                      setFormData(prev => ({ ...prev, privateAccount: checked }))
                    }
                    className="data-[state=checked]:bg-primary"
                  />
                </div>
              </div>
          </CardContent>
        </Card>

          <Card className="p-6" style={{ boxShadow: 'var(--shadow-card)' }}>
            <CardHeader className="pb-6">
              <CardTitle className="text-xl font-semibold text-text-primary">Account Metrics</CardTitle>
              <CardDescription className="text-text-secondary">
                Enter the numerical account statistics for analysis
              </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-0">
              {/* Number of Posts */}
              <div className="space-y-3">
                <Label htmlFor="posts" className="text-sm font-medium text-text-primary">Number of Posts</Label>
                <Input
                  id="posts"
                  type="number"
                  min="0"
                  placeholder="0"
                  value={formData.numberOfPosts}
                  onChange={(e) => setFormData(prev => ({ ...prev, numberOfPosts: parseInt(e.target.value) || 0 }))}
                  className={`h-12 bg-input-background border-border-subtle focus:border-primary focus:ring-2 focus:ring-primary/20 ${
                    errors.numberOfPosts ? 'border-danger focus:border-danger focus:ring-danger/20' : ''
                  }`}
                />
                {errors.numberOfPosts && (
                  <p className="text-sm text-danger font-medium">{errors.numberOfPosts}</p>
                )}
              </div>

              {/* Number of Followers */}
              <div className="space-y-3">
                <Label htmlFor="followers" className="text-sm font-medium text-text-primary">Number of Followers</Label>
                <Input
                  id="followers"
                  type="number"
                  min="0"
                  placeholder="0"
                  value={formData.numberOfFollowers}
                  onChange={(e) => setFormData(prev => ({ ...prev, numberOfFollowers: parseInt(e.target.value) || 0 }))}
                  className={`h-12 bg-input-background border-border-subtle focus:border-primary focus:ring-2 focus:ring-primary/20 ${
                    errors.numberOfFollowers ? 'border-danger focus:border-danger focus:ring-danger/20' : ''
                  }`}
                />
                {errors.numberOfFollowers && (
                  <p className="text-sm text-danger font-medium">{errors.numberOfFollowers}</p>
                )}
              </div>

              {/* Number of Follows */}
              <div className="space-y-3">
                <Label htmlFor="follows" className="text-sm font-medium text-text-primary">Number of Follows</Label>
                <Input
                  id="follows"
                  type="number"
                  min="0"
                  placeholder="0"
                  value={formData.numberOfFollows}
                  onChange={(e) => setFormData(prev => ({ ...prev, numberOfFollows: parseInt(e.target.value) || 0 }))}
                  className={`h-12 bg-input-background border-border-subtle focus:border-primary focus:ring-2 focus:ring-primary/20 ${
                    errors.numberOfFollows ? 'border-danger focus:border-danger focus:ring-danger/20' : ''
                  }`}
                />
                {errors.numberOfFollows && (
                  <p className="text-sm text-danger font-medium">{errors.numberOfFollows}</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Advanced Features */}
          <Collapsible open={showAdvanced} onOpenChange={setShowAdvanced}>
            <CollapsibleTrigger asChild>
              <Card 
                className="cursor-pointer hover:border-border-default transition-all duration-200 p-6" 
                style={{ boxShadow: 'var(--shadow-card)' }}
              >
                <CardHeader className="p-0">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg font-semibold text-text-primary">Advanced Features</CardTitle>
                      <CardDescription className="text-text-secondary mt-1">
                        View derived features used by the model (read-only)
                      </CardDescription>
                    </div>
                    <div className="p-2 rounded-lg bg-primary/10">
                      {showAdvanced ? (
                        <ChevronDown className="h-5 w-5 text-primary" />
                      ) : (
                        <ChevronRight className="h-5 w-5 text-primary" />
                      )}
                    </div>
                  </div>
                </CardHeader>
              </Card>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <Card className="mt-4 p-6" style={{ boxShadow: 'var(--shadow-card)' }}>
                <CardContent className="p-0">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="space-y-2">
                      <Label className="text-xs font-medium text-text-muted uppercase tracking-wide">Fullname Words</Label>
                      <Badge variant="outline" className="bg-background-muted border-border-subtle">{derivedFeatures.fullnameWords}</Badge>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-medium text-text-muted uppercase tracking-wide">Username Numbers</Label>
                      <Badge variant="outline" className="bg-background-muted border-border-subtle">{derivedFeatures.usernameNums}</Badge>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-medium text-text-muted uppercase tracking-wide">Username Length</Label>
                      <Badge variant="outline" className="bg-background-muted border-border-subtle">{derivedFeatures.usernameLength}</Badge>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-medium text-text-muted uppercase tracking-wide">Fullname Numbers</Label>
                      <Badge variant="outline" className="bg-background-muted border-border-subtle">{derivedFeatures.fullnameNums}</Badge>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-medium text-text-muted uppercase tracking-wide">Fullname Length</Label>
                      <Badge variant="outline" className="bg-background-muted border-border-subtle">{derivedFeatures.fullnameLength}</Badge>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-medium text-text-muted uppercase tracking-wide">Name = Username</Label>
                      <Badge variant="outline" className="bg-background-muted border-border-subtle">{derivedFeatures.nameEqualsUsername ? 'Yes' : 'No'}</Badge>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-medium text-text-muted uppercase tracking-wide">Description Length</Label>
                      <Badge variant="outline" className="bg-background-muted border-border-subtle">{derivedFeatures.descriptionLength}</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </CollapsibleContent>
          </Collapsible>

          {/* Submit Actions */}
          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <Button 
              type="submit" 
              disabled={isLoading}
              className="flex-1 sm:flex-none h-12 bg-primary hover:bg-primary-hover text-primary-foreground font-medium"
              size="lg"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-5 w-5 mr-3 animate-spin" />
                  Analyzing Profile...
                </>
              ) : (
                'Run Prediction'
              )}
            </Button>
            
            <Button 
              type="button" 
              variant="outline" 
              onClick={handleReset}
              disabled={isLoading}
              size="lg"
              className="h-12 border-border-default hover:bg-background-muted font-medium"
            >
              Reset Form
            </Button>
          </div>

          {/* Disclaimer */}
          <Alert className="border-info/20 bg-info/5">
            <Info className="h-5 w-5 text-info" />
            <AlertDescription className="text-text-secondary">
              <strong className="text-text-primary">Important:</strong> Predictions are model-based estimates and should be used as guidance only. 
              Always verify suspicious accounts through additional investigation.
            </AlertDescription>
          </Alert>
        </form>
      </div>
    </div>
  );
}