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

const FreightPage = () => {
  const { t, language } = useLanguage();
  const [formData, setFormData] = useState({
    origin_port: '',
    destination_port: '',
    weight_kg: '',
    volume_m3: '',
    transport_mode: 'sea',
    incoterm: 'FOB',
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const transportModes = [
    { value: 'sea', label: t('sea') },
    { value: 'air', label: t('air') },
    { value: 'road', label: t('road') },
    { value: 'rail', label: t('rail') },
  ];

  const incoterms = ['EXW', 'FCA', 'FAS', 'FOB', 'CFR', 'CIF', 'CPT', 'CIP', 'DAP', 'DPU', 'DDP'];

  const handleCalculate = async () => {
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await axios.post(`${API}/freight/calculate`, {
        ...formData,
        weight_kg: parseFloat(formData.weight_kg),
        volume_m3: parseFloat(formData.volume_m3),
        language: language,
      });
      setResult(response.data);
    } catch (err) {
      console.error('Freight error:', err);
      setError(err.response?.data?.detail || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8" data-testid="freight-page">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">{t('freightTitle')}</h1>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Input Section */}
          <Card>
            <CardHeader>
              <CardTitle>{t('freightTitle')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>{t('originPort')}</Label>
                <Input
                  value={formData.origin_port}
                  onChange={(e) => setFormData({...formData, origin_port: e.target.value})}
                  placeholder="e.g., Shanghai Port"
                  data-testid="origin-port-input"
                />
              </div>
              <div className="space-y-2">
                <Label>{t('destinationPort')}</Label>
                <Input
                  value={formData.destination_port}
                  onChange={(e) => setFormData({...formData, destination_port: e.target.value})}
                  placeholder="e.g., Rotterdam Port"
                  data-testid="destination-port-input"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{t('weight')}</Label>
                  <Input
                    type="number"
                    value={formData.weight_kg}
                    onChange={(e) => setFormData({...formData, weight_kg: e.target.value})}
                    placeholder="1000"
                    data-testid="weight-input"
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t('volume')}</Label>
                  <Input
                    type="number"
                    step="0.1"
                    value={formData.volume_m3}
                    onChange={(e) => setFormData({...formData, volume_m3: e.target.value})}
                    placeholder="10.5"
                    data-testid="volume-input"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>{t('transportMode')}</Label>
                <Select value={formData.transport_mode} onValueChange={(val) => setFormData({...formData, transport_mode: val})}>
                  <SelectTrigger data-testid="transport-mode-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {transportModes.map((mode) => (
                      <SelectItem key={mode.value} value={mode.value}>{mode.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Incoterm</Label>
                <Select value={formData.incoterm} onValueChange={(val) => setFormData({...formData, incoterm: val})}>
                  <SelectTrigger data-testid="freight-incoterm-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {incoterms.map((term) => (
                      <SelectItem key={term} value={term}>{term}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleCalculate} disabled={loading} className="w-full" data-testid="freight-calculate-btn">
                {loading ? t('loading') : t('calculate')}
              </Button>
            </CardContent>
          </Card>

          {/* Result Section */}
          <Card>
            <CardHeader>
              <CardTitle>{t('estimatedCost')}</CardTitle>
            </CardHeader>
            <CardContent>
              {error && (
                <Alert variant="destructive" className="mb-4">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              {result ? (
                <div className="space-y-6" data-testid="freight-result">
                  <div className="bg-blue-50 p-6 rounded-lg">
                    <p className="text-sm text-gray-600 mb-1">{t('estimatedCost')}</p>
                    <p className="text-4xl font-bold text-blue-600">
                      ${result.estimated_cost.toLocaleString()}
                    </p>
                    <p className="text-sm text-gray-500 mt-1">{result.currency}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">{t('transitTime')}</h4>
                    <p className="text-lg">{result.transit_time_days}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-3">{t('costBreakdown')}</h4>
                    <div className="space-y-2">
                      {Object.entries(result.cost_breakdown).map(([key, value]) => (
                        <div key={key} className="flex justify-between text-sm">
                          <span className="text-gray-600 capitalize">{key.replace('_', ' ')}</span>
                          <span className="font-medium">${typeof value === 'number' ? value.toLocaleString() : value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">{t('recommendations')}</h4>
                    <p className="text-sm text-gray-700">{result.recommendations}</p>
                  </div>
                </div>
              ) : (
                <div className="text-center text-gray-500 py-12">
                  <p>{language === 'en' ? 'Fill in the details to get an estimate' : 'Remplissez les détails pour obtenir une estimation'}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default FreightPage;
