from fastapi import FastAPI, Depends, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from database import engine, Base, get_db
import models
import os
import aiofiles
import datetime
import uuid
import random
from pydantic import BaseModel

class SubscriberCreate(BaseModel):
    name: str
    email: str

# Create tables if they don't exist
Base.metadata.create_all(bind=engine)

app = FastAPI(title="ARIKOMBAN API")

from fastapi.staticfiles import StaticFiles

# Add CORS middleware to allow React frontend to connect
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

os.makedirs("uploads", exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

@app.get("/")
def read_root():
    return {"status": "ARIKOMBAN Backend is Running"}

@app.get("/api/detections")
def get_detections(limit: int = 50, db: Session = Depends(get_db)):
    detections = db.query(models.Detection).order_by(models.Detection.timestamp.desc()).limit(limit).all()
    return detections

@app.delete("/api/detections")
def clear_detections(db: Session = Depends(get_db)):
    db.query(models.Detection).delete()
    db.commit()
    return {"message": "All detections wiped from database"}

@app.get("/api/subscribers")
def get_subscribers(db: Session = Depends(get_db)):
    return db.query(models.Subscriber).all()

@app.post("/api/subscribers")
def add_subscriber(sub: SubscriberCreate, db: Session = Depends(get_db)):
    db_sub = db.query(models.Subscriber).filter(models.Subscriber.email == sub.email).first()
    if db_sub:
        raise HTTPException(status_code=400, detail="Email already registered")
    new_sub = models.Subscriber(name=sub.name, email=sub.email)
    db.add(new_sub)
    db.commit()
    return {"message": "Subscriber added"}

@app.delete("/api/subscribers/{sub_id}")
def delete_subscriber(sub_id: int, db: Session = Depends(get_db)):
    sub = db.query(models.Subscriber).filter(models.Subscriber.id == sub_id).first()
    if sub:
        db.delete(sub)
        db.commit()
    return {"message": "Subscriber deleted"}

from detector import detect_animals
from telegram_bot import send_alert
from utils import get_exif_location
from email_alert import send_email_alert

@app.post("/api/upload")
async def upload_image(file: UploadFile = File(...), location_lat: float = None, location_lng: float = None, db: Session = Depends(get_db)):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")
    
    unique_filename = f"{uuid.uuid4().hex}_{file.filename}"
    file_path = f"uploads/{unique_filename}"
    
    async with aiofiles.open(file_path, 'wb') as out_file:
        content = await file.read()
        await out_file.write(content)

    # Run YOLOv8 detection
    detections = detect_animals(file_path)
    
    # Try to extract EXIF location
    exif_lat, exif_lng = get_exif_location(file_path)
    if exif_lat is not None and exif_lng is not None:
        location_lat = exif_lat
        location_lng = exif_lng
        
    # Strict fallback: if no EXIF and no Browser Geolocation, default to MEC Thrikkakara
    if location_lat is None or location_lng is None:
        location_lat, location_lng = 10.0274, 76.3283

    loc_str = f"{location_lat}, {location_lng}"

    saved_detections = []

    # Log to DB and send alerts
    for det in detections:
        current_time = datetime.datetime.utcnow()
        new_detection = models.Detection(
            animal_type=det['type'],
            confidence=det['confidence'],
            location_lat=location_lat,
            location_lng=location_lng,
            image_path=file_path,
            timestamp=current_time
        )
        db.add(new_detection)
        saved_detections.append(det)

        # Trigger telegram alert
        # We assume there is a chat_id configured in env, or broad-cast group
        time_str = current_time.strftime("%Y-%m-%d %H:%M:%S")
        
        telegram_chat_id = os.getenv("TELEGRAM_CHAT_ID")
        if telegram_chat_id:
            send_alert(telegram_chat_id, det['type'], time_str, loc_str, file_path)
            
        # Collect recipients: all villagers in DB + default config
        subscribers = db.query(models.Subscriber).all()
        recipients = [s.email for s in subscribers]
        
        email_recipient = os.getenv("ALERT_EMAIL_RECIPIENT")
        if email_recipient and email_recipient not in recipients:
            recipients.append(email_recipient)
            
        if recipients:
            send_email_alert(recipients, det['type'], time_str, loc_str, file_path)

    db.commit()
    
    return {"message": "File processed", "detections": saved_detections, "file_path": file_path}

