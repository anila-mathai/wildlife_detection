import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from email.mime.image import MIMEImage
import os
from dotenv import load_dotenv

load_dotenv()

def send_email_alert(recipients: list, animal_type: str, timestamp: str, location: str, image_path: str = None):
    sender_email = os.getenv("SMTP_EMAIL")
    sender_password = os.getenv("SMTP_PASSWORD")
    
    if not sender_email or not sender_password:
        print("Email alerts not configured. Missing SMTP_EMAIL or SMTP_PASSWORD in .env file.")
        return
        
    if not recipients:
        print("No registered recipients to email.")
        return
        
    try:
        msg = MIMEMultipart()
        msg['From'] = sender_email
        msg['To'] = sender_email # Send to self
        msg['Bcc'] = ", ".join(recipients) # Bcc to all villagers for privacy
        msg['Subject'] = f"ALERT: Wild Animal Detected - {animal_type.capitalize()}"
        
        body = f"⚠️ ALERT: A wild {animal_type} was detected! ⚠️\n\n" \
               f"Time: {timestamp}\n" \
               f"Location: {location}\n\n" \
               f"Please stay indoors and be cautious."
               
        msg.attach(MIMEText(body, 'plain'))
        
        if image_path and os.path.exists(image_path):
            with open(image_path, 'rb') as f:
                img_data = f.read()
            image = MIMEImage(img_data, name=os.path.basename(image_path))
            msg.attach(image)
            
        # Hardcoded for gmail, you can change to sendgrid or others
        server = smtplib.SMTP('smtp.gmail.com', 587)
        server.starttls()
        server.login(sender_email, sender_password)
        server.send_message(msg)
        server.quit()
        print(f"Email broadcast sent to {len(recipients)} recipients.")
    except Exception as e:
        print(f"Failed to send Email alert: {e}")
