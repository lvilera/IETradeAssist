import React, { useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import apiClient from '../services/api';
import Navigation from '../components/Navigation';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Label } from '../components/ui/label';
import { Alert, AlertDescription } from '../components/ui/alert';
import { Upload } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const DocumentsPage = () => {
  const { t, language } = useLanguage();
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setResult(null);
      setError('');
    }
  };

  const handleAnalyze = async () => {
    if (!file) return;

    setLoading(true);
    setError('');
    setResult(null);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('language', language);

    try {
      const response = await axios.post(`${API}/documents/analyze?language=${language}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setResult(response.data);
    } catch (err) {
      console.error('Document analysis error:', err);
      setError(err.response?.data?.detail || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8" data-testid="documents-page">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">{t('documentsTitle')}</h1>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Upload Section */}
          <Card>
            <CardHeader>
              <CardTitle>{t('uploadDocument')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center hover:border-blue-500 transition-colors">
                <input
                  type="file"
                  onChange={handleFileChange}
                  className="hidden"
                  id="file-upload"
                  accept=".txt,.pdf,.doc,.docx,.csv"
                  data-testid="document-file-input"
                />
                <label htmlFor="file-upload" className="cursor-pointer">
                  <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-sm text-gray-600">{t('dragDrop')}</p>
                </label>
              </div>
              {file && (
                <div className="bg-blue-50 p-4 rounded-lg">
                  <p className="text-sm font-medium">{language === 'en' ? 'Selected file:' : 'Fichier sélectionné:'}</p>
                  <p className="text-sm text-gray-700 mt-1">{file.name}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {(file.size / 1024).toFixed(2)} KB
                  </p>
                </div>
              )}
              <Button 
                onClick={handleAnalyze} 
                disabled={!file || loading} 
                className="w-full"
                data-testid="analyze-document-btn"
              >
                {loading ? t('loading') : t('analyzeDocument')}
              </Button>
            </CardContent>
          </Card>

          {/* Result Section */}
          <Card>
            <CardHeader>
              <CardTitle>{t('analysis')}</CardTitle>
            </CardHeader>
            <CardContent>
              {error && (
                <Alert variant="destructive" className="mb-4">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              {result ? (
                <div className="space-y-6" data-testid="document-analysis-result">
                  <div>
                    <Label className="text-sm font-medium text-gray-500">{t('documentType')}</Label>
                    <p className="text-lg font-semibold mt-1">{result.document_type}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">{t('analysis')}</Label>
                    <p className="text-sm text-gray-700 mt-1 whitespace-pre-wrap">{result.analysis}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">{t('keyFindings')}</Label>
                    <ul className="list-disc list-inside space-y-1 mt-2">
                      {result.key_findings.map((finding, idx) => (
                        <li key={idx} className="text-sm text-gray-700">{finding}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">{t('recommendations')}</Label>
                    <ul className="list-disc list-inside space-y-1 mt-2">
                      {result.recommendations.map((rec, idx) => (
                        <li key={idx} className="text-sm text-gray-700">{rec}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="text-center text-gray-500 py-12">
                  <p>{language === 'en' ? 'Upload a document to analyze' : 'Téléchargez un document à analyser'}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default DocumentsPage;
