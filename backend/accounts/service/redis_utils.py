# accounts/redis_utils.py
from django_redis import get_redis_connection
import json
import uuid
from typing import Optional
import logging

logger = logging.getLogger(__name__)

def redis_conn():
    try:
        return get_redis_connection("default")
    except Exception as e:
        logger.error(f"Redis connection error: {e}")
        raise

# keys
def otp_session_key(session_id: str) -> str:
    return f"otp:session:{session_id}"

def otp_identifier_rate_key(identifier: str) -> str:
    return f"otp:sendrate:{identifier}"

def password_token_key(token: str) -> str:
    return f"pw:token:{token}"

# OTP session store
def store_otp_session(session_id: str, payload: dict, ttl: int):
    key = otp_session_key(session_id)
    try:
        redis_conn().set(key, json.dumps(payload), ex=ttl)
    except Exception as e:
        logger.error(f"Failed to store OTP session {session_id}: {e}")
        raise

def get_otp_session(session_id: str) -> Optional[dict]:
    try:
        val = redis_conn().get(otp_session_key(session_id))
        if not val:
            return None
        return json.loads(val)
    except Exception as e:
        logger.error(f"Failed to get OTP session {session_id}: {e}")
        return None

def delete_otp_session(session_id: str):
    try:
        redis_conn().delete(otp_session_key(session_id))
    except Exception as e:
        logger.error(f"Failed to delete OTP session {session_id}: {e}")

# identifier send rate (increment & get)
def incr_identifier_send(identifier: str, window: int) -> int:
    key = otp_identifier_rate_key(identifier)
    try:
        conn = redis_conn()
        count = conn.incr(key)
        if count == 1:
            conn.expire(key, window)
        return int(count)
    except Exception as e:
        logger.error(f"Failed to increment send count for {identifier}: {e}")
        return 0

def get_identifier_send_count(identifier: str) -> int:
    try:
        val = redis_conn().get(otp_identifier_rate_key(identifier))
        return int(val) if val else 0
    except Exception as e:
        logger.error(f"Failed to get send count for {identifier}: {e}")
        return 0

# password token
def store_password_token(payload: dict, ttl: int) -> str:
    token = uuid.uuid4().hex
    key = password_token_key(token)
    try:
        redis_conn().set(key, json.dumps(payload), ex=ttl)
        return token
    except Exception as e:
        logger.error(f"Failed to store password token {token}: {e}")
        raise

def consume_password_token(token: str) -> Optional[dict]:
    key = password_token_key(token)
    try:
        conn = redis_conn()
        pipeline = conn.pipeline()
        pipeline.get(key)
        pipeline.delete(key)
        val, _ = pipeline.execute()
        if not val:
            return None
        return json.loads(val)
    except Exception as e:
        logger.error(f"Failed to consume password token {token}: {e}")
        return None
