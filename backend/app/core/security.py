from passlib.context import CryptContext
import hashlib

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def gerar_hash_senha(senha: str) -> str:
    return pwd_context.hash(hashlib.sha256(senha.encode()).hexdigest())

def verificar_senha(senha: str, senha_hash: str) -> bool:
    resultado = hashlib.sha256(senha.encode()).hexdigest()
    return pwd_context.verify(resultado, senha_hash)
