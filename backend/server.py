from dotenv import load_dotenv
from pathlib import Path
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

from fastapi import FastAPI, APIRouter, HTTPException, Request, Depends
from fastapi.staticfiles import StaticFiles
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os, logging, uuid, bcrypt, jwt
from pydantic import BaseModel, EmailStr, Field
from typing import List, Optional
from datetime import datetime, timezone, timedelta

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

JWT_ALGO = "HS256"
JWT_SECRET = os.environ["JWT_SECRET"]

app = FastAPI()
api_router = APIRouter(prefix="/api")


# ============ AUTH HELPERS ============
def hash_pw(p: str) -> str:
    return bcrypt.hashpw(p.encode(), bcrypt.gensalt()).decode()

def verify_pw(p: str, h: str) -> bool:
    try:
        return bcrypt.checkpw(p.encode(), h.encode())
    except Exception:
        return False

def create_token(user_id: str, email: str) -> str:
    payload = {"sub": user_id, "email": email, "exp": datetime.now(timezone.utc) + timedelta(days=30)}
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGO)

async def current_user(request: Request) -> dict:
    auth = request.headers.get("Authorization", "")
    if not auth.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Not authenticated")
    token = auth[7:]
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGO])
        user = await db.users.find_one({"id": payload["sub"]}, {"_id": 0, "password_hash": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")


# ============ MODELS ============
class User(BaseModel):
    id: str
    email: str
    name: str

class RegisterIn(BaseModel):
    email: EmailStr
    password: str
    name: str

class LoginIn(BaseModel):
    email: EmailStr
    password: str

class Child(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    name: str
    birth_date: str
    gender: str
    avatar_color: str = "pink"
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class ChildCreate(BaseModel):
    name: str
    birth_date: str
    gender: str
    avatar_color: Optional[str] = "pink"

class ChildUpdate(BaseModel):
    name: Optional[str] = None
    birth_date: Optional[str] = None
    gender: Optional[str] = None
    avatar_color: Optional[str] = None

class WeightEntry(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    child_id: str
    date: str
    weight_kg: float
    height_cm: Optional[float] = None
    note: Optional[str] = ""
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class WeightEntryCreate(BaseModel):
    child_id: str
    date: str
    weight_kg: float
    height_cm: Optional[float] = None
    note: Optional[str] = ""


EDUCATION_MATERIALS = [
    {"id": "gizi-seimbang", "title": "Gizi Seimbang", "subtitle": "Kenali 4 pilar gizi seimbang untuk anak.", "icon": "nutrition", "color": "#FFE4EC", "image": "/api/static/illustrations/gizi-seimbang.png",
     "heading": "Apa itu Gizi Seimbang?", "body": "Gizi seimbang adalah susunan makanan sehari-hari yang mengandung zat gizi dalam jenis dan jumlah yang sesuai dengan kebutuhan tubuh, dengan memperhatikan prinsip keanekaragaman pangan, aktivitas fisik, perilaku hidup bersih, dan memantau berat badan secara teratur.",
     "reminder": "Biasakan anak makan makanan sehat, beragam, dan cukup setiap hari.",
     "tips": ["Konsumsi makanan beraneka ragam setiap hari", "Batasi konsumsi gula, garam, dan lemak", "Biasakan sarapan sebelum beraktivitas", "Minum air putih yang cukup (6-8 gelas sehari)"]},
    {"id": "makanan-bergizi", "title": "Makanan Bergizi", "subtitle": "Pilihan makanan sehat untuk si kecil.", "icon": "food-apple", "color": "#FFF4E0", "image": "/api/static/illustrations/makanan-bergizi.png",
     "heading": "Pilihan Makanan Bergizi", "body": "Berikan anak makanan yang mengandung karbohidrat (nasi, kentang), protein hewani (telur, ikan, ayam), protein nabati (tahu, tempe, kacang-kacangan), sayur dan buah berwarna-warni, serta susu untuk mendukung tumbuh kembang optimal.",
     "reminder": "Sajikan makanan bervariasi agar anak tidak bosan dan gizinya tercukupi.",
     "tips": ["Sertakan protein hewani setiap hari", "Beri 2-3 porsi sayur dan buah per hari", "Gunakan minyak sehat saat memasak", "Hindari makanan olahan & minuman manis"]},
    {"id": "stimulasi-tumbuh", "title": "Stimulasi Tumbuh", "subtitle": "Dukung tumbuh kembang anak setiap hari.", "icon": "puzzle", "color": "#E3F2FD", "image": "/api/static/illustrations/stimulasi-tumbuh.png",
     "heading": "Stimulasi Tumbuh Kembang", "body": "Stimulasi adalah kegiatan merangsang kemampuan dasar anak agar tumbuh dan berkembang secara optimal. Lakukan stimulasi melalui bermain, bercerita, bernyanyi, dan aktivitas motorik yang sesuai dengan usia anak.",
     "reminder": "Luangkan waktu bermain & berinteraksi dengan anak setiap hari.",
     "tips": ["Ajak bicara dan bercerita setiap hari", "Beri mainan sesuai usia (balok, puzzle, buku)", "Ajak bermain di luar rumah", "Batasi waktu layar (screen time)"]},
    {"id": "pencegahan-stunting", "title": "Pencegahan Stunting", "subtitle": "Cegah stunting sejak dini dengan pola asuh tepat.", "icon": "human-child", "color": "#E8F5E9", "image": "/api/static/illustrations/pencegahan-stunting.png",
     "heading": "Cegah Stunting Sejak Dini", "body": "Stunting adalah gangguan pertumbuhan pada anak akibat kekurangan gizi kronis. Pencegahan dimulai sejak 1000 hari pertama kehidupan (dari kehamilan hingga anak usia 2 tahun) melalui gizi seimbang, ASI eksklusif, MPASI bergizi, dan imunisasi lengkap.",
     "reminder": "Pantau tumbuh kembang anak secara rutin di Posyandu.",
     "tips": ["Berikan ASI eksklusif 0-6 bulan", "MPASI bergizi mulai usia 6 bulan", "Imunisasi lengkap sesuai jadwal", "Rutin timbang & ukur anak setiap bulan"]},
]


# ============ AUTH ROUTES ============
@api_router.post("/auth/register")
async def register(payload: RegisterIn):
    email = payload.email.lower()
    if await db.users.find_one({"email": email}):
        raise HTTPException(status_code=400, detail="Email sudah terdaftar")
    user_id = str(uuid.uuid4())
    await db.users.insert_one({"id": user_id, "email": email, "name": payload.name, "password_hash": hash_pw(payload.password), "created_at": datetime.now(timezone.utc).isoformat()})
    token = create_token(user_id, email)
    return {"access_token": token, "user": {"id": user_id, "email": email, "name": payload.name}}

@api_router.post("/auth/login")
async def login(payload: LoginIn):
    email = payload.email.lower()
    user = await db.users.find_one({"email": email})
    if not user or not verify_pw(payload.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Email atau password salah")
    token = create_token(user["id"], email)
    return {"access_token": token, "user": {"id": user["id"], "email": email, "name": user["name"]}}

@api_router.get("/auth/me")
async def me(user=Depends(current_user)):
    return user


# ============ ROOT ============
@api_router.get("/")
async def root():
    return {"message": "Edukasi Gizi API", "version": "2.0.0"}


# ============ CHILDREN (auth required) ============
@api_router.post("/children", response_model=Child)
async def create_child(payload: ChildCreate, user=Depends(current_user)):
    child = Child(user_id=user["id"], **payload.dict())
    await db.children.insert_one(child.dict())
    return child

@api_router.get("/children", response_model=List[Child])
async def list_children(user=Depends(current_user)):
    docs = await db.children.find({"user_id": user["id"]}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return [Child(**d) for d in docs]

@api_router.get("/children/{child_id}", response_model=Child)
async def get_child(child_id: str, user=Depends(current_user)):
    doc = await db.children.find_one({"id": child_id, "user_id": user["id"]}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Child not found")
    return Child(**doc)

@api_router.put("/children/{child_id}", response_model=Child)
async def update_child(child_id: str, payload: ChildUpdate, user=Depends(current_user)):
    update_data = {k: v for k, v in payload.dict().items() if v is not None}
    if update_data:
        await db.children.update_one({"id": child_id, "user_id": user["id"]}, {"$set": update_data})
    doc = await db.children.find_one({"id": child_id, "user_id": user["id"]}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Child not found")
    return Child(**doc)

@api_router.delete("/children/{child_id}")
async def delete_child(child_id: str, user=Depends(current_user)):
    await db.children.delete_one({"id": child_id, "user_id": user["id"]})
    await db.weights.delete_many({"child_id": child_id})
    return {"ok": True}


# ============ WEIGHTS ============
async def _verify_child_ownership(child_id: str, user_id: str):
    exists = await db.children.find_one({"id": child_id, "user_id": user_id}, {"_id": 0, "id": 1})
    if not exists:
        raise HTTPException(status_code=404, detail="Child not found")

@api_router.post("/weights", response_model=WeightEntry)
async def create_weight(payload: WeightEntryCreate, user=Depends(current_user)):
    await _verify_child_ownership(payload.child_id, user["id"])
    entry = WeightEntry(**payload.dict())
    await db.weights.insert_one(entry.dict())
    return entry

@api_router.get("/children/{child_id}/weights", response_model=List[WeightEntry])
async def list_weights(child_id: str, user=Depends(current_user)):
    await _verify_child_ownership(child_id, user["id"])
    docs = await db.weights.find({"child_id": child_id}, {"_id": 0}).sort("date", 1).to_list(1000)
    return [WeightEntry(**d) for d in docs]

@api_router.delete("/weights/{weight_id}")
async def delete_weight(weight_id: str, user=Depends(current_user)):
    await db.weights.delete_one({"id": weight_id})
    return {"ok": True}


# ============ EDUCATION (public) ============
@api_router.get("/education")
async def list_education():
    return [{"id": m["id"], "title": m["title"], "subtitle": m["subtitle"], "icon": m["icon"], "color": m["color"]} for m in EDUCATION_MATERIALS]

@api_router.get("/education/{material_id}")
async def get_education(material_id: str):
    for m in EDUCATION_MATERIALS:
        if m["id"] == material_id:
            return m
    raise HTTPException(status_code=404, detail="Material not found")


app.include_router(api_router)

# Static illustrations
STATIC_DIR = ROOT_DIR / "static"
STATIC_DIR.mkdir(exist_ok=True)
app.mount("/api/static", StaticFiles(directory=str(STATIC_DIR)), name="static")

app.add_middleware(CORSMiddleware, allow_credentials=True, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


@app.on_event("startup")
async def startup():
    # Seed admin
    admin_email = os.environ.get("ADMIN_EMAIL", "admin@edukasigizi.id").lower()
    admin_password = os.environ.get("ADMIN_PASSWORD", "admin123")
    existing = await db.users.find_one({"email": admin_email})
    if not existing:
        await db.users.insert_one({"id": str(uuid.uuid4()), "email": admin_email, "name": "Admin", "password_hash": hash_pw(admin_password), "created_at": datetime.now(timezone.utc).isoformat()})
        logger.info(f"Admin seeded: {admin_email}")
    elif not verify_pw(admin_password, existing["password_hash"]):
        await db.users.update_one({"email": admin_email}, {"$set": {"password_hash": hash_pw(admin_password)}})
    try:
        await db.users.create_index("email", unique=True)
    except Exception:
        pass


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
