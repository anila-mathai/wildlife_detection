from sqlalchemy import Column, Integer, String, DateTime, Float
from database import Base
import datetime

class Detection(Base):
    __tablename__ = "detections"

    id = Column(Integer, primary_key=True, index=True)
    animal_type = Column(String, index=True)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)
    location_lat = Column(Float, nullable=True)
    location_lng = Column(Float, nullable=True)
    image_path = Column(String, nullable=True)
    confidence = Column(Float, nullable=True)

class Subscriber(Base):
    __tablename__ = "subscribers"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    email = Column(String, unique=True, index=True)
