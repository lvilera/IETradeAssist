import React, { createContext, useContext, useState, useEffect } from 'react';

const LanguageContext = createContext();

export const translations = {
  en: {
    // Navigation
    dashboard: 'Dashboard',
    aiChat: 'AI Assistant',
    hsCode: 'HS Code Lookup',
    incoterms: 'Incoterms Calculator',
    freight: 'Freight Estimator',
    documents: 'Document Analyzer',
    templates: 'Document Templates',
    savedQueries: 'Saved Queries',
    profile: 'Profile',
    logout: 'Logout',
    login: 'Login',
    register: 'Register',
    
    // Landing Page
    heroTitle: 'Import/Export Assistance Platform',
    heroSubtitle: 'Expert guidance for international trade, customs, and logistics',
    getStarted: 'Get Started',
    learnMore: 'Learn More',
    features: 'Features',
    feature1Title: 'AI-Powered Assistant',
    feature1Desc: 'Get instant answers about harmonized codes, incoterms, and customs procedures',
    feature2Title: 'HS Code Classification',
    feature2Desc: 'Quickly identify the correct harmonized system codes for your products',
    feature3Title: 'Incoterms Expertise',
    feature3Desc: 'Understand obligations and costs with our Incoterms calculator',
    feature4Title: 'Freight Management',
    feature4Desc: 'Estimate shipping costs and transit times for your cargo',
    feature5Title: 'Document Analysis',
    feature5Desc: 'Upload and analyze trade documents with AI-powered insights',
    feature6Title: 'Bilingual Support',
    feature6Desc: 'Full support in English and French for international trade',
    
    // Auth
    email: 'Email',
    password: 'Password',
    name: 'Name',
    confirmPassword: 'Confirm Password',
    createAccount: 'Create Account',
    haveAccount: 'Already have an account?',
    noAccount: "Don't have an account?",
    signIn: 'Sign In',
    signUp: 'Sign Up',
    
    // Dashboard
    welcomeBack: 'Welcome back',
    quickActions: 'Quick Actions',
    recentActivity: 'Recent Activity',
    
    // AI Chat
    chatTitle: 'AI Import/Export Assistant',
    chatPlaceholder: 'Ask me anything about import/export, customs, incoterms...',
    send: 'Send',
    newChat: 'New Chat',
    chatHistory: 'Chat History',
    
    // HS Code
    hsCodeTitle: 'HS Code Lookup',
    productDescription: 'Product Description',
    productDescPlaceholder: 'Describe your product in detail...',
    lookupCode: 'Lookup HS Code',
    hsCodeResult: 'HS Code Result',
    category: 'Category',
    additionalInfo: 'Additional Information',
    
    // Incoterms
    incotermsTitle: 'Incoterms Calculator',
    selectIncoterm: 'Select Incoterm',
    originCountry: 'Origin Country',
    destinationCountry: 'Destination Country',
    productValue: 'Product Value (USD)',
    calculate: 'Calculate',
    explanation: 'Explanation',
    sellerObligations: 'Seller Obligations',
    buyerObligations: 'Buyer Obligations',
    costBreakdown: 'Cost Breakdown',
    recommendations: 'Recommendations',
    
    // Freight
    freightTitle: 'Freight Cost Estimator',
    originPort: 'Origin Port',
    destinationPort: 'Destination Port',
    weight: 'Weight (kg)',
    volume: 'Volume (m³)',
    transportMode: 'Transport Mode',
    sea: 'Sea',
    air: 'Air',
    road: 'Road',
    rail: 'Rail',
    estimatedCost: 'Estimated Cost',
    transitTime: 'Transit Time',
    
    // Documents
    documentsTitle: 'Document Analyzer',
    uploadDocument: 'Upload Document',
    analyzeDocument: 'Analyze Document',
    dragDrop: 'Drag and drop a file here, or click to select',
    documentType: 'Document Type',
    keyFindings: 'Key Findings',
    analysis: 'Analysis',
    
    // Templates
    templatesTitle: 'Document Template Generator',
    selectTemplate: 'Select Template Type',
    invoice: 'Commercial Invoice',
    packingList: 'Packing List',
    certificateOfOrigin: 'Certificate of Origin',
    customsDeclaration: 'Customs Declaration',
    generateTemplate: 'Generate Template',
    fillDetails: 'Fill in the details below',
    
    // Common
    loading: 'Loading...',
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    edit: 'Edit',
    search: 'Search',
    filter: 'Filter',
    export: 'Export',
    import: 'Import',
    close: 'Close',
    error: 'Error',
    success: 'Success',
  },
  fr: {
    // Navigation
    dashboard: 'Tableau de bord',
    aiChat: 'Assistant IA',
    hsCode: 'Recherche Code SH',
    incoterms: 'Calculateur Incoterms',
    freight: 'Estimateur de Fret',
    documents: 'Analyseur de Documents',
    templates: 'Modèles de Documents',
    savedQueries: 'Requêtes Sauvegardées',
    profile: 'Profil',
    logout: 'Déconnexion',
    login: 'Connexion',
    register: 'Inscription',
    
    // Landing Page
    heroTitle: "Plateforme d'Assistance Import/Export",
    heroSubtitle: 'Conseils experts pour le commerce international, les douanes et la logistique',
    getStarted: 'Commencer',
    learnMore: 'En savoir plus',
    features: 'Fonctionnalités',
    feature1Title: 'Assistant Alimenté par IA',
    feature1Desc: 'Obtenez des réponses instantanées sur les codes harmonisés, les incoterms et les procédures douanières',
    feature2Title: 'Classification Code SH',
    feature2Desc: 'Identifiez rapidement les codes du système harmonisé corrects pour vos produits',
    feature3Title: 'Expertise Incoterms',
    feature3Desc: 'Comprenez les obligations et les coûts avec notre calculateur Incoterms',
    feature4Title: 'Gestion du Fret',
    feature4Desc: 'Estimez les coûts d\'expédition et les délais de transit pour votre cargaison',
    feature5Title: 'Analyse de Documents',
    feature5Desc: 'Téléchargez et analysez des documents commerciaux avec des insights alimentés par IA',
    feature6Title: 'Support Bilingue',
    feature6Desc: 'Support complet en anglais et français pour le commerce international',
    
    // Auth
    email: 'Email',
    password: 'Mot de passe',
    name: 'Nom',
    confirmPassword: 'Confirmer le mot de passe',
    createAccount: 'Créer un compte',
    haveAccount: 'Vous avez déjà un compte?',
    noAccount: "Vous n'avez pas de compte?",
    signIn: 'Se connecter',
    signUp: "S'inscrire",
    
    // Dashboard
    welcomeBack: 'Bon retour',
    quickActions: 'Actions Rapides',
    recentActivity: 'Activité Récente',
    
    // AI Chat
    chatTitle: "Assistant IA Import/Export",
    chatPlaceholder: "Posez-moi n'importe quelle question sur l'import/export, les douanes, les incoterms...",
    send: 'Envoyer',
    newChat: 'Nouveau Chat',
    chatHistory: 'Historique des Chats',
    
    // HS Code
    hsCodeTitle: 'Recherche Code SH',
    productDescription: 'Description du Produit',
    productDescPlaceholder: 'Décrivez votre produit en détail...',
    lookupCode: 'Rechercher Code SH',
    hsCodeResult: 'Résultat Code SH',
    category: 'Catégorie',
    additionalInfo: 'Informations Supplémentaires',
    
    // Incoterms
    incotermsTitle: 'Calculateur Incoterms',
    selectIncoterm: 'Sélectionner Incoterm',
    originCountry: "Pays d'Origine",
    destinationCountry: 'Pays de Destination',
    productValue: 'Valeur du Produit (USD)',
    calculate: 'Calculer',
    explanation: 'Explication',
    sellerObligations: 'Obligations du Vendeur',
    buyerObligations: "Obligations de l'Acheteur",
    costBreakdown: 'Répartition des Coûts',
    recommendations: 'Recommandations',
    
    // Freight
    freightTitle: 'Estimateur de Coût de Fret',
    originPort: "Port d'Origine",
    destinationPort: 'Port de Destination',
    weight: 'Poids (kg)',
    volume: 'Volume (m³)',
    transportMode: 'Mode de Transport',
    sea: 'Maritime',
    air: 'Aérien',
    road: 'Routier',
    rail: 'Ferroviaire',
    estimatedCost: 'Coût Estimé',
    transitTime: 'Temps de Transit',
    
    // Documents
    documentsTitle: 'Analyseur de Documents',
    uploadDocument: 'Télécharger un Document',
    analyzeDocument: 'Analyser le Document',
    dragDrop: 'Glissez-déposez un fichier ici, ou cliquez pour sélectionner',
    documentType: 'Type de Document',
    keyFindings: 'Constatations Clés',
    analysis: 'Analyse',
    
    // Templates
    templatesTitle: 'Générateur de Modèles de Documents',
    selectTemplate: 'Sélectionner le Type de Modèle',
    invoice: 'Facture Commerciale',
    packingList: 'Liste de Colisage',
    certificateOfOrigin: "Certificat d'Origine",
    customsDeclaration: 'Déclaration en Douane',
    generateTemplate: 'Générer le Modèle',
    fillDetails: 'Remplissez les détails ci-dessous',
    
    // Common
    loading: 'Chargement...',
    save: 'Sauvegarder',
    cancel: 'Annuler',
    delete: 'Supprimer',
    edit: 'Modifier',
    search: 'Rechercher',
    filter: 'Filtrer',
    export: 'Exporter',
    import: 'Importer',
    close: 'Fermer',
    error: 'Erreur',
    success: 'Succès',
  },
};

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState('en');

  useEffect(() => {
    const savedLang = localStorage.getItem('language');
    if (savedLang && (savedLang === 'en' || savedLang === 'fr')) {
      setLanguage(savedLang);
    }
  }, []);

  const toggleLanguage = () => {
    const newLang = language === 'en' ? 'fr' : 'en';
    setLanguage(newLang);
    localStorage.setItem('language', newLang);
  };

  const t = (key) => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
