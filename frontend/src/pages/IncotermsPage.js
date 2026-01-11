import React, { useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import apiClient from '../services/api';
import Navigation from '../components/Navigation';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Alert, AlertDescription } from '../components/ui/alert';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const IncotermsPage = () => {
  const { t, language } = useLanguage();
  const [formData, setFormData] = useState({
    incoterm: 'EXW',
    origin_country: '',
    destination_country: '',
    product_value: '',
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const incoterms = ['EXW', 'FCA', 'FAS', 'FOB', 'CFR', 'CIF', 'CPT', 'CIP', 'DAP', 'DPU', 'DDP'];

  const handleCalculate = async () => {
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await axios.post(`${API}/incoterms/explain`, {
        ...formData,
        product_value: parseFloat(formData.product_value),
        language: language,
      });
      setResult(response.data);
    } catch (err) {
      console.error('Incoterms error:', err);
      setError(err.response?.data?.detail || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8" data-testid="incoterms-page">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">{t('incotermsTitle')}</h1>

        <div className="grid md:grid-cols-5 gap-6">
          {/* Input Section */}
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>{t('selectIncoterm')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>{t('selectIncoterm')}</Label>
                <Select value={formData.incoterm} onValueChange={(val) => setFormData({...formData, incoterm: val})}>
                  <SelectTrigger data-testid="incoterm-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {incoterms.map((term) => (
                      <SelectItem key={term} value={term}>{term}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>{t('originCountry')}</Label>
                <Input
                  value={formData.origin_country}
                  onChange={(e) => setFormData({...formData, origin_country: e.target.value})}
                  placeholder="e.g., USA"
                  data-testid="origin-country-input"
                />
              </div>
              <div className="space-y-2">
                <Label>{t('destinationCountry')}</Label>
                <Input
                  value={formData.destination_country}
                  onChange={(e) => setFormData({...formData, destination_country: e.target.value})}
                  placeholder="e.g., France"
                  data-testid="destination-country-input"
                />
              </div>
              <div className="space-y-2">
                <Label>{t('productValue')}</Label>
                <Input
                  type="number"
                  value={formData.product_value}
                  onChange={(e) => setFormData({...formData, product_value: e.target.value})}
                  placeholder="10000"
                  data-testid="product-value-input"
                />
              </div>
              <Button onClick={handleCalculate} disabled={loading} className="w-full" data-testid="calculate-btn">
                {loading ? t('loading') : t('calculate')}
              </Button>
            </CardContent>
          </Card>

          {/* Result Section */}
          <Card className="md:col-span-3">
            <CardHeader>
              <CardTitle>{t('explanation')}</CardTitle>
            </CardHeader>
            <CardContent>
              {error && (
                <Alert variant="destructive" className="mb-4">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              {result ? (
                <div className="space-y-6" data-testid="incoterm-result">
                  <div>
                    <h3 className="font-semibold text-lg mb-2">{result.incoterm}</h3>
                    <p className="text-sm text-gray-700">{result.explanation}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">{t('sellerObligations')}</h4>
                    <ul className="list-disc list-inside space-y-1">
                      {result.seller_obligations.map((ob, idx) => (
                        <li key={idx} className="text-sm text-gray-700">{ob}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">{t('buyerObligations')}</h4>
                    <ul className="list-disc list-inside space-y-1">
                      {result.buyer_obligations.map((ob, idx) => (
                        <li key={idx} className="text-sm text-gray-700">{ob}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">{t('recommendations')}</h4>
                    <p className="text-sm text-gray-700">{result.recommendations}</p>
                  </div>
                </div>
              ) : (
                <div className="text-center text-gray-500 py-12">
                  <p>{language === 'en' ? 'Fill in the details to get started' : 'Remplissez les détails pour commencer'}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default IncotermsPage;
