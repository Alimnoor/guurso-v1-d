# accounts/redis_keys.py

def otp_session_key(session_id: str):
    return f"otp:session:{session_id}"

def pw_token_key(token: str):
    return f"pw:token:{token}"
