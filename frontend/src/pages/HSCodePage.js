import React, { useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import apiClient from '../services/api';
import Navigation from '../components/Navigation';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/textarea';
import { Label } from '../components/ui/label';
import { Alert, AlertDescription } from '../components/ui/alert';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const HSCodePage = () => {
  const { t, language } = useLanguage();
  const [description, setDescription] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLookup = async () => {
    if (!description.trim()) return;

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await axios.post(`${API}/hs-code/lookup`, {
        product_description: description,
        language: language,
      });
      setResult(response.data);
    } catch (err) {
      console.error('HS Code lookup error:', err);
      setError(err.response?.data?.detail || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8" data-testid="hs-code-page">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">{t('hsCodeTitle')}</h1>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Input Section */}
          <Card>
            <CardHeader>
              <CardTitle>{t('productDescription')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="description">{t('productDescription')}</Label>
                <Textarea
                  id="description"
                  rows={6}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={t('productDescPlaceholder')}
                  data-testid="hs-code-description-input"
                />
              </div>
              <Button 
                onClick={handleLookup} 
                disabled={loading || !description.trim()} 
                className="w-full"
                data-testid="hs-code-lookup-btn"
              >
                {loading ? t('loading') : t('lookupCode')}
              </Button>
            </CardContent>
          </Card>

          {/* Result Section */}
          <Card>
            <CardHeader>
              <CardTitle>{t('hsCodeResult')}</CardTitle>
            </CardHeader>
            <CardContent>
              {error && (
                <Alert variant="destructive" className="mb-4">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              {result ? (
                <div className="space-y-4" data-testid="hs-code-result">
                  <div>
                    <Label className="text-sm font-medium text-gray-500">HS Code</Label>
                    <p className="text-2xl font-bold text-blue-600 mt-1">{result.hs_code}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">{t('category')}</Label>
                    <p className="text-lg mt-1">{result.category}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Description</Label>
                    <p className="text-sm mt-1">{result.description}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">{t('additionalInfo')}</Label>
                    <p className="text-sm mt-1">{result.additional_info}</p>
                  </div>
                </div>
              ) : (
                <div className="text-center text-gray-500 py-12">
                  <p>{language === 'en' ? 'Enter a product description to get started' : 'Entrez une description de produit pour commencer'}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default HSCodePage;
