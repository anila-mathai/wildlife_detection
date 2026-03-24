import os
from ultralytics import YOLO

# This script provides the exact setup required to intensively train a custom YOLO model 
# on a large Kaggle dataset (e.g. 10,000+ wild animal images).
# NOTE: Training a model of this scale requires a dedicated GPU (e.g., Nvidia RTX or Google Colab T4/A100).
# Running this on a standard laptop CPU will take several weeks.

def train_wild_animal_model():
    print("Initializing Intensive YOLOv8 Training...")
    
    # 1. Load a pre-trained base model. We start with 'yolov8s.pt' for better accuracy than the nano model.
    model = YOLO('yolov8s.pt')

    # 2. Define the path to your Kaggle dataset's data.yaml file.
    # When downloading a dataset from Kaggle or Roboflow in YOLOv8 format, 
    # it provides a data.yaml indicating where the train/test images and classes are located.
    dataset_config_yaml = "datasets/wild_animals/data.yaml"
    
    if not os.path.exists(dataset_config_yaml):
        print(f"ERROR: Dataset config '{dataset_config_yaml}' not found.")
        print("Please download your Kaggle YOLOv8 dataset and extract it to the 'backend/datasets/wild_animals' folder.")
        return

    # 3. Train the model intensively.
    # epochs=100: Ensures thorough exposure to the 10,000 images.
    # imgsz=640: Standard high-res input size for YOLO models.
    # device=0: Uses the primary GPU. (Set device='cpu' if you don't have a graphics card, but beware the speed!)
    results = model.train(
        data=dataset_config_yaml,
        epochs=100, 
        imgsz=640,
        batch=16, # Adjust based on your GPU VRAM. 16 is standard for 8GB cards.
        device=0,
        name="arikomban_custom_wild_animals"
    )
    
    print("\nTraining complete!")
    print("Your new custom model weights are saved in 'runs/detect/arikomban_custom_wild_animals/weights/best.pt'")
    print("To use this model, update 'detector.py' MODEL_PATH to point to your new 'best.pt' file.")

if __name__ == "__main__":
    import torch
    
    if not torch.cuda.is_available():
        print("WARNING: No GPU detected! Intensive training will be EXTREMELY slow on a CPU.")
        response = input("Do you want to continue anyway? (y/n): ")
        if response.lower() != 'y':
            exit()
            
    train_wild_animal_model()
