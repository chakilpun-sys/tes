#!/bin/bash
# Dipakai workflow. Jalur biasa: apt (dibatasi waktu, karena 24 Des 2026 pernah menggantung 12 menit di mesin GitHub).
# Jalan cadangan: ffmpeg siap pakai dari PyPI (paket imageio-ffmpeg, versi dikunci).
set -u
if ! command -v ffmpeg >/dev/null; then
  A="sudo timeout -k 5"; O="-o Acquire::http::Timeout=15 -o Acquire::Retries=2 -o DPkg::Lock::Timeout=20"
  $A 60 apt-get $O update -qq && $A 120 apt-get $O install -y -qq ffmpeg || echo "[ffmpeg] apt gagal atau terlalu lama, memakai jalan cadangan"
fi
if ! command -v ffmpeg >/dev/null; then
  pip install --quiet --disable-pip-version-check imageio-ffmpeg==0.8.2 || pip install --quiet --break-system-packages imageio-ffmpeg==0.8.2
  sudo ln -sf "$(env -u IMAGEIO_FFMPEG_EXE python3 -c 'import imageio_ffmpeg as f; print(f.get_ffmpeg_exe())')" /usr/local/bin/ffmpeg
fi
ffmpeg -version | head -1
