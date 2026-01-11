from fastapi import FastAPI, APIRouter, HTTPException, Depends, UploadFile, File
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta
import jwt
from passlib.context import CryptContext
from emergentintegrations.llm.chat import LlmChat, UserMessage
import json

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Security setup
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()
JWT_SECRET = os.environ.get('JWT_SECRET_KEY', 'fallback-secret-key')
JWT_ALGORITHM = os.environ.get('JWT_ALGORITHM', 'HS256')
JWT_EXPIRATION = int(os.environ.get('JWT_EXPIRATION_HOURS', '24'))

# LLM setup
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY')

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")

# ============= MODELS =============

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    name: str
    hashed_password: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    language: str = "en"  # en or fr

class UserCreate(BaseModel):
    email: EmailStr
    name: str
    password: str
    language: str = "en"

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: Dict[str, Any]

class ChatMessage(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    session_id: str
    role: str  # user or assistant
    content: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ChatRequest(BaseModel):
    message: str
    session_id: Optional[str] = None
    language: str = "en"

class ChatResponse(BaseModel):
    response: str
    session_id: str

class HSCodeRequest(BaseModel):
    product_description: str
    language: str = "en"

class HSCodeResponse(BaseModel):
    hs_code: str
    description: str
    category: str
    additional_info: str

class IncotermRequest(BaseModel):
    incoterm: str
    origin_country: str
    destination_country: str
    product_value: float
    language: str = "en"

class IncotermResponse(BaseModel):
    incoterm: str
    explanation: str
    seller_obligations: List[str]
    buyer_obligations: List[str]
    cost_breakdown: Dict[str, Any]
    recommendations: str

class FreightRequest(BaseModel):
    origin_port: str
    destination_port: str
    weight_kg: float
    volume_m3: float
    transport_mode: str  # sea, air, road, rail
    incoterm: str
    language: str = "en"

class FreightResponse(BaseModel):
    estimated_cost: float
    currency: str
    transit_time_days: str
    cost_breakdown: Dict[str, Any]
    recommendations: str

class DocumentAnalysisResponse(BaseModel):
    analysis: str
    document_type: str
    key_findings: List[str]
    recommendations: List[str]

class DocumentTemplateRequest(BaseModel):
    template_type: str  # invoice, packing_list, certificate_of_origin, customs_declaration
    data: Dict[str, Any]
    language: str = "en"

class SavedQuery(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    query_type: str  # chat, hs_code, incoterm, freight
    query_data: Dict[str, Any]
    response_data: Dict[str, Any]
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    title: str

# ============= HELPER FUNCTIONS =============

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, JWT_SECRET, algorithm=JWT_ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> dict:
    try:
        token = credentials.credentials
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user_id = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid authentication credentials")
        
        user = await db.users.find_one({"id": user_id}, {"_id": 0})
        if user is None:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.JWTError:
        raise HTTPException(status_code=401, detail="Could not validate credentials")

async def get_llm_response(system_message: str, user_message: str, session_id: str = None) -> str:
    """Get response from LLM using emergentintegrations"""
    if not session_id:
        session_id = str(uuid.uuid4())
    
    try:
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=session_id,
            system_message=system_message
        ).with_model("openai", "gpt-5.2")
        
        message = UserMessage(text=user_message)
        response = await chat.send_message(message)
        return response
    except Exception as e:
        logging.error(f"LLM Error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"AI service error: {str(e)}")

# ============= AUTHENTICATION ROUTES =============

@api_router.post("/auth/register", response_model=TokenResponse)
async def register(user_data: UserCreate):
    # Check if user exists
    existing_user = await db.users.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create user
    hashed_pw = hash_password(user_data.password)
    user = User(
        email=user_data.email,
        name=user_data.name,
        hashed_password=hashed_pw,
        language=user_data.language
    )
    
    user_dict = user.model_dump()
    user_dict['created_at'] = user_dict['created_at'].isoformat()
    await db.users.insert_one(user_dict)
    
    # Create token
    access_token = create_access_token({"sub": user.id})
    
    return TokenResponse(
        access_token=access_token,
        user={"id": user.id, "email": user.email, "name": user.name, "language": user.language}
    )

@api_router.post("/auth/login", response_model=TokenResponse)
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    if not user or not verify_password(credentials.password, user['hashed_password']):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    access_token = create_access_token({"sub": user['id']})
    
    return TokenResponse(
        access_token=access_token,
        user={"id": user['id'], "email": user['email'], "name": user['name'], "language": user.get('language', 'en')}
    )

@api_router.get("/auth/me")
async def get_me(current_user: dict = Depends(get_current_user)):
    return {
        "id": current_user['id'],
        "email": current_user['email'],
        "name": current_user['name'],
        "language": current_user.get('language', 'en')
    }

# ============= AI CHATBOT ROUTES =============

@api_router.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest, current_user: dict = Depends(get_current_user)):
    session_id = request.session_id or str(uuid.uuid4())
    
    # System message for import/export assistant
    lang = request.language
    system_messages = {
        "en": """You are an expert Import/Export assistant with deep knowledge in:
- Harmonized System (HS) codes and tariff classification
- International Commercial Terms (Incoterms) - all versions
- Customs procedures and regulations worldwide
- Customs duties, taxes, and tariff calculations
- Freight management and logistics
- International trade documentation
- Export/import compliance and regulations

Provide accurate, professional advice. Be concise but thorough. Always cite regulations when relevant.""",
        "fr": """Vous êtes un assistant expert en Import/Export avec une connaissance approfondie de:
- Codes du Système Harmonisé (SH) et classification tarifaire
- Termes Commerciaux Internationaux (Incoterms) - toutes versions
- Procédures douanières et réglementations mondiales
- Droits de douane, taxes et calculs tarifaires
- Gestion du fret et logistique
- Documentation du commerce international
- Conformité import/export et réglementations

Fournissez des conseils précis et professionnels. Soyez concis mais complet. Citez toujours les réglementations pertinentes."""
    }
    
    system_message = system_messages.get(lang, system_messages["en"])
    
    # Get AI response
    response_text = await get_llm_response(system_message, request.message, session_id)
    
    # Save messages to database
    user_msg = ChatMessage(
        user_id=current_user['id'],
        session_id=session_id,
        role="user",
        content=request.message
    )
    assistant_msg = ChatMessage(
        user_id=current_user['id'],
        session_id=session_id,
        role="assistant",
        content=response_text
    )
    
    user_msg_dict = user_msg.model_dump()
    user_msg_dict['timestamp'] = user_msg_dict['timestamp'].isoformat()
    assistant_msg_dict = assistant_msg.model_dump()
    assistant_msg_dict['timestamp'] = assistant_msg_dict['timestamp'].isoformat()
    
    await db.chat_messages.insert_many([user_msg_dict, assistant_msg_dict])
    
    return ChatResponse(response=response_text, session_id=session_id)

@api_router.get("/chat/history/{session_id}")
async def get_chat_history(session_id: str, current_user: dict = Depends(get_current_user)):
    messages = await db.chat_messages.find(
        {"user_id": current_user['id'], "session_id": session_id},
        {"_id": 0}
    ).sort("timestamp", 1).to_list(1000)
    
    return {"messages": messages}

@api_router.get("/chat/sessions")
async def get_chat_sessions(current_user: dict = Depends(get_current_user)):
    pipeline = [
        {"$match": {"user_id": current_user['id']}},
        {"$sort": {"timestamp": -1}},
        {"$group": {
            "_id": "$session_id",
            "last_message": {"$first": "$content"},
            "last_timestamp": {"$first": "$timestamp"}
        }},
        {"$sort": {"last_timestamp": -1}},
        {"$limit": 50}
    ]
    
    sessions = await db.chat_messages.aggregate(pipeline).to_list(50)
    return {"sessions": sessions}

# ============= HS CODE LOOKUP ROUTES =============

@api_router.post("/hs-code/lookup", response_model=HSCodeResponse)
async def hs_code_lookup(request: HSCodeRequest, current_user: dict = Depends(get_current_user)):
    lang = request.language
    
    prompts = {
        "en": f"""Based on this product description: "{request.product_description}"

Provide the most likely HS code classification. Format your response as JSON:
{{
    "hs_code": "XXXX.XX.XX",
    "description": "Official HS code description",
    "category": "Product category",
    "additional_info": "Important notes about classification, duty rates, or special requirements"
}}""",
        "fr": f"""Basé sur cette description de produit: "{request.product_description}"

Fournissez la classification de code SH la plus probable. Formatez votre réponse en JSON:
{{
    "hs_code": "XXXX.XX.XX",
    "description": "Description officielle du code SH",
    "category": "Catégorie de produit",
    "additional_info": "Notes importantes sur la classification, les taux de droits ou les exigences spéciales"
}}"""
    }
    
    system_msg = "You are an HS code classification expert. Always respond with valid JSON only."
    response = await get_llm_response(system_msg, prompts.get(lang, prompts["en"]))
    
    try:
        # Extract JSON from response
        response = response.strip()
        if response.startswith("```json"):
            response = response.split("```json")[1].split("```")[0].strip()
        elif response.startswith("```"):
            response = response.split("```")[1].split("```")[0].strip()
        
        data = json.loads(response)
        return HSCodeResponse(**data)
    except Exception as e:
        logging.error(f"HS Code parsing error: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to parse HS code response")

# ============= INCOTERMS ROUTES =============

@api_router.post("/incoterms/explain", response_model=IncotermResponse)
async def explain_incoterm(request: IncotermRequest, current_user: dict = Depends(get_current_user)):
    lang = request.language
    
    prompts = {
        "en": f"""Explain the Incoterm {request.incoterm} for a shipment from {request.origin_country} to {request.destination_country} with product value ${request.product_value}.

Provide detailed information in JSON format:
{{
    "incoterm": "{request.incoterm}",
    "explanation": "Clear explanation of this Incoterm",
    "seller_obligations": ["obligation 1", "obligation 2", "..."],
    "buyer_obligations": ["obligation 1", "obligation 2", "..."],
    "cost_breakdown": {{"seller_pays": "list", "buyer_pays": "list"}},
    "recommendations": "Practical advice for using this Incoterm"
}}""",
        "fr": f"""Expliquez l'Incoterm {request.incoterm} pour une expédition de {request.origin_country} vers {request.destination_country} avec une valeur de produit ${request.product_value}.

Fournissez des informations détaillées au format JSON:
{{
    "incoterm": "{request.incoterm}",
    "explanation": "Explication claire de cet Incoterm",
    "seller_obligations": ["obligation 1", "obligation 2", "..."],
    "buyer_obligations": ["obligation 1", "obligation 2", "..."],
    "cost_breakdown": {{"seller_pays": "liste", "buyer_pays": "liste"}},
    "recommendations": "Conseils pratiques pour utiliser cet Incoterm"
}}"""
    }
    
    system_msg = "You are an Incoterms expert. Always respond with valid JSON only."
    response = await get_llm_response(system_msg, prompts.get(lang, prompts["en"]))
    
    try:
        response = response.strip()
        if response.startswith("```json"):
            response = response.split("```json")[1].split("```")[0].strip()
        elif response.startswith("```"):
            response = response.split("```")[1].split("```")[0].strip()
        
        data = json.loads(response)
        return IncotermResponse(**data)
    except Exception as e:
        logging.error(f"Incoterm parsing error: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to parse Incoterm response")

# ============= FREIGHT CALCULATOR ROUTES =============

@api_router.post("/freight/calculate", response_model=FreightResponse)
async def calculate_freight(request: FreightRequest, current_user: dict = Depends(get_current_user)):
    lang = request.language
    
    prompts = {
        "en": f"""Calculate freight costs for:
- Origin: {request.origin_port}
- Destination: {request.destination_port}
- Weight: {request.weight_kg} kg
- Volume: {request.volume_m3} m³
- Mode: {request.transport_mode}
- Incoterm: {request.incoterm}

Provide realistic estimates in JSON format:
{{
    "estimated_cost": 0000.00,
    "currency": "USD",
    "transit_time_days": "X-Y days",
    "cost_breakdown": {{"base_freight": 0000, "fuel_surcharge": 000, "insurance": 00, "other_fees": 00}},
    "recommendations": "Cost-saving tips and alternative suggestions"
}}""",
        "fr": f"""Calculez les coûts de fret pour:
- Origine: {request.origin_port}
- Destination: {request.destination_port}
- Poids: {request.weight_kg} kg
- Volume: {request.volume_m3} m³
- Mode: {request.transport_mode}
- Incoterm: {request.incoterm}

Fournissez des estimations réalistes au format JSON:
{{
    "estimated_cost": 0000.00,
    "currency": "USD",
    "transit_time_days": "X-Y jours",
    "cost_breakdown": {{"base_freight": 0000, "fuel_surcharge": 000, "insurance": 00, "other_fees": 00}},
    "recommendations": "Conseils d'économie et suggestions alternatives"
}}"""
    }
    
    system_msg = "You are a freight cost estimation expert. Always respond with valid JSON only."
    response = await get_llm_response(system_msg, prompts.get(lang, prompts["en"]))
    
    try:
        response = response.strip()
        if response.startswith("```json"):
            response = response.split("```json")[1].split("```")[0].strip()
        elif response.startswith("```"):
            response = response.split("```")[1].split("```")[0].strip()
        
        data = json.loads(response)
        return FreightResponse(**data)
    except Exception as e:
        logging.error(f"Freight parsing error: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to parse freight response")

# ============= DOCUMENT ANALYSIS ROUTES =============

@api_router.post("/documents/analyze", response_model=DocumentAnalysisResponse)
async def analyze_document(
    file: UploadFile = File(...),
    language: str = "en",
    current_user: dict = Depends(get_current_user)
):
    # Read file content
    content = await file.read()
    
    try:
        text_content = content.decode('utf-8')
    except:
        text_content = f"[Binary file: {file.filename}, size: {len(content)} bytes]"
    
    prompts = {
        "en": f"""Analyze this import/export document:

Filename: {file.filename}
Content: {text_content[:3000]}

Provide analysis in JSON format:
{{
    "analysis": "Overall document analysis",
    "document_type": "Type of document (invoice, packing list, etc.)",
    "key_findings": ["finding 1", "finding 2", "..."],
    "recommendations": ["recommendation 1", "recommendation 2", "..."]
}}""",
        "fr": f"""Analysez ce document d'import/export:

Nom du fichier: {file.filename}
Contenu: {text_content[:3000]}

Fournissez l'analyse au format JSON:
{{
    "analysis": "Analyse globale du document",
    "document_type": "Type de document (facture, liste de colisage, etc.)",
    "key_findings": ["constatation 1", "constatation 2", "..."],
    "recommendations": ["recommandation 1", "recommandation 2", "..."]
}}"""
    }
    
    system_msg = "You are a trade documentation expert. Always respond with valid JSON only."
    response = await get_llm_response(system_msg, prompts.get(language, prompts["en"]))
    
    try:
        response = response.strip()
        if response.startswith("```json"):
            response = response.split("```json")[1].split("```")[0].strip()
        elif response.startswith("```"):
            response = response.split("```")[1].split("```")[0].strip()
        
        data = json.loads(response)
        return DocumentAnalysisResponse(**data)
    except Exception as e:
        logging.error(f"Document analysis parsing error: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to parse document analysis")

# ============= DOCUMENT TEMPLATES ROUTES =============

@api_router.post("/documents/generate-template")
async def generate_template(request: DocumentTemplateRequest, current_user: dict = Depends(get_current_user)):
    lang = request.language
    
    prompts = {
        "en": f"""Generate a professional {request.template_type} document template with this data:
{json.dumps(request.data, indent=2)}

Create a complete, ready-to-use document with proper formatting and all required fields.""",
        "fr": f"""Générez un modèle de document professionnel {request.template_type} avec ces données:
{json.dumps(request.data, indent=2)}

Créez un document complet et prêt à l'emploi avec une mise en forme appropriée et tous les champs requis."""
    }
    
    system_msg = "You are a trade documentation expert. Create professional, accurate document templates."
    response = await get_llm_response(system_msg, prompts.get(lang, prompts["en"]))
    
    return {"template": response, "template_type": request.template_type}

# ============= SAVED QUERIES ROUTES =============

@api_router.post("/saved-queries")
async def save_query(query: SavedQuery, current_user: dict = Depends(get_current_user)):
    query.user_id = current_user['id']
    query_dict = query.model_dump()
    query_dict['created_at'] = query_dict['created_at'].isoformat()
    
    await db.saved_queries.insert_one(query_dict)
    return {"message": "Query saved successfully", "id": query.id}

@api_router.get("/saved-queries")
async def get_saved_queries(current_user: dict = Depends(get_current_user)):
    queries = await db.saved_queries.find(
        {"user_id": current_user['id']},
        {"_id": 0}
    ).sort("created_at", -1).to_list(100)
    
    return {"queries": queries}

@api_router.delete("/saved-queries/{query_id}")
async def delete_saved_query(query_id: str, current_user: dict = Depends(get_current_user)):
    result = await db.saved_queries.delete_one({"id": query_id, "user_id": current_user['id']})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Query not found")
    return {"message": "Query deleted successfully"}

# ============= HEALTH CHECK =============

@api_router.get("/")
async def root():
    return {"message": "Import/Export Assistance API", "status": "operational"}

@api_router.get("/health")
async def health_check():
    return {"status": "healthy", "service": "import-export-api"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
