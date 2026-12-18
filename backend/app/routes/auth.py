import re, unicodedata
from datetime import datetime, timedelta, timezone
import jwt
from argon2 import PasswordHasher
from argon2.exceptions import VerificationError
from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel, EmailStr, Field, field_validator, model_validator
from sqlalchemy import or_, select
from sqlalchemy.exc import IntegrityError
from ..config import settings
from ..database import User, get_db

router = APIRouter(prefix="/api/auth")
hasher, bearer = PasswordHasher(), HTTPBearer()

class Register(BaseModel):
    full_name: str = Field(min_length=2, max_length=100)
    username: str = Field(pattern=r"^[A-Za-z0-9_]{3,50}$")
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    confirm_password: str

    @field_validator("full_name")
    @classmethod
    def check_name(cls, v):
        v = v.strip()
        if len(v) < 2 or not all(unicodedata.category(c)[0] in "LM" or c in " '-." for c in v):
            raise ValueError("Use letters, spaces, hyphens, apostrophes or dots")
        return v

    @model_validator(mode="after")
    def check_password(self):
        rules = [r"[a-z]", r"[A-Z]", r"\d", r"[^A-Za-z0-9]"]
        if not all(re.search(r, self.password) for r in rules):
            raise ValueError("Password needs upper case, lower case, digit and symbol")
        if self.password != self.confirm_password:
            raise ValueError("Passwords do not match")
        return self

class Login(BaseModel):
    identifier: str = Field(min_length=3, max_length=255)
    password: str = Field(min_length=1, max_length=128)


class ResetPassword(BaseModel):
    identifier: str = Field(min_length=3, max_length=255)
    new_password: str = Field(min_length=8, max_length=128)
    confirm_password: str

    @model_validator(mode="after")
    def check_password(self):
        rules = [r"[a-z]", r"[A-Z]", r"\d", r"[^A-Za-z0-9]"]
        if not all(re.search(r, self.new_password) for r in rules):
            raise ValueError("Password needs upper case, lower case, digit and symbol")
        if self.new_password != self.confirm_password:
            raise ValueError("Passwords do not match")
        return self

def current_user(cred: HTTPAuthorizationCredentials = Depends(bearer), db=Depends(get_db)):
    try:
        data = jwt.decode(cred.credentials, settings.jwt_secret, algorithms=["HS256"])
        user = db.get(User, int(data["sub"]))
        if user and user.token_version == data["ver"]:
            return user
    except (jwt.PyJWTError, KeyError, ValueError):
        pass
    raise HTTPException(401, "Please log in again")

@router.post("/register", status_code=201)
def register(body: Register, db=Depends(get_db)):
    db.add(User(full_name=body.full_name, username=body.username.lower(),
                email=body.email.lower(), password_hash=hasher.hash(body.password)))
    try:
        db.commit()
    except IntegrityError:
        raise HTTPException(409, "Username or email already exists")
    return {"message": "Account created"}

@router.post("/login")
def login(body: Login, db=Depends(get_db)):
    key = body.identifier.strip().lower()
    user = db.scalar(select(User).where(or_(User.email == key, User.username == key)))
    try:
        if not user: raise VerificationError
        hasher.verify(user.password_hash, body.password)
    except VerificationError:
        raise HTTPException(401, "Incorrect login details")
    exp = datetime.now(timezone.utc) + timedelta(hours=2)
    token = jwt.encode({"sub": str(user.id), "ver": user.token_version, "exp": exp},
                       settings.jwt_secret, algorithm="HS256")
    return {"access_token": token}

@router.get("/me")
def me(user=Depends(current_user)):
    return {"id": user.id, "full_name": user.full_name, "username": user.username, "email": user.email}

@router.post("/logout")
def logout(user=Depends(current_user), db=Depends(get_db)):
    db.merge(user).token_version += 1
    db.commit()
    return {"message": "Logged out"}


@router.post("/forgot-password")
def forgot_password(body: ResetPassword, db=Depends(get_db)):
    key = body.identifier.strip().lower()
    user = db.scalar(select(User).where(or_(User.email == key, User.username == key)))
    if not user:
        raise HTTPException(404, "No account found with that email or username")
    user.password_hash = hasher.hash(body.new_password)
    user.token_version += 1
    db.commit()
    return {"message": "Password updated successfully. You can now sign in."}
