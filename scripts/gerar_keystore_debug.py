"""
Gera um keystore de debug FIXO para o app Android.

Motivo: o `assembleDebug` do Gradle cria (ou reutiliza) uma keystore em
~/.android/debug.keystore. Em CI, cada runner e efemero, entao a chave muda a
cada execucao. Isso causa dois problemas:

1. Se o usuario instala um APK de um build e depois tenta instalar o de outro,
   o Android recusa com "App nao instalado" porque a assinatura difere.
2. Nao ha como atualizar o app sem desinstalar antes.

Com o keystore fixo versionado em android/debug.keystore e injetado na
assinatura de debug, todo build usa a MESMA chave, e atualizacoes funcionam.

Uso: python3 scripts/gerar_keystore_debug.py
Saida: android/debug.keystore (alias: androiddebugkey, senha: android)
"""
import datetime
import pathlib
import sys

from cryptography import x509
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import rsa
from cryptography.hazmat.primitives.serialization import pkcs12
from cryptography.x509.oid import NameOID

SAIDA = pathlib.Path(__file__).resolve().parent.parent / "android" / "debug.keystore"
SENHA = "android"
ALIAS = "androiddebugkey"


def main() -> int:
    if SAIDA.exists():
        print(f"Ja existe: {SAIDA}")
        print("Apague o arquivo se quiser regenerar (isso quebra atualizacoes).")
        return 0

    chave = rsa.generate_private_key(public_exponent=65537, key_size=2048)

    nome = x509.Name([
        x509.NameAttribute(NameOID.COMMON_NAME, "Jungle Relic Debug"),
        x509.NameAttribute(NameOID.ORGANIZATION_NAME, "Jungle Relic"),
    ])

    # 30 anos: evita o APK expirar em testes antigos
    agora = datetime.datetime.now(datetime.timezone.utc)
    cert = (
        x509.CertificateBuilder()
        .subject_name(nome)
        .issuer_name(nome)
        .public_key(chave.public_key())
        .serial_number(x509.random_serial_number())
        .not_valid_before(agora - datetime.timedelta(days=1))
        .not_valid_after(agora + datetime.timedelta(days=365 * 30))
        .add_extension(x509.BasicConstraints(ca=True, path_length=None), critical=True)
        .sign(chave, hashes.SHA256())
    )

    p12 = pkcs12.serialize_key_and_certificates(
        name=ALIAS.encode(),
        key=chave,
        cert=cert,
        cas=None,
        encryption_algorithm=serialization.BestAvailableEncryption(SENHA.encode()),
    )

    SAIDA.parent.mkdir(parents=True, exist_ok=True)
    SAIDA.write_bytes(p12)

    print(f"Keystore criado: {SAIDA}")
    print(f"  alias:  {ALIAS}")
    print(f"  senha:  {SENHA}")
    print(f"  validade: 30 anos")
    print("\nAVISO: este keystore vai para o repositorio. Serve APENAS para debug.")
    print("Para publicar na Play Store use uma release keystore privada.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
