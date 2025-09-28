import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { 
  Search, 
  Filter, 
  Eye, 
  Image, 
  Lock, 
  Unlock,
  AlertTriangle,
  Plus,
  Calendar
} from 'lucide-react';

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

interface HistoryProps {
  predictions: PredictionResult[];
  onViewDetails: (result: PredictionResult) => void;
}

export function History({ predictions, onViewDetails }: HistoryProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'Genuine' | 'Spammer'>('all');
  const [selectedResult, setSelectedResult] = useState<PredictionResult | null>(null);

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  // Filter predictions based on search term and filter type
  const filteredPredictions = predictions.filter(prediction => {
    const matchesSearch = 
      prediction.data.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      prediction.data.fullName.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = filterType === 'all' || prediction.prediction === filterType;
    
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl mb-2">Classification History</h1>
        <p className="text-muted-foreground">
          Filter past classifications to find patterns and review your analyses
        </p>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-lg">Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Label htmlFor="search">Search by username or name</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search"
                  placeholder="Search profiles..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <div className="sm:w-48">
              <Label htmlFor="filter">Filter by result</Label>
              <Select value={filterType} onValueChange={(value: 'all' | 'Genuine' | 'Spammer') => setFilterType(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Results</SelectItem>
                  <SelectItem value="Genuine">Genuine Only</SelectItem>
                  <SelectItem value="Spammer">Spammer Only</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      {filteredPredictions.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <AlertTriangle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg mb-2">
              {predictions.length === 0 ? 'No classifications yet' : 'No results found'}
            </h3>
            <p className="text-muted-foreground mb-4">
              {predictions.length === 0 
                ? 'Start by analyzing your first Instagram profile'
                : 'Try adjusting your search terms or filters'
              }
            </p>
            {predictions.length === 0 && (
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                New Prediction
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle>Classifications</CardTitle>
                <CardDescription>
                  {filteredPredictions.length} of {predictions.length} results
                </CardDescription>
              </div>
              <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                <Filter className="h-4 w-4" />
                <span>
                  {filterType === 'all' ? 'All' : filterType} • {searchTerm ? `"${searchTerm}"` : 'All profiles'}
                </span>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Username</TableHead>
                    <TableHead>Full Name</TableHead>
                    <TableHead className="text-center">Profile</TableHead>
                    <TableHead className="text-center">Private</TableHead>
                    <TableHead className="text-right">Posts</TableHead>
                    <TableHead className="text-right">Followers</TableHead>
                    <TableHead className="text-right">Following</TableHead>
                    <TableHead>Prediction</TableHead>
                    <TableHead className="text-right">Confidence</TableHead>
                    <TableHead className="text-center">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPredictions.map((prediction) => (
                    <TableRow key={prediction.id} className="hover:bg-muted/50">
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="text-sm">{formatDate(prediction.timestamp).split(',')[0]}</span>
                          <span className="text-xs text-muted-foreground">
                            {formatTimeAgo(prediction.timestamp)}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-sm">
                        {prediction.data.username}
                      </TableCell>
                      <TableCell>{prediction.data.fullName}</TableCell>
                      <TableCell className="text-center">
                        {prediction.data.profilePicture ? (
                          <Image className="h-4 w-4 mx-auto text-success" />
                        ) : (
                          <div className="h-4 w-4 mx-auto bg-muted rounded-full" />
                        )}
                      </TableCell>
                      <TableCell className="text-center">
                        {prediction.data.privateAccount ? (
                          <Lock className="h-4 w-4 mx-auto text-muted-foreground" />
                        ) : (
                          <Unlock className="h-4 w-4 mx-auto text-muted-foreground" />
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        {prediction.data.numberOfPosts.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right">
                        {prediction.data.numberOfFollowers.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right">
                        {prediction.data.numberOfFollows.toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant={prediction.prediction === 'Genuine' ? 'secondary' : 'destructive'}
                          className={prediction.prediction === 'Genuine' ? 'bg-success text-success-foreground' : ''}
                        >
                          {prediction.prediction}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="text-sm">
                          {prediction.prediction === 'Genuine' 
                            ? prediction.confidence.genuine 
                            : prediction.confidence.spammer}%
                        </span>
                      </TableCell>
                      <TableCell className="text-center">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => setSelectedResult(prediction)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-2xl">
                            <DialogHeader>
                              <DialogTitle>Classification Details</DialogTitle>
                              <DialogDescription>
                                Full analysis result for {selectedResult?.data.username}
                              </DialogDescription>
                            </DialogHeader>
                            {selectedResult && (
                              <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                  <span>Classification:</span>
                                  <Badge 
                                    variant={selectedResult.prediction === 'Genuine' ? 'secondary' : 'destructive'}
                                    className={selectedResult.prediction === 'Genuine' ? 'bg-success text-success-foreground' : ''}
                                  >
                                    {selectedResult.prediction}
                                  </Badge>
                                </div>
                                
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                  <div>
                                    <span className="text-muted-foreground">Username:</span>
                                    <p>{selectedResult.data.username}</p>
                                  </div>
                                  <div>
                                    <span className="text-muted-foreground">Full Name:</span>
                                    <p>{selectedResult.data.fullName}</p>
                                  </div>
                                  <div>
                                    <span className="text-muted-foreground">Posts:</span>
                                    <p>{selectedResult.data.numberOfPosts.toLocaleString()}</p>
                                  </div>
                                  <div>
                                    <span className="text-muted-foreground">Followers:</span>
                                    <p>{selectedResult.data.numberOfFollowers.toLocaleString()}</p>
                                  </div>
                                  <div>
                                    <span className="text-muted-foreground">Following:</span>
                                    <p>{selectedResult.data.numberOfFollows.toLocaleString()}</p>
                                  </div>
                                  <div>
                                    <span className="text-muted-foreground">Analyzed:</span>
                                    <p>{formatDate(selectedResult.timestamp)}</p>
                                  </div>
                                </div>
                                
                                {selectedResult.data.description && (
                                  <div>
                                    <span className="text-muted-foreground text-sm">Bio:</span>
                                    <p className="text-sm mt-1 p-2 bg-muted rounded">
                                      {selectedResult.data.description}
                                    </p>
                                  </div>
                                )}
                                
                                <div className="flex gap-2 pt-4">
                                  <Button 
                                    onClick={() => onViewDetails(selectedResult)}
                                    className="flex-1"
                                  >
                                    View Full Analysis
                                  </Button>
                                </div>
                              </div>
                            )}
                          </DialogContent>
                        </Dialog>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}