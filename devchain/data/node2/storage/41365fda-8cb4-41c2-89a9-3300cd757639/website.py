"""Un site web = un dossier de fichiers. On le transforme en « bundle » reproductible (JSON trié, fichiers en base64),
dont on peut calculer l'empreinte, vérifier chaque fichier, et ré-extraire le contenu.

  empreinte d'un fichier : SHA-256(contenu)
  site_root              : racine de Merkle de (chemin + empreinte) de tous les fichiers
                           -> UNE empreinte qui change si un fichier est modifié, ajouté ou supprimé."""
import base64
import hashlib
import json
import os

import crypto
from crypto import sha256_hex

FORMAT = "devchain-site-1"
MAX_FILES = 500
MAX_TOTAL_BYTES = 5_000_000
SKIP_DIRS = {".git", "node_modules", "__pycache__", ".venv"}


class SiteError(Exception):
    pass


def _check_path(path: str) -> str:
    """Refuse les chemins dangereux (absolu, '..') : empêche d'écrire hors du dossier à l'extraction."""
    norm = path.replace("\\", "/")
    parts = norm.split("/")
    if not norm or norm.startswith("/") or ":" in parts[0] or any(p in ("", "..", ".") for p in parts):
        raise SiteError(f"chemin de fichier invalide : {path!r}")
    return norm


def read_folder(folder: str) -> dict:
    if not os.path.isdir(folder):
        raise SiteError(f"dossier introuvable : {folder}")
    files, total = {}, 0
    for root, dirs, names in os.walk(folder):
        dirs[:] = sorted(d for d in dirs if d not in SKIP_DIRS)
        for name in sorted(names):
            full = os.path.join(root, name)
            with open(full, "rb") as f:
                data = f.read()
            total += len(data)
            if len(files) + 1 > MAX_FILES or total > MAX_TOTAL_BYTES:
                raise SiteError(f"site trop volumineux pour la simulation ({MAX_FILES} fichiers / 5 Mo maximum)")
            files[os.path.relpath(full, folder).replace(os.sep, "/")] = data
    if not files:
        raise SiteError("le dossier est vide")
    return files


def make_bundle(files: dict) -> bytes:
    body = {"format": FORMAT, "files": {_check_path(p): base64.b64encode(d).decode() for p, d in files.items()}}
    return json.dumps(body, sort_keys=True, separators=(",", ":")).encode()


def parse_bundle(data: bytes) -> dict:
    try:
        body = json.loads(data)
        if body.get("format") != FORMAT:
            raise ValueError
        return {_check_path(p): base64.b64decode(b) for p, b in body["files"].items()}
    except SiteError:
        raise
    except Exception:
        raise SiteError("contenu du site illisible")


def file_hashes(files: dict) -> dict:
    return {p: hashlib.sha256(d).hexdigest() for p, d in sorted(files.items())}


def site_root(files: dict) -> str:
    return crypto.merkle_root([sha256_hex(f"{p}:{h}") for p, h in file_hashes(files).items()])


def compare(published: dict, local: dict) -> dict:
    """Différences entre le site publié (blockchain) et une copie locale."""
    ph, lh = file_hashes(published), file_hashes(local)
    return {"added": sorted(set(lh) - set(ph)), "removed": sorted(set(ph) - set(lh)),
            "modified": sorted(p for p in set(ph) & set(lh) if ph[p] != lh[p]),
            "same": ph == lh}


def extract(files: dict, dest: str) -> None:
    base = os.path.abspath(dest)
    for path, data in files.items():
        target = os.path.abspath(os.path.join(base, _check_path(path)))
        if not target.startswith(base + os.sep):
            raise SiteError(f"chemin refusé : {path}")
        os.makedirs(os.path.dirname(target), exist_ok=True)
        with open(target, "wb") as f:
            f.write(data)
