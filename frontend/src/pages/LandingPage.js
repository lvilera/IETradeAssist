import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Globe, Ship, FileText, TrendingUp, Search, Calculator, Truck } from 'lucide-react';

const LandingPage = () => {
  const { t, language, toggleLanguage } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();

  if (user) {
    navigate('/dashboard');
    return null;
  }

  const features = [
    {
      icon: Globe,
      title: t('feature1Title'),
      description: t('feature1Desc'),
    },
    {
      icon: Search,
      title: t('feature2Title'),
      description: t('feature2Desc'),
    },
    {
      icon: Calculator,
      title: t('feature3Title'),
      description: t('feature3Desc'),
    },
    {
      icon: Truck,
      title: t('feature4Title'),
      description: t('feature4Desc'),
    },
    {
      icon: FileText,
      title: t('feature5Title'),
      description: t('feature5Desc'),
    },
    {
      icon: TrendingUp,
      title: t('feature6Title'),
      description: t('feature6Desc'),
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Header */}
      <header className="container mx-auto px-4 py-6 flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold">IE</span>
          </div>
          <span className="font-bold text-2xl text-gray-900">TradeAssist</span>
        </div>
        <div className="flex items-center space-x-4">
          <Button variant="ghost" onClick={toggleLanguage} data-testid="lang-toggle-landing">
            <Globe className="w-4 h-4 mr-2" />
            {language.toUpperCase()}
          </Button>
          <Link to="/login">
            <Button variant="outline" data-testid="login-link">{t('login')}</Button>
          </Link>
          <Link to="/register">
            <Button data-testid="register-link">{t('register')}</Button>
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
          {t('heroTitle')}
        </h1>
        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          {t('heroSubtitle')}
        </p>
        <div className="flex justify-center space-x-4">
          <Link to="/register">
            <Button size="lg" className="text-lg px-8" data-testid="get-started-btn">
              {t('getStarted')}
            </Button>
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-20">
        <h2 className="text-3xl font-bold text-center mb-12">{t('features')}</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <Card key={index} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <feature.icon className="w-12 h-12 text-blue-600 mb-4" />
                <CardTitle>{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base">{feature.description}</CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8 mt-20">
        <div className="container mx-auto px-4 text-center">
          <p>&copy; 2025 TradeAssist. {language === 'en' ? 'All rights reserved.' : 'Tous droits réservés.'}</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
