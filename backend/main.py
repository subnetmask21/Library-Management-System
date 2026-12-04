import os, bcrypt, jwt
from datetime import datetime, timedelta, timezone
from dotenv import load_dotenv
from fastapi import HTTPException
from supabase import create_client

load_dotenv()

supabase = create_client(
    os.environ["SUPABASE_URL"],
    os.environ["SUPABASE_SERVICE_KEY"],
)
SECRET_KEY = os.environ["JWT_SECRET"]


@app.post("/api/login")
def login_user(data: userLog):
    result = (
        supabase.table("users")
        .select("username, password_hash, role")
        .eq("username", data.username)
        .limit(1)
        .execute()
    )
    user = result.data[0] if result.data else None

    # Same error for "no such user" and "wrong password"
    if user is None or not bcrypt.checkpw(
        data.password.encode(), user["password_hash"].encode()
    ):
        raise HTTPException(status_code=401, detail="Invalid username or password")

    token = jwt.encode(
        {
            "sub": user["username"],
            "role": user["role"],
            "exp": datetime.now(timezone.utc) + timedelta(hours=2),
        },
        SECRET_KEY,
        algorithm="HS256",
    )

    return {"authenticated": True, "role": user["role"], "access_token": token}