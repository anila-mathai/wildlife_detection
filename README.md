# ARIKOMBAN – Real-Time Wild Animal Monitoring System

This project detects wild animals in real-time using computer vision (YOLOv8), tracks their movement, and sends instant alerts via a Telegram bot.

## Folder Structure

```
real_time_animal_detection/
│
├── backend/                   # FastAPI Python server
│   ├── main.py                # Server entry point
│   ├── database.py            # SQLAlchemy config
│   ├── models.py              # DB schema definition
│   ├── detector.py            # YOLOv8 integration
│   ├── telegram_bot.py        # Telegram alert logic
│   ├── requirements.txt       # Python dependencies
│   ├── yolov8n.pt             # Pretrained YOLOv8 weights (downloads automatically)
│   ├── uploads/               # Stores images and detection artifacts
│   └── .env.example           # Environment variables template
│
└── frontend/                  # React + Vite frontend
    ├── src/
    │   ├── components/        # React views: Dashboard, LiveFeed, MapView
    │   ├── App.jsx            # Main app router
    │   ├── main.jsx           # Entry
    │   └── index.css          # Tailwind CSS
    ├── package.json
    └── tailwind.config.js
```

## Setup Instructions

### Backend

1. Navigate to the backend directory:
   `cd backend`

2. Create a virtual environment and activate it:
   - Windows: `python -m venv venv` and `.\venv\Scripts\activate`
   - Mac/Linux: `python3 -m venv venv` and `source venv/bin/activate`

3. Install requirements:
   `pip install -r requirements.txt`

4. Setup environment variables:
   Copy `.env.example` to `.env` and fill out the Telegram Bot token:
   `TELEGRAM_BOT_TOKEN="your_bot_token"`
   `TELEGRAM_CHAT_ID="your_chat_id"`
   
   *Tip: To get a bot token, talk to `@BotFather` on Telegram. To get a chat ID, send a message to your bot and use `https://api.telegram.org/bot<TOKEN>/getUpdates` to see your chat ID.*

5. Run the backend server:
   `uvicorn main:app --reload`
   The backend will be available at `http://localhost:8000`.

### Frontend

1. Navigate to the frontend directory:
   `cd frontend`

2. Install dependencies:
   `npm install`

3. Run the development server:
   `npm run dev`
   The frontend will be available at `http://localhost:5173`.

## Sample Dataset & YOLOv8 Model Note

This project is configured to use the pretrained **YOLOv8 Nano (yolov8n.pt)** model by default to require zero initial setup from you. Upon first detection, the model will download automatically from Ultralytics.

The default configuration filters COCO dataset detections specifically to **elephants, bears, zebras, and giraffes** (IDs 20, 21, 22, 23). 

**Testing the system:**
1. Run both frontend and backend.
2. Open the frontend and navigate to `Live Feed`.
3. Upload an image of an elephant or bear from Google.
4. The backend will detect the animal, save the annotated image, plot the location on Map View, and send you a Telegram alert!
