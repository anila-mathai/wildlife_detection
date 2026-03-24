import cv2
from ultralytics import YOLO
import os

# Using the requested best.pt (Loaded with 600 highly-accurate wild animal & general classes)
MODEL_PATH = "best.pt"
model = YOLO(MODEL_PATH)

# List of wild animals we want to explicitly filter for (lowercase substrings)
target_animals = [
    'lion', 'bear', 'tiger', 'leopard', 'cheetah', 'elephant', 'zebra', 
    'giraffe', 'wolf', 'fox', 'deer', 'rhinoceros', 'hippopotamus', 
    'monkey', 'gorilla', 'chimpanzee', 'kangaroo', 'crocodile', 'snake', 'eagle'
]

# Find the exact dataset IDs for these animals inside best.pt
animal_class_ids = []
for k, v in model.names.items():
    name_lower = v.lower()
    if 'teddy' in name_lower or 'human' in name_lower or 'sea' in name_lower:
        continue # Avoid Teddy bear, Human beard, and Sea lion
    for target in target_animals:
        if target in name_lower:
            animal_class_ids.append(k)
            break

def detect_animals(image_path: str):
    """"
    Detects wild animals in an image and returns a list of detections.
    Also saves an annotated image with bounding boxes.
    """
    if not os.path.exists(image_path):
        print(f"Image not found: {image_path}")
        return []

    # Run inference explicitly asking for our target animals
    results = model(image_path, classes=animal_class_ids if animal_class_ids else None)
    
    detections = []
    
    # Process results
    for result in results:
        boxes = result.boxes
        if boxes is None: continue
        
        for box in boxes:
            cls_id = int(box.cls[0])
            conf = float(box.conf[0])
            
            # Use the model's natively trained vocabulary
            animal_type = model.names.get(cls_id, "unknown")
            
            detections.append({
                "type": animal_type,
                "confidence": conf,
                "box": box.xyxy[0].tolist() 
            })
        
        # Save annotated image
        annotated_img = result.plot()
        # Save back to same path (overwriting with bounding boxes)
        cv2.imwrite(image_path, annotated_img)

    return detections
