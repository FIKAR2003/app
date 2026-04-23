"""Generate illustrations for Edukasi Gizi app via Gemini Nano Banana."""
import asyncio, os, base64, sys
from pathlib import Path
from dotenv import load_dotenv
load_dotenv(Path(__file__).parent / '.env')

from emergentintegrations.llm.chat import LlmChat, UserMessage

OUT = Path(__file__).parent / 'static' / 'illustrations'
OUT.mkdir(parents=True, exist_ok=True)

STYLE = ("Flat cartoon illustration, bright pastel pink color palette (#E91E63, #FFE4EC), white background, "
         "soft rounded shapes, kawaii Indonesian style, clean vector look, no text, no watermark, centered composition.")

PROMPTS = {
    'splash': f"Cute happy baby girl in pink dress waving, next to a pink weighing scale and a basket of colorful fruits and vegetables. {STYLE}",
    'home-hero': f"Cute smiling Indonesian mother holding a happy baby, with KMS growth chart book, hearts floating around. {STYLE}",
    'gizi-seimbang': f"A balanced meal plate with rice, vegetables, fish, fruits and milk, arranged beautifully. {STYLE}",
    'makanan-bergizi': f"Basket overflowing with fresh fruits and vegetables: apples, carrots, broccoli, tomatoes. {STYLE}",
    'stimulasi-tumbuh': f"Happy toddler boy playing with colorful wooden blocks and puzzle on floor. {STYLE}",
    'pencegahan-stunting': f"Mother measuring toddler's height with pink measuring ruler, both smiling. {STYLE}",
}

async def gen(name, prompt):
    target = OUT / f"{name}.png"
    if target.exists():
        print(f"SKIP {name} (exists)")
        return
    chat = LlmChat(api_key=os.getenv("EMERGENT_LLM_KEY"), session_id=f"illust-{name}", system_message="You generate cute cartoon illustrations.")
    chat.with_model("gemini", "gemini-3.1-flash-image-preview").with_params(modalities=["image", "text"])
    _text, images = await chat.send_message_multimodal_response(UserMessage(text=prompt))
    if images:
        data = base64.b64decode(images[0]['data'])
        target.write_bytes(data)
        print(f"OK {name} -> {target} ({len(data)} bytes)")
    else:
        print(f"FAIL {name}: no images returned")

async def main():
    names = sys.argv[1:] if len(sys.argv) > 1 else list(PROMPTS.keys())
    for n in names:
        if n in PROMPTS:
            try:
                await gen(n, PROMPTS[n])
            except Exception as e:
                print(f"ERR {n}: {e}")

if __name__ == "__main__":
    asyncio.run(main())
