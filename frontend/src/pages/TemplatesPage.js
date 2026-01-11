import React, { useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import apiClient from '../services/api';
import Navigation from '../components/Navigation';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Alert, AlertDescription } from '../components/ui/alert';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const TemplatesPage = () => {
  const { t, language } = useLanguage();
  const [templateType, setTemplateType] = useState('invoice');
  const [templateData, setTemplateData] = useState({
    seller_name: '',
    buyer_name: '',
    product_description: '',
    quantity: '',
    unit_price: '',
    origin_country: '',
    destination_country: '',
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const templateTypes = [
    { value: 'invoice', label: t('invoice') },
    { value: 'packing_list', label: t('packingList') },
    { value: 'certificate_of_origin', label: t('certificateOfOrigin') },
    { value: 'customs_declaration', label: t('customsDeclaration') },
  ];

  const handleGenerate = async () => {
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await axios.post(`${API}/documents/generate-template`, {
        template_type: templateType,
        data: templateData,
        language: language,
      });
      setResult(response.data.template);
    } catch (err) {
      console.error('Template generation error:', err);
      setError(err.response?.data?.detail || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8" data-testid="templates-page">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">{t('templatesTitle')}</h1>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Input Section */}
          <Card>
            <CardHeader>
              <CardTitle>{t('selectTemplate')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>{t('selectTemplate')}</Label>
                <Select value={templateType} onValueChange={setTemplateType}>
                  <SelectTrigger data-testid="template-type-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {templateTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-4 pt-4">
                <p className="text-sm font-medium text-gray-700">{t('fillDetails')}</p>
                <div className="space-y-2">
                  <Label>{language === 'en' ? 'Seller Name' : 'Nom du Vendeur'}</Label>
                  <Input
                    value={templateData.seller_name}
                    onChange={(e) => setTemplateData({...templateData, seller_name: e.target.value})}
                    data-testid="seller-name-input"
                  />
                </div>
                <div className="space-y-2">
                  <Label>{language === 'en' ? 'Buyer Name' : 'Nom de l\'Acheteur'}</Label>
                  <Input
                    value={templateData.buyer_name}
                    onChange={(e) => setTemplateData({...templateData, buyer_name: e.target.value})}
                    data-testid="buyer-name-input"
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t('productDescription')}</Label>
                  <Textarea
                    rows={3}
                    value={templateData.product_description}
                    onChange={(e) => setTemplateData({...templateData, product_description: e.target.value})}
                    data-testid="product-desc-input"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>{language === 'en' ? 'Quantity' : 'Quantité'}</Label>
                    <Input
                      value={templateData.quantity}
                      onChange={(e) => setTemplateData({...templateData, quantity: e.target.value})}
                      data-testid="quantity-input"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>{language === 'en' ? 'Unit Price' : 'Prix Unitaire'}</Label>
                    <Input
                      type="number"
                      value={templateData.unit_price}
                      onChange={(e) => setTemplateData({...templateData, unit_price: e.target.value})}
                      data-testid="unit-price-input"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>{t('originCountry')}</Label>
                  <Input
                    value={templateData.origin_country}
                    onChange={(e) => setTemplateData({...templateData, origin_country: e.target.value})}
                    data-testid="template-origin-input"
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t('destinationCountry')}</Label>
                  <Input
                    value={templateData.destination_country}
                    onChange={(e) => setTemplateData({...templateData, destination_country: e.target.value})}
                    data-testid="template-destination-input"
                  />
                </div>
              </div>

              <Button onClick={handleGenerate} disabled={loading} className="w-full" data-testid="generate-template-btn">
                {loading ? t('loading') : t('generateTemplate')}
              </Button>
            </CardContent>
          </Card>

          {/* Result Section */}
          <Card>
            <CardHeader>
              <CardTitle>{language === 'en' ? 'Generated Template' : 'Modèle Généré'}</CardTitle>
            </CardHeader>
            <CardContent>
              {error && (
                <Alert variant="destructive" className="mb-4">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              {result ? (
                <div className="space-y-4" data-testid="generated-template">
                  <div className="bg-white border border-gray-200 rounded p-6 max-h-[600px] overflow-y-auto">
                    <pre className="whitespace-pre-wrap text-sm font-mono">{result}</pre>
                  </div>
                  <Button 
                    onClick={() => {
                      const blob = new Blob([result], { type: 'text/plain' });
                      const url = window.URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `${templateType}_${Date.now()}.txt`;
                      a.click();
                    }}
                    variant="outline"
                    className="w-full"
                  >
                    {language === 'en' ? 'Download Template' : 'Télécharger le Modèle'}
                  </Button>
                </div>
              ) : (
                <div className="text-center text-gray-500 py-12">
                  <p>{language === 'en' ? 'Fill in the details to generate a template' : 'Remplissez les détails pour générer un modèle'}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default TemplatesPage;
