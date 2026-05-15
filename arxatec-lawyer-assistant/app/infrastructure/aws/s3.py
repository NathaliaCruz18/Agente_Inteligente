import io

import boto3

from app.config.env import env

aws_access_key_id = (
    env.aws_key_access.get_secret_value() if env.aws_key_access else None
)

aws_secret_access_key = (
    env.aws_key_access_secret.get_secret_value() if env.aws_key_access_secret else None
)

_session = boto3.session.Session(
    aws_access_key_id=aws_access_key_id,
    aws_secret_access_key=aws_secret_access_key,
    region_name=env.aws_bucket_region,
)

_s3 = _session.client("s3")


def download_file_bytes(key: str) -> bytes:
    if not env.aws_bucket_name:
        raise RuntimeError("AWS_BUCKET_NAME no configurado")

    buf = io.BytesIO()
    _s3.download_fileobj(env.aws_bucket_name, key, buf)
    buf.seek(0)
    return buf.read()


def upload_file_bytes(
    key: str,
    data: bytes,
    content_type: str | None = None,
) -> None:
    if not env.aws_bucket_name:
        raise RuntimeError("AWS_BUCKET_NAME no configurado")

    if content_type:
        _s3.put_object(
            Bucket=env.aws_bucket_name,
            Key=key,
            Body=data,
            ContentType=content_type,
        )
        return

    _s3.put_object(
        Bucket=env.aws_bucket_name,
        Key=key,
        Body=data,
    )
