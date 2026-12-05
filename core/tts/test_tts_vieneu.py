"""Offline contract tests; no API key, paid requests or Whisper model required."""

from contextlib import redirect_stderr, redirect_stdout
import io
import json
from pathlib import Path
import tempfile
import unicodedata
import unittest
from unittest.mock import patch
from urllib.error import HTTPError, URLError
import wave

import numpy as np
import soundfile as sf

import asr_check
import tts_vieneu as tts


def sample_wav(sr=24000, channels=1, silence=False):
    t = np.arange(sr // 2) / sr
    y = np.sin(2 * np.pi * 220 * t) * .2
    y[:int(sr * .1)] = 0
    y[-int(sr * .1):] = 0
    if silence:
        y[:] = 0
    if channels == 2:
        y = np.column_stack((y, y * .5))
    buf = io.BytesIO()
    sf.write(buf, y, sr, format='WAV', subtype='PCM_16')
    return buf.getvalue()


class VieNeuTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory(prefix='lemo-vieneu-test-')
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.env_file = self.root / '.env'
        self.enterContext(patch.object(tts, 'ENV_FILE', self.env_file))
        self.out = self.root / 'voices'
        self.script = self.root / 'lines.json'
        self.script.write_text(json.dumps([
            {'id': 'intro', 'text': 'Xin chào!'},
            {'id': 'next', 'text': 'Đây là tiếng Việt.'},
        ], ensure_ascii=False), encoding='utf-8')
        self.stdout = io.StringIO()
        self.stderr = io.StringIO()
        self.enterContext(redirect_stdout(self.stdout))
        self.enterContext(redirect_stderr(self.stderr))

    def lines(self):
        return tts.load_lines(self.script, 'Ngọc Lan', 1.0)

    def test_payload_sends_spoken_text_and_voice(self):
        p = tts.speech_payload({'text': '3 bước', 'say': 'ba bước', 'voice': 'clone_example', 'speed': .8}, 'Ngọc Lan', 1.0)
        self.assertEqual(p['input'], 'ba bước')
        self.assertEqual(p['voice'], 'clone_example')
        self.assertEqual(p['speed'], .8)
        self.assertEqual(p['model'], 'vieneu-v4')
        self.assertEqual(p['sample_rate'], 24000)
        self.assertEqual(p['response_format'], 'wav')
        self.assertFalse(p['aiRefine'])
        self.assertFalse(p['applyPronunciation'])

    def test_voice_can_be_omitted_for_service_default(self):
        self.assertNotIn('voice', tts.speech_payload({'text': 'Xin chào'}, None, 1))

    def test_invalid_scripts_fail_before_any_network_call(self):
        scripts = [
            [], {}, [{'id': 'x', 'text': '   '}],
            [{'id': '../escape', 'text': 'a'}],
            [{'id': 'CON', 'text': 'a'}],
            [{'id': 'x', 'text': 'a'}, {'id': 'X', 'text': 'b'}],
            [{'id': 1, 'text': 'a'}, {'id': '1', 'text': 'b'}],
            [{'id': True, 'text': 'a'}],
            [{'id': 'good', 'text': 'a'}, {'id': 'bad', 'text': 'b', 'speed': 0}],
            [{'id': 'x', 'text': 'a' * 50001}],
        ]
        with patch.object(tts, 'request') as call:
            for value in scripts:
                with self.subTest(value=str(value)[:100]):
                    self.script.write_text(json.dumps(value), encoding='utf-8')
                    self.assertEqual(tts.main([str(self.script), str(self.out)]), 1)
            call.assert_not_called()

    def test_invalid_speeds_and_unsupported_fields(self):
        for speed in (True, '1.0', 0, 4, float('nan'), float('inf')):
            with self.subTest(speed=speed), self.assertRaises(tts.VieNeuError):
                tts.speech_payload({'text': 'Xin chào', 'speed': speed}, None, 1)
        for field in ('rate', 'pitch', 'emotion', 'style', 'instructions'):
            with self.subTest(field=field), self.assertRaises(tts.VieNeuError):
                tts.speech_payload({'text': 'Xin chào', field: 'value'}, None, 1)

    def test_full_run_produces_compatible_wavs_and_reuses_cache_without_key(self):
        with patch.object(tts, 'request', return_value=sample_wav()) as call:
            durations = tts.synthesize(self.lines(), self.out, 'test-secret', 10)
            self.assertEqual(call.call_count, 2)
            call.reset_mock()
            self.assertEqual(tts.synthesize(self.lines(), self.out, '', 10), durations)
            call.assert_not_called()
        self.assertEqual(json.loads((self.out / 'dur.json').read_text()), durations)
        with wave.open(str(self.out / 'intro.wav')) as audio:
            self.assertEqual((audio.getframerate(), audio.getnchannels(), audio.getsampwidth()), (24000, 1, 2))
            self.assertAlmostEqual(audio.getnframes() / 24000, durations['intro'], places=3)
            self.assertLess(audio.getnframes(), 12000)
        self.assertEqual(len(list((self.out / '.cache' / 'vieneu').glob('*.wav'))), 2)
        self.assertFalse(list(self.out.rglob('*.part')))
        self.assertNotIn('test-secret', self.stdout.getvalue())

    def test_voice_text_speed_and_say_each_invalidate_cache(self):
        lines = self.lines()[:1]
        with patch.object(tts, 'request', return_value=sample_wav()) as call:
            tts.synthesize(lines, self.out, 'test-secret', 10)
            for change in ({'voice': 'clone_example'}, {'speed': .9}, {'input': 'Nội dung mới'}):
                changed = [(lines[0][0], dict(lines[0][1], **change))]
                tts.synthesize(changed, self.out, 'test-secret', 10)
            tts.synthesize(lines, self.out, 'test-secret', 10, refresh=True)
            self.assertEqual(call.call_count, 5)

    def test_resample_and_downmix(self):
        y, sr = tts.decode_wav(sample_wav(48000, 2))
        raw, duration = tts.render_wav(y, sr)
        with wave.open(io.BytesIO(raw)) as audio:
            self.assertEqual((audio.getframerate(), audio.getnchannels(), audio.getsampwidth()), (24000, 1, 2))
            self.assertAlmostEqual(audio.getnframes() / 24000, duration, places=3)

    def test_rejects_invalid_truncated_and_silent_wavs(self):
        for raw in (b'not audio', b'{"error":"failed"}', sample_wav()[:-100], sample_wav(silence=True)):
            with self.subTest(size=len(raw)), self.assertRaises(tts.VieNeuError):
                tts.decode_wav(raw)
        with patch.object(tts, 'request', return_value=b'not audio') as call:
            with self.assertRaises(tts.VieNeuError):
                tts.synthesize(self.lines(), self.out, 'test-secret', 10)
            call.assert_called_once()
            self.assertFalse((self.out / 'dur.json').exists())
            self.assertFalse(list(self.out.rglob('*.wav')))

    def test_damaged_cache_does_not_silently_spend_tokens(self):
        lines = self.lines()[:1]
        with patch.object(tts, 'request', return_value=sample_wav()) as call:
            tts.synthesize(lines, self.out, 'test-secret', 10)
            cache = next((self.out / '.cache' / 'vieneu').glob('*.wav'))
            cache.write_bytes(b'damaged')
            call.reset_mock()
            with self.assertRaisesRegex(tts.VieNeuError, '--refresh'):
                tts.synthesize(lines, self.out, 'test-secret', 10)
            call.assert_not_called()
            tts.synthesize(lines, self.out, 'test-secret', 10, refresh=True)
            call.assert_called_once()

    def test_partial_failure_can_resume_using_completed_cache(self):
        with patch.object(tts, 'request', side_effect=[sample_wav(), tts.VieNeuError('network failure', 2)]):
            with self.assertRaises(tts.VieNeuError):
                tts.synthesize(self.lines(), self.out, 'test-secret', 10)
        self.assertTrue((self.out / 'intro.wav').exists())
        self.assertFalse((self.out / 'dur.json').exists())
        with patch.object(tts, 'request', return_value=sample_wav()) as call:
            tts.synthesize(self.lines(), self.out, 'test-secret', 10)
            call.assert_called_once()

    def test_missing_key_fails_without_request_or_stale_manifest(self):
        self.out.mkdir()
        (self.out / 'dur.json').write_text('{"old":1}')
        with patch.dict('os.environ', {}, clear=True), patch.object(tts.sys.stdin, 'isatty', return_value=False), patch.object(tts.getpass, 'getpass') as prompt, patch.object(tts, 'request') as call:
            self.assertEqual(tts.main([str(self.script), str(self.out)]), 1)
            call.assert_not_called()
            prompt.assert_not_called()
            self.assertFalse((self.out / 'dur.json').exists())

    def test_interactive_missing_key_prompts_once_and_keeps_key_out_of_output(self):
        with patch.dict('os.environ', {}, clear=True), patch.object(tts.sys.stdin, 'isatty', return_value=True), patch.object(tts.getpass, 'getpass', return_value='  test-secret  ') as prompt, patch.object(tts, 'request', return_value=sample_wav()) as call:
            self.assertEqual(tts.main([str(self.script), str(self.out)]), 0)
            prompt.assert_called_once()
            self.assertEqual(call.call_count, 2)
            self.assertTrue(all(c.args[1] == 'test-secret' for c in call.call_args_list))
            self.assertNotIn('VIENEU_API_KEY', tts.os.environ)
            self.assertNotIn('test-secret', self.stdout.getvalue() + self.stderr.getvalue())
            prompt.reset_mock()
            call.reset_mock()
            # A complete cache needs neither credentials nor a prompt.
            self.assertEqual(tts.main([str(self.script), str(self.out)]), 0)
            prompt.assert_not_called()
            call.assert_not_called()

    def test_cancelled_empty_or_unhidden_key_entry_never_synthesizes(self):
        for value in ('', '   ', EOFError(), KeyboardInterrupt(), tts.getpass.GetPassWarning('Cannot hide input')):
            with self.subTest(value=type(value).__name__), patch.dict('os.environ', {}, clear=True), patch.object(tts.sys.stdin, 'isatty', return_value=True), patch.object(tts.getpass, 'getpass') as prompt, patch.object(tts, 'request') as call:
                if isinstance(value, BaseException):
                    prompt.side_effect = value
                else:
                    prompt.return_value = value
                self.assertEqual(tts.main([str(self.script), str(self.out)]), 1)
                call.assert_not_called()

    def test_environment_key_skips_interactive_prompt(self):
        self.env_file.write_text('VIENEU_API_KEY=file-secret\n', encoding='utf-8')
        with patch.dict('os.environ', {'VIENEU_API_KEY': 'test-secret'}, clear=True), patch.object(tts.getpass, 'getpass') as prompt, patch.object(tts, 'request', return_value=sample_wav()) as call:
            self.assertEqual(tts.main([str(self.script), str(self.out)]), 0)
            self.assertEqual(call.call_count, 2)
            self.assertTrue(all(c.args[1] == 'test-secret' for c in call.call_args_list))
            prompt.assert_not_called()

    def test_dotenv_key_allows_narration_in_noninteractive_mode(self):
        self.env_file.write_text('# VieNeu\nVIENEU_API_KEY = "file-secret"\n', encoding='utf-8-sig')
        with patch.dict('os.environ', {}, clear=True), patch.object(tts.sys.stdin, 'isatty', return_value=False), patch.object(tts.getpass, 'getpass') as prompt, patch.object(tts, 'request', return_value=sample_wav()) as call:
            self.assertEqual(tts.main([str(self.script), str(self.out)]), 0)
            self.assertEqual(call.call_count, 2)
            self.assertTrue(all(c.args[1] == 'file-secret' for c in call.call_args_list))
            prompt.assert_not_called()
            self.assertNotIn('VIENEU_API_KEY', tts.os.environ)
            self.assertNotIn('file-secret', self.stdout.getvalue() + self.stderr.getvalue())

    def test_check_key_reports_configuration_without_requests_or_prompt(self):
        with patch.dict('os.environ', {}, clear=True), patch.object(tts.getpass, 'getpass') as prompt, patch.object(tts, 'request') as call:
            self.env_file.write_text('VIENEU_API_KEY=\n', encoding='utf-8')
            self.assertEqual(tts.main(['--check-key']), 1)
            self.env_file.write_text('VIENEU_API_KEY=file-secret\n', encoding='utf-8')
            self.assertEqual(tts.main(['--check-key']), 0)
            call.assert_not_called()
            prompt.assert_not_called()
            self.assertNotIn('file-secret', self.stdout.getvalue() + self.stderr.getvalue())

    def test_public_voice_listing_needs_no_audio_packages_or_key(self):
        raw = json.dumps({'voices': [{'id': 'Ngọc Lan'}]}).encode()
        with patch.dict('os.environ', {}, clear=True), patch.object(tts, 'request', return_value=raw) as call:
            self.assertEqual(tts.main(['--list-voices']), 0)
            call.assert_called_once_with('voices?engine=v4', '', 120)
        self.assertIn('Ngọc Lan', self.stdout.getvalue())

    def test_import_failure_identifies_package_and_interpreter_before_api_call(self):
        original_import = tts.importlib.import_module
        for package, error in (('soundfile', ModuleNotFoundError("No module named '_cffi_backend'")),
                               ('soxr', ImportError('DLL load failed while importing soxr_ext')),
                               ('soxr', OSError('Native library could not be loaded'))):
            def failing_import(name):
                if name == package:
                    raise error
                return original_import(name)
            with self.subTest(package=package, error=type(error).__name__), patch.object(tts.importlib, 'import_module', side_effect=failing_import), patch.object(tts, 'request') as call:
                self.assertEqual(tts.main([str(self.script), str(self.out)]), 1)
                self.assertIn(f'Cannot import {package}', self.stderr.getvalue())
                self.assertIn(tts.sys.executable, self.stderr.getvalue())
                self.assertIn('--force-reinstall', self.stderr.getvalue())
                call.assert_not_called()

    def test_http_request_contract_and_no_credential_redirect(self):
        with patch.object(tts, 'build_opener') as opener:
            opener.return_value.open.return_value.__enter__.return_value.read.return_value = sample_wav()
            payload = self.lines()[0][1]
            tts.request('audio/speech', 'test-secret', 12, payload)
            req = opener.return_value.open.call_args.args[0]
            self.assertEqual(req.full_url, tts.BASE_URL + '/audio/speech')
            self.assertEqual(req.get_method(), 'POST')
            self.assertEqual(req.get_header('Authorization'), 'Bearer test-secret')
            self.assertEqual(json.loads(req.data), payload)
            self.assertEqual(opener.return_value.open.call_args.kwargs, {'timeout': 12})
            handler = opener.call_args.args[0]
            self.assertIsNone(handler.redirect_request(None, None, 302, '', {}, 'https://other.example'))

    def test_errors_are_redacted_and_synthesis_is_not_retried(self):
        for status, expected_code in ((400, 1), (401, 1), (403, 1), (429, 2), (503, 2)):
            error = HTTPError(tts.BASE_URL, status, 'test-secret', {'Retry-After': '15'}, io.BytesIO(b'test-secret'))
            with self.subTest(status=status), patch.object(tts, 'build_opener') as opener:
                opener.return_value.open.side_effect = error
                with self.assertRaises(tts.VieNeuError) as caught:
                    tts.request('audio/speech', 'test-secret', 10, self.lines()[0][1])
                self.assertEqual(caught.exception.exit_code, expected_code)
                self.assertNotIn('test-secret', str(caught.exception))
                opener.return_value.open.assert_called_once()
        with patch.object(tts, 'build_opener') as opener:
            opener.return_value.open.side_effect = URLError('test-secret')
            with self.assertRaisesRegex(tts.VieNeuError, 'may already have been billed') as caught:
                tts.request('audio/speech', 'test-secret', 10, self.lines()[0][1])
            self.assertEqual(caught.exception.exit_code, 2)
            self.assertNotIn('test-secret', str(caught.exception))
            opener.return_value.open.assert_called_once()


class VietnameseAsrTests(unittest.TestCase):
    def test_language_detection_and_existing_languages(self):
        for text, lang in [('Đây là tiếng Việt.', 'vi'), ('Một giọng thuyết minh tiếng Việt.', 'vi'),
                           ('Xin chào!', 'en'), ('Beyoncé visits a café.', 'en'),
                           ('Hello world', 'en'), ('这是一个中文句子。', 'zh'),
                           ('こんにちは、世界。', 'ja'), ('안녕하세요', 'ko')]:
            with self.subTest(text=text):
                self.assertEqual(asr_check.detect_lang([text]), lang)

    def test_vietnamese_comparison_preserves_tone_and_unicode(self):
        self.assertTrue(asr_check.compare('Xin CHÀO, Việt Nam!', unicodedata.normalize('NFD', 'xin chào Việt Nam'), 'vi')[0])
        self.assertFalse(asr_check.compare('má', 'mà', 'vi')[0])
        self.assertFalse(asr_check.compare('đỏ', 'đỡ', 'vi')[0])
        self.assertFalse(asr_check.compare('năm', 'nam', 'vi')[0])
        self.assertFalse(asr_check.compare('3 bước', 'ba bước', 'vi')[0])

    def test_existing_english_and_chinese_comparison(self):
        self.assertTrue(asr_check.compare('Forty-two birds!', '42 birds', 'en')[0])
        self.assertTrue(asr_check.compare('十九个人', '19个人', 'zh')[0])
        self.assertFalse(asr_check.compare('三只鸟', '五只鸟', 'zh')[0])


if __name__ == '__main__':
    unittest.main()
