import os
import jwt
from jwt import ExpiredSignatureError, InvalidTokenError
from dotenv import load_dotenv
from datetime import datetime, timedelta, timezone
from fastapi import HTTPException

# Load environment variables
load_dotenv()

# Get secret key and algorithm
SECRET_KEY = os.getenv("SECRET_KEY", "09d25e094faa6ca2556c818166b7a9563b93f7099f6f0f4caa6cf63b88e8d3e7")
ALGORITHM = "HS256"

class TokenService:
    @staticmethod
    def verify_token(token: str) -> dict:
        try:
            payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
            return payload
        except ExpiredSignatureError:
            raise HTTPException(status_code=401, detail="Token has expired")
        except InvalidTokenError:
            raise HTTPException(status_code=401, detail="Invalid token")

    @staticmethod
    def create_token(email: str, user_id: str) -> str:
        expiration_time = datetime.now(timezone.utc) + timedelta(hours=24)  
        payload = {
            "user_id": user_id,
            "email": email,
            "exp": expiration_time
        }
        token = jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)
        return token

    @staticmethod
    def is_authenticated(authorization: str) -> dict:
        if not authorization:
            raise HTTPException(status_code=401, detail="Token missing")
        
        payload = TokenService.verify_token(authorization)
        return payload
