"""Shared UTF-8 input checks for Master Namer's local tools."""

from decimal import Decimal, InvalidOperation
import json
import unicodedata


def unique_object(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise ValueError(f"duplicate JSON key {ascii(key)}")
        result[key] = value
    return result


def nonfinite(value):
    raise ValueError(f"non-finite JSON number {value}")


def checked_float(token):
    # A --record rewrite must not round user metadata to a different decimal.
    try:
        value = float(token)
        if Decimal(token) == Decimal(str(value)):
            return value
    except InvalidOperation:
        pass
    raise ValueError("number would lose precision, store exact decimals as strings")


def decode(raw):
    data = json.loads(raw.decode("utf-8-sig"), object_pairs_hook=unique_object,
                      parse_float=checked_float, parse_constant=nonfinite)
    # Reject isolated surrogate escapes and overflowing floating-point metadata.
    json.dumps(data, ensure_ascii=False, allow_nan=False).encode("utf-8")
    return data


def fields(value, allowed, path):
    if not isinstance(value, dict):
        raise ValueError(f"{path} must be an object")
    extra = set(value) - set(allowed)
    if extra:
        raise ValueError(f"unexpected field(s) in {path}: {ascii(sorted(extra))}")


# These spacing fillers are classified as letters or symbols despite appearing blank.
FILLERS = "\u115f\u1160\u2800\u3164\uffa0"


def display(value, path):
    if (not isinstance(value, str) or value != value.strip()
            or any(unicodedata.category(c) in {"Cc", "Zl", "Zp"} for c in value)
            or not any(c not in FILLERS and unicodedata.category(c)[0] in "LNPS" for c in value)):
        raise ValueError(f"{path} needs a visible single-line string without outer whitespace")
    return value


def array(values, path):
    if not isinstance(values, list):
        raise ValueError(f"{path} must be an array")
    return values


def comparison_key(form):
    return unicodedata.normalize("NFC", unicodedata.normalize("NFC", form).casefold())
