"""Vietnamese speech via the hosted VieNeu API (requires internet and API tokens).

    python core/tts/tts_vieneu.py --list-voices
    python core/tts/tts_vieneu.py lines.json out_dir [--voice "Ngọc Lan"] [--speed 1.0]

Set VIENEU_API_KEY in the environment or in .env at the repository root.
Use --check-key to check local configuration without contacting VieNeu.
Uncached synthesis can use a hidden terminal prompt if no key is configured.
lines.json = [{"id":"intro", "text":"Xin chào!", "voice":"Ngọc Lan", "speed":1.0}]
Optional "say" overrides the spoken text (subtitles can keep "text").
Writes <id>.wav (24 kHz mono PCM16, silence trimmed) and dur.json, like tts.py.
Validated API WAVs are cached in out_dir/.cache/vieneu/; --refresh spends tokens again.
No automatic retries of synthesis: a timed-out POST may already have been billed.
Docs: https://docs.vieneu.io/docs/cloud-api/openai-compatible/
"""

import argparse
import getpass
import hashlib
import http.client
import importlib
import io
import json
import math
import os
from pathlib import Path
import re
import sys
import tempfile
import warnings
from urllib.error import HTTPError, URLError
from urllib.request import HTTPRedirectHandler, Request, build_opener

BASE_URL = 'https://api.vieneu.io/api/v1'
SR = 24000
ENV_FILE = Path(__file__).resolve().parents[2] / '.env'


class VieNeuError(Exception):
    def __init__(self, message, exit_code=1):
        super().__init__(message)
        self.exit_code = exit_code


class NoRedirect(HTTPRedirectHandler):
    # A redirect must not forward the Authorization header to another host.
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def request(path, key, timeout, payload=None):
    headers = {'Accept': 'application/json' if payload is None else 'audio/wav'}
    if key:
        headers['Authorization'] = f'Bearer {key}'
    data = None
    if payload is not None:
        headers['Content-Type'] = 'application/json'
        data = json.dumps(payload, ensure_ascii=False, allow_nan=False).encode('utf-8')
    req = Request(f'{BASE_URL}/{path}', data=data, headers=headers)
    try:
        with build_opener(NoRedirect()).open(req, timeout=timeout) as response:
            return response.read()
    except HTTPError as e:
        # Do not print arbitrary server content: it may echo text or credentials.
        hints = {
            400: 'Check text, voice id and speed (--list-voices lists current ids).',
            401: 'VIENEU_API_KEY is missing, invalid or revoked.',
            403: 'Check the active VieNeu token plan and balance.',
            429: 'Rate limit or token quota reached; check the VieNeu dashboard.',
            503: 'VieNeu is temporarily unavailable.',
        }
        retry = e.headers.get('Retry-After', '') if e.headers else ''
        retry_hint = f' Retry after {retry} seconds.' if retry.isdigit() else ''
        e.close()
        raise VieNeuError(f'HTTP {e.code}. {hints.get(e.code, "Check the VieNeu dashboard.")}{retry_hint} No automatic retry.', 2 if e.code >= 500 or e.code == 429 else 1) from None
    except (URLError, OSError, http.client.HTTPException) as e:
        action = 'The synthesis may already have been billed; check the VieNeu dashboard before rerunning.' if payload is not None else 'Check your internet connection.'
        raise VieNeuError(f'Network request failed ({type(e).__name__}). {action} No automatic retry.', 2) from None


def speech_payload(line, voice, speed):
    text = line.get('say', line.get('text'))
    if not isinstance(line.get('text'), str) or not isinstance(text, str) or not text.strip():
        raise VieNeuError('Each line needs text and non-empty spoken text (text or say).')
    if len(text) > 50000:
        raise VieNeuError('A line exceeds the VieNeu limit of 50,000 characters; split it into shorter lines.')
    for field in ('rate', 'pitch', 'emotion', 'style', 'instructions'):
        if field in line:
            raise VieNeuError(f'VieNeu line {line.get("id")!r}: {field} is not supported here; use speed for pacing and supported inline cues for expression.')
    value = line.get('speed', speed)
    if isinstance(value, bool) or not isinstance(value, (int, float)) or not math.isfinite(value) or not 0.5 <= value <= 3:
        raise VieNeuError('speed must be a number between 0.5 and 3.0.')
    payload = {
        'model': 'vieneu-v4', 'input': text, 'speed': float(value),
        'response_format': 'wav', 'sample_rate': SR,
        'aiRefine': False,
        # Keep pronunciation reproducible from this script, rather than mutable account rules.
        'applyPronunciation': False,
    }
    chosen = line.get('voice') or voice
    if chosen is not None:
        if not isinstance(chosen, str) or not chosen.strip():
            raise VieNeuError('voice must be a non-empty VieNeu voice id.')
        payload['voice'] = chosen.strip()
    return payload


def load_lines(path, voice, speed):
    lines = json.loads(Path(path).read_text(encoding='utf-8-sig'))
    if not isinstance(lines, list) or not lines:
        raise VieNeuError('lines.json must contain a non-empty array.')
    result, seen = [], set()
    for line in lines:
        if not isinstance(line, dict):
            raise VieNeuError('Each line must be a JSON object.')
        ident = line.get('id')
        if isinstance(ident, bool) or not isinstance(ident, (str, int)):
            raise VieNeuError('Each line needs a string or integer id.')
        ident = str(ident)
        if not re.fullmatch(r'[A-Za-z0-9_-][A-Za-z0-9_.-]*', ident) or ident.endswith('.'):
            raise VieNeuError('Line ids must be safe file names using letters, digits, underscore, hyphen or dot.')
        if ident.split('.')[0].upper() in {'CON', 'PRN', 'AUX', 'NUL', *(f'COM{i}' for i in range(1, 10)), *(f'LPT{i}' for i in range(1, 10))}:
            raise VieNeuError(f'Line id {ident!r} is a reserved Windows file name.')
        if ident.casefold() in seen:
            raise VieNeuError(f'Duplicate line id: {ident!r}.')
        seen.add(ident.casefold())
        result.append((ident, speech_payload(line, voice, speed)))
    return result


def atomic_write(path, data):
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    # Unique temporary names also prevent two runs from sharing a partial file.
    with tempfile.NamedTemporaryFile(dir=path.parent, suffix='.part', delete=False) as f:
        tmp = Path(f.name)
        try:
            f.write(data)
        except BaseException:
            f.close()
            tmp.unlink(missing_ok=True)
            raise
    try:
        os.replace(tmp, path)
    finally:
        tmp.unlink(missing_ok=True)


def decode_wav(raw):
    import numpy as np
    import soundfile as sf
    if len(raw) < 12 or raw[:4] != b'RIFF' or raw[8:12] != b'WAVE':
        raise VieNeuError('VieNeu returned invalid WAV data; no automatic retry.')
    # libsndfile can tolerate a truncated WAV; reject it before accepting a cache entry.
    if int.from_bytes(raw[4:8], 'little') + 8 != len(raw):
        raise VieNeuError('Incomplete WAV response/cache; no automatic retry.')
    try:
        audio, sr = sf.read(io.BytesIO(raw), dtype='float32', always_2d=True)
    except (RuntimeError, ValueError):
        raise VieNeuError('The WAV response/cache could not be decoded; no automatic retry.') from None
    if len(audio) < 0.15 * sr or not np.isfinite(audio).all():
        raise VieNeuError('The WAV response/cache is empty, too short or invalid; no automatic retry.')
    audio = audio.mean(axis=1)
    if float(np.abs(audio).max()) <= 1e-5:
        raise VieNeuError('The WAV response/cache is silent; no automatic retry.')
    return audio, sr


def render_wav(audio, sr):
    import numpy as np
    import soundfile as sf
    if sr != SR:
        import soxr
        audio = soxr.resample(audio, sr, SR, quality='HQ')
    nz = np.flatnonzero(np.abs(audio) > np.abs(audio).max() * .02)
    audio = audio[max(0, nz[0] - int(.03 * SR)):nz[-1] + 1 + int(.10 * SR)]
    buf = io.BytesIO()
    sf.write(buf, audio, SR, format='WAV', subtype='PCM_16')
    return buf.getvalue(), round(len(audio) / SR, 3)


def require_audio_packages():
    # Installed package metadata does not prove native extensions can load. In particular,
    # reusing a venv with another Python version can leave incompatible DLLs behind.
    install = f'"{sys.executable}" -m pip install --force-reinstall numpy soundfile soxr'
    if os.name == 'nt':
        install = '& ' + install
    for name in ('numpy', 'soundfile', 'soxr'):
        try:
            importlib.import_module(name)
        except (ImportError, OSError) as e:
            raise VieNeuError(
                f'Cannot import {name} with Python {sys.version.split()[0]} at {sys.executable}: '
                f'{type(e).__name__}: {e}\n'
                f'  Repair packages using this exact interpreter:\n'
                f'  {install}\n'
                '  If this venv was created with a different Python version, recreate it with Python 3.11+.'
            ) from None


def configured_api_key():
    key = os.environ.get('VIENEU_API_KEY', '').strip()
    if key:
        return key
    try:
        lines = ENV_FILE.read_text(encoding='utf-8-sig').splitlines()
    except FileNotFoundError:
        return ''
    except (OSError, UnicodeError):
        raise VieNeuError('Cannot read the repository .env. Check that it is readable and saved as UTF-8.') from None

    for line in lines:
        name, separator, value = line.partition('=')
        if separator and name.strip() == 'VIENEU_API_KEY':
            key = value.strip()
            if len(key) >= 2 and key[0] in ('"', "'") and key[-1] == key[0]:
                key = key[1:-1].strip()
    return key


def prompt_api_key():
    if not sys.stdin.isatty():
        raise VieNeuError(
            'VIENEU_API_KEY is not set. Add it to the repository .env or set it in the current shell.'
        )
    try:
        with warnings.catch_warnings():
            # Never fall back to echoing credentials if getpass cannot hide input.
            warnings.simplefilter('error', getpass.GetPassWarning)
            key = getpass.getpass('Nhập VieNeu API key (ẩn, chỉ dùng cho lần chạy này): ').strip()
    except (EOFError, KeyboardInterrupt, getpass.GetPassWarning):
        raise VieNeuError('API key entry cancelled or hidden input unavailable. No synthesis was sent.') from None
    if not key:
        raise VieNeuError('No API key entered. No synthesis was sent.')
    return key


def synthesize(lines, out, key='', timeout=120, refresh=False):
    out = Path(out)
    out.mkdir(parents=True, exist_ok=True)
    # An interrupted or failed run must not leave a previous duration manifest looking current.
    (out / 'dur.json').unlink(missing_ok=True)
    durations = {}
    for ident, payload in lines:
        signature = hashlib.sha256(json.dumps({'url': BASE_URL, 'payload': payload}, sort_keys=True, ensure_ascii=False).encode('utf-8')).hexdigest()
        cache = out / '.cache' / 'vieneu' / f'{signature}.wav'
        cached = cache.exists() and not refresh
        if cached:
            try:
                raw = cache.read_bytes()
                audio, sr = decode_wav(raw)
            except VieNeuError:
                # Recovery is explicit because fetching again can spend tokens.
                raise VieNeuError(f'Cached audio for {ident!r} is damaged. Use --refresh to synthesize again (spends tokens).') from None
        else:
            if not key:
                key = configured_api_key() or prompt_api_key()
            raw = request('audio/speech', key, timeout, payload)
            audio, sr = decode_wav(raw)
            atomic_write(cache, raw)
        wav, duration = render_wav(audio, sr)
        atomic_write(out / f'{ident}.wav', wav)
        durations[ident] = duration
        print(f'{ident} {duration:.3f}s ({"cache" if cached else "VieNeu"})')
    atomic_write(out / 'dur.json', (json.dumps(durations, ensure_ascii=False, indent=1) + '\n').encode('utf-8'))
    return durations


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('lines', nargs='?')
    ap.add_argument('out_dir', nargs='?')
    mode = ap.add_mutually_exclusive_group()
    mode.add_argument('--list-voices', action='store_true', help='List v4 voices (public without a key; includes your clones with a key).')
    mode.add_argument('--check-key', action='store_true', help='Check for a configured API key without making a request.')
    ap.add_argument('--voice', default=os.environ.get('VIENEU_VOICE'), help='Voice id; defaults to VIENEU_VOICE or the service default.')
    ap.add_argument('--speed', type=float, default=1.0)
    ap.add_argument('--timeout', type=float, default=120, help='HTTP timeout in seconds (default 120).')
    ap.add_argument('--refresh', action='store_true', help='Ignore cache and synthesize again (spends tokens).')
    args = ap.parse_args(argv)
    if not math.isfinite(args.timeout) or args.timeout <= 0:
        ap.error('--timeout must be a positive finite number.')
    try:
        if args.check_key:
            if not configured_api_key():
                raise VieNeuError('VIENEU_API_KEY is not set. Add it to the repository .env or set it in the current shell.')
            print('VieNeu API key is configured locally.')
            return 0
        if args.list_voices:
            data = json.loads(request('voices?engine=v4', configured_api_key(), args.timeout))
            print(json.dumps(data, ensure_ascii=False, indent=2))
            return 0
        if not args.lines or not args.out_dir:
            ap.error('provide lines.json and out_dir, or use --list-voices or --check-key.')
        lines = load_lines(args.lines, args.voice, args.speed)
        require_audio_packages()  # fail before a billable call
        synthesize(lines, args.out_dir, timeout=args.timeout, refresh=args.refresh)
        return 0
    except VieNeuError as e:
        print(f'tts_vieneu.py: {e}', file=sys.stderr)
        return e.exit_code
    except (OSError, ValueError) as e:
        # Only the error class is logged: input files may contain sensitive material.
        print(f'tts_vieneu.py: Cannot read/write files or parse JSON ({type(e).__name__}). Check the paths and lines.json.', file=sys.stderr)
        return 1


if __name__ == '__main__':
    # UTF-8 also works when stdout is redirected on Windows.
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, 'reconfigure'):
            stream.reconfigure(encoding='utf-8')
    sys.exit(main())
