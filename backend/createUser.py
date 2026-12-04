import os, bcrypt
from dotenv import load_dotenv
from supabase import create_client

load_dotenv()
supabase = create_client(os.environ["SUPABASE_URL"], os.environ["SUPABASE_SERVICE_KEY"])

def add_user(username, password, role):
    hashed = bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()
    supabase.table("users").insert(
        {"username": username, "password_hash": hashed, "role": role}
    ).execute()

add_user("admin", "ChangeMe123!", "admin")
add_user("juan", "member-password", "member")