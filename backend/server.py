from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timezone


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")


# ============ MODELS ============
class Child(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    birth_date: str  # YYYY-MM-DD
    gender: str  # 'perempuan' | 'laki-laki'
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
    date: str  # YYYY-MM-DD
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


# ============ EDUCATION STATIC CONTENT ============
EDUCATION_MATERIALS = [
    {
        "id": "gizi-seimbang",
        "title": "Gizi Seimbang",
        "subtitle": "Kenali 4 pilar gizi seimbang untuk anak.",
        "icon": "nutrition",
        "color": "#FFE4EC",
        "heading": "Apa itu Gizi Seimbang?",
        "body": "Gizi seimbang adalah susunan makanan sehari-hari yang mengandung zat gizi dalam jenis dan jumlah yang sesuai dengan kebutuhan tubuh, dengan memperhatikan prinsip keanekaragaman pangan, aktivitas fisik, perilaku hidup bersih, dan memantau berat badan secara teratur.",
        "reminder": "Biasakan anak makan makanan sehat, beragam, dan cukup setiap hari.",
        "tips": [
            "Konsumsi makanan beraneka ragam setiap hari",
            "Batasi konsumsi gula, garam, dan lemak",
            "Biasakan sarapan sebelum beraktivitas",
            "Minum air putih yang cukup (6-8 gelas sehari)",
        ],
    },
    {
        "id": "makanan-bergizi",
        "title": "Makanan Bergizi",
        "subtitle": "Pilihan makanan sehat untuk si kecil.",
        "icon": "food-apple",
        "color": "#FFF4E0",
        "heading": "Pilihan Makanan Bergizi",
        "body": "Berikan anak makanan yang mengandung karbohidrat (nasi, kentang), protein hewani (telur, ikan, ayam), protein nabati (tahu, tempe, kacang-kacangan), sayur dan buah berwarna-warni, serta susu untuk mendukung tumbuh kembang optimal.",
        "reminder": "Sajikan makanan bervariasi agar anak tidak bosan dan gizinya tercukupi.",
        "tips": [
            "Sertakan protein hewani setiap hari",
            "Beri 2-3 porsi sayur dan buah per hari",
            "Gunakan minyak sehat saat memasak",
            "Hindari makanan olahan & minuman manis",
        ],
    },
    {
        "id": "stimulasi-tumbuh",
        "title": "Stimulasi Tumbuh",
        "subtitle": "Dukung tumbuh kembang anak setiap hari.",
        "icon": "puzzle",
        "color": "#E3F2FD",
        "heading": "Stimulasi Tumbuh Kembang",
        "body": "Stimulasi adalah kegiatan merangsang kemampuan dasar anak agar tumbuh dan berkembang secara optimal. Lakukan stimulasi melalui bermain, bercerita, bernyanyi, dan aktivitas motorik yang sesuai dengan usia anak.",
        "reminder": "Luangkan waktu bermain & berinteraksi dengan anak setiap hari.",
        "tips": [
            "Ajak bicara dan bercerita setiap hari",
            "Beri mainan sesuai usia (balok, puzzle, buku)",
            "Ajak bermain di luar rumah",
            "Batasi waktu layar (screen time)",
        ],
    },
    {
        "id": "pencegahan-stunting",
        "title": "Pencegahan Stunting",
        "subtitle": "Cegah stunting sejak dini dengan pola asuh tepat.",
        "icon": "human-child",
        "color": "#E8F5E9",
        "heading": "Cegah Stunting Sejak Dini",
        "body": "Stunting adalah gangguan pertumbuhan pada anak akibat kekurangan gizi kronis. Pencegahan dimulai sejak 1000 hari pertama kehidupan (dari kehamilan hingga anak usia 2 tahun) melalui gizi seimbang, ASI eksklusif, MPASI bergizi, dan imunisasi lengkap.",
        "reminder": "Pantau tumbuh kembang anak secara rutin di Posyandu.",
        "tips": [
            "Berikan ASI eksklusif 0-6 bulan",
            "MPASI bergizi mulai usia 6 bulan",
            "Imunisasi lengkap sesuai jadwal",
            "Rutin timbang & ukur anak setiap bulan",
        ],
    },
]


# ============ ROUTES ============
@api_router.get("/")
async def root():
    return {"message": "Edukasi Gizi API", "version": "1.0.0"}


# ---- Children ----
@api_router.post("/children", response_model=Child)
async def create_child(payload: ChildCreate):
    child = Child(**payload.dict())
    await db.children.insert_one(child.dict())
    return child


@api_router.get("/children", response_model=List[Child])
async def list_children():
    docs = await db.children.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return [Child(**d) for d in docs]


@api_router.get("/children/{child_id}", response_model=Child)
async def get_child(child_id: str):
    doc = await db.children.find_one({"id": child_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Child not found")
    return Child(**doc)


@api_router.put("/children/{child_id}", response_model=Child)
async def update_child(child_id: str, payload: ChildUpdate):
    update_data = {k: v for k, v in payload.dict().items() if v is not None}
    if update_data:
        await db.children.update_one({"id": child_id}, {"$set": update_data})
    doc = await db.children.find_one({"id": child_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Child not found")
    return Child(**doc)


@api_router.delete("/children/{child_id}")
async def delete_child(child_id: str):
    await db.children.delete_one({"id": child_id})
    await db.weights.delete_many({"child_id": child_id})
    return {"ok": True}


# ---- Weights ----
@api_router.post("/weights", response_model=WeightEntry)
async def create_weight(payload: WeightEntryCreate):
    entry = WeightEntry(**payload.dict())
    await db.weights.insert_one(entry.dict())
    return entry


@api_router.get("/children/{child_id}/weights", response_model=List[WeightEntry])
async def list_weights(child_id: str):
    docs = await db.weights.find({"child_id": child_id}, {"_id": 0}).sort("date", 1).to_list(1000)
    return [WeightEntry(**d) for d in docs]


@api_router.delete("/weights/{weight_id}")
async def delete_weight(weight_id: str):
    await db.weights.delete_one({"id": weight_id})
    return {"ok": True}


# ---- Education ----
@api_router.get("/education")
async def list_education():
    return [{"id": m["id"], "title": m["title"], "subtitle": m["subtitle"],
             "icon": m["icon"], "color": m["color"]} for m in EDUCATION_MATERIALS]


@api_router.get("/education/{material_id}")
async def get_education(material_id: str):
    for m in EDUCATION_MATERIALS:
        if m["id"] == material_id:
            return m
    raise HTTPException(status_code=404, detail="Material not found")


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
