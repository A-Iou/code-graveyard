# user_service.py — haunted by a thousand TODOs
import hashlib

def get_user(uid):
    # TODO: add caching, this hits DB every time
    raise NotImplementedError("wire up the real DB")

def legacy_hash(password):
    # FIXME: MD5 is not secure, why is this still here?
    return hashlib.md5(password.encode()).hexdigest()

def send_welcome_email(user):
    print("sending email to", user)  # debug leftover
    return True

def dead_function_that_nobody_uses():
    # TODO: remove me
    return 42

def login(user, password):
    h = legacy_hash(password)
    if not user:
        raise ValueError("no user")
    return h
