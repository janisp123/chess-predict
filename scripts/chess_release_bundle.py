"""Pack only checked, public Chess files. No deployment or credentials."""
import argparse
import hashlib
import json
from pathlib import Path
import re
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

FIXED = {
    "index.html",
    "social/chess-predict-v1.jpg",
    "engine/stockfish-19-lite-single.js",
    "engine/stockfish-19-lite-single.wasm",
    "engine/COPYING.txt",
    "engine/SOURCE.md",
    "notices/chess.js-LICENSE.txt",
}
ASSET = re.compile(r"assets/index-[A-Za-z0-9_-]{6,32}\.(js|css)\Z")
ICON = re.compile(r"assets/favicon-(green|blue|amber|violet)-[A-Za-z0-9_-]{6,32}\.svg\Z")
SHA = re.compile(r"[0-9a-f]{40}\Z")
MAX_BYTES = 4 * 1024 * 1024


class BundleError(ValueError):
    pass


def collect(root):
    if root.is_symlink() or not root.is_dir():
        raise BundleError("build directory is missing or not a real directory")
    files = {}
    seen = 0
    for path in root.rglob("*"):
        if path.is_symlink() or (not path.is_dir() and not path.is_file()):
            raise BundleError("build contains a link or unsupported file")
        if path.is_dir():
            if path.relative_to(root).as_posix() not in {"assets", "engine", "notices", "social"}:
                raise BundleError("unexpected build directory")
            continue
        name = path.relative_to(root).as_posix()
        if name not in FIXED and not (ASSET.fullmatch(name) or ICON.fullmatch(name)):
            raise BundleError("unexpected build file")
        with path.open("rb") as stream:
            content = stream.read(MAX_BYTES - seen + 1)
        if not content or seen + len(content) > MAX_BYTES:
            raise BundleError("invalid build size")
        seen += len(content)
        files[name] = content
    if not FIXED <= files.keys():
        raise BundleError("required application, engine, or licence file missing")
    assets = sorted(name for name in files if ASSET.fullmatch(name))
    if sorted(x.rsplit(".", 1)[-1] for x in assets) != ["css", "js"]:
        raise BundleError("expected exactly one stylesheet and one script")
    if any(('/' + asset).encode() not in files["index.html"] for asset in assets):
        raise BundleError("page and hashed assets disagree")
    icons = [match.group(1) for name in files if (match := ICON.fullmatch(name))]
    if sorted(icons) != ["amber", "blue", "green", "violet"]:
        raise BundleError("expected the four local favicon variants")
    return files


def pack(root, output, commit):
    if not SHA.fullmatch(commit):
        raise BundleError("expected an exact commit SHA")
    if output.is_symlink():
        raise BundleError("output cannot be a symbolic link")
    files = collect(root)
    files["chess-build.txt"] = (commit + "\n").encode()
    records = {name: hashlib.sha256(data).hexdigest() for name, data in files.items()}
    manifest = {"schema": 1, "app": "chess-predict", "commit": commit, "files": records}
    files["chess-release.json"] = (json.dumps(manifest, separators=(",", ":"), sort_keys=True) + "\n").encode()
    with ZipFile(output, "w") as archive:
        for name, content in sorted(files.items()):
            info = ZipInfo(name)
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            archive.writestr(info, content, compress_type=ZIP_DEFLATED, compresslevel=9)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--commit", required=True)
    parser.add_argument("--dist", type=Path, default=Path("dist"))
    parser.add_argument("--output", type=Path, default=Path("chess-release.zip"))
    args = parser.parse_args()
    pack(args.dist, args.output, args.commit)
