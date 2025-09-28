import React from 'react';
import { LucideIcon } from 'lucide-react';
import { Card } from './ui/card';

interface KPICardProps {
  title: string;
  value: string | number;
  description?: string;
  icon: LucideIcon;
  trend?: {
    value: number;
    direction: 'up' | 'down';
    label: string;
  };
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger';
  onClick?: () => void;
}

export function KPICard({ 
  title, 
  value, 
  description, 
  icon: Icon, 
  trend,
  variant = 'default',
  onClick 
}: KPICardProps) {
  const variants = {
    default: {
      card: 'border-border-subtle bg-background-elevated hover:shadow-hover transition-all duration-200 hover:border-border-default',
      icon: 'text-text-muted bg-gray-100 dark:bg-gray-800',
      value: 'text-text-primary',
      title: 'text-text-secondary'
    },
    primary: {
      card: 'border-primary/20 bg-primary/5 hover:shadow-hover transition-all duration-200 hover:bg-primary/10',
      icon: 'text-primary bg-primary/10',
      value: 'text-primary',
      title: 'text-primary'
    },
    success: {
      card: 'border-success/20 bg-success/5 hover:shadow-hover transition-all duration-200 hover:bg-success/10',
      icon: 'text-success bg-success/10',
      value: 'text-success',
      title: 'text-success'
    },
    warning: {
      card: 'border-warning/20 bg-warning/5 hover:shadow-hover transition-all duration-200 hover:bg-warning/10',
      icon: 'text-warning bg-warning/10',
      value: 'text-warning',
      title: 'text-warning'
    },
    danger: {
      card: 'border-danger/20 bg-danger/5 hover:shadow-hover transition-all duration-200 hover:bg-danger/10',
      icon: 'text-danger bg-danger/10',
      value: 'text-danger',
      title: 'text-danger'
    }
  };

  const variantStyles = variants[variant];

  return (
    <Card 
      className={`p-6 ${variantStyles.card} ${onClick ? 'cursor-pointer' : ''} rounded-lg`}
      style={{ boxShadow: 'var(--shadow-card)' }}
      onClick={onClick}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-3">
          <h3 className={`text-sm font-medium ${variantStyles.title}`}>
            {title}
          </h3>
          <div className={`text-3xl font-semibold ${variantStyles.value}`}>
            {value}
          </div>
          {description && (
            <p className="text-sm text-text-muted">
              {description}
            </p>
          )}
          {trend && (
            <div className="flex items-center space-x-2 text-sm">
              <span className={trend.direction === 'up' ? 'text-success' : 'text-danger'}>
                {trend.direction === 'up' ? '↗' : '↘'} {Math.abs(trend.value)}%
              </span>
              <span className="text-text-muted">{trend.label}</span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-lg ${variantStyles.icon}`}>
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </Card>
  );
}