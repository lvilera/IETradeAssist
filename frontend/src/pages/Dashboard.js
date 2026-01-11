import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';
import Navigation from '../components/Navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { MessageSquare, Search, Calculator, Truck, FileText, FileEdit } from 'lucide-react';

const Dashboard = () => {
  const { t } = useLanguage();
  const { user } = useAuth();

  const quickActions = [
    { title: t('aiChat'), description: t('chatPlaceholder'), icon: MessageSquare, path: '/chat', color: 'bg-blue-500' },
    { title: t('hsCode'), description: t('productDescPlaceholder'), icon: Search, path: '/hs-code', color: 'bg-green-500' },
    { title: t('incoterms'), description: t('calculate'), icon: Calculator, path: '/incoterms', color: 'bg-purple-500' },
    { title: t('freight'), description: t('estimatedCost'), icon: Truck, path: '/freight', color: 'bg-orange-500' },
    { title: t('documents'), description: t('analyzeDocument'), icon: FileText, path: '/documents', color: 'bg-red-500' },
    { title: t('templates'), description: t('generateTemplate'), icon: FileEdit, path: '/templates', color: 'bg-indigo-500' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8" data-testid="dashboard-page">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            {t('welcomeBack')}, {user?.name}!
          </h1>
          <p className="text-gray-600 mt-2">
            {t('quickActions')}
          </p>
        </div>

        {/* Quick Actions Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {quickActions.map((action, index) => (
            <Link key={index} to={action.path}>
              <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full" data-testid={`quick-action-${action.path.slice(1)}`}>
                <CardHeader>
                  <div className="flex items-center space-x-3">
                    <div className={`${action.color} p-3 rounded-lg`}>
                      <action.icon className="w-6 h-6 text-white" />
                    </div>
                    <CardTitle>{action.title}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-sm">{action.description}</CardDescription>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {/* Info Cards */}
        <div className="mt-12 grid md:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{t('feature1Title')}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">{t('feature1Desc')}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{t('feature3Title')}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">{t('feature3Desc')}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{t('feature4Title')}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">{t('feature4Desc')}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
