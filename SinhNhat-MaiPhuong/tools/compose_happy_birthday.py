"""Turn the sound from the video into a Happy Birthday melody.
Lead voice = short samples cut from the video audio, pitch-shifted (librosa phase-vocoder
+ resampling) to each melody note, then sharpened by a comb resonator tuned to that note
so the noisy rumble carries a clear pitch. Percussion is also cut from the source.
Only a quiet sine bass / triangle pad is synthesized as background."""
import sys, json, numpy as np, librosa, soundfile as sf, scipy.signal as sg

src, outdir = sys.argv[1], sys.argv[2]
SR = 44100
y, _ = librosa.load(src, sr=SR, mono=True)

# ---------- 1. light clean-up (keep the character) ----------
b, a = sg.butter(4, 55 / (SR / 2), 'high'); y = sg.filtfilt(b, a, y)
b, a = sg.butter(4, 11000 / (SR / 2), 'low'); y = sg.filtfilt(b, a, y)
D = librosa.stft(y, n_fft=2048, hop_length=512)
M, P = np.abs(D), np.angle(D)
noise = np.percentile(M, 12, axis=1, keepdims=True)
Mc = np.maximum(M - 0.7 * noise, 0.12 * M)          # gentle spectral subtraction
y = librosa.istft(Mc * np.exp(1j * P), hop_length=512, length=len(y))
y = y / np.abs(y).max() * 0.9
sf.write(f"{outdir}/cleaned.wav", y, SR)

BASE_F0 = 98.0   # measured dominant periodicity of the source rumble (~97-98 Hz)

# ---------- 2. sample bank (grains with strongest periodicity / breath peaks) ----------
GRAIN_T = [1.44, 4.98, 6.21, 8.12, 10.34, 12.29, 2.25, 6.55]
GL = 1.4
grains = [y[int(t * SR):int((t + GL) * SR)].copy() for t in GRAIN_T]


def env(n, att=0.012, rel=0.14):
    e = np.ones(n); A = max(1, int(att * SR)); R = max(1, min(int(rel * SR), n // 2))
    e[:A] = np.linspace(0, 1, A); e[-R:] = np.linspace(1, 0, R) ** 1.5
    return e


def comb(x, f0, g=0.94):
    """IIR feedback comb y[n] = x[n] + g*y[n-d], 4x oversampled for accurate tuning."""
    up = 4
    xu = sg.resample_poly(x, up, 1)
    d = int(round(SR * up / f0))
    a = np.zeros(d + 1); a[0] = 1; a[d] = -g
    yu = sg.lfilter([1 - g], a, xu)
    yu = sg.lfilter([1, -0.5], [1], yu)
    return sg.resample_poly(yu, 1, up)[:len(x)]


_ps_cache = {}


def note_sample(midi, dur, k):
    f0 = librosa.midi_to_hz(midi)
    semis = 12 * np.log2(f0 / BASE_F0)
    key = (midi, k % len(grains))
    if key not in _ps_cache:
        g = grains[k % len(grains)]
        _ps_cache[key] = librosa.effects.pitch_shift(g, sr=SR, n_steps=semis, res_type='soxr_hq')
    s = _ps_cache[key]
    n = min(int((dur + 0.12) * SR), len(s))
    s = s[:n]
    t1 = comb(s, f0, 0.95)
    t2 = comb(s, f0 * 2, 0.9)
    nm = lambda v: v / (np.abs(v).max() + 1e-9)
    mix = 0.40 * nm(s) + 0.75 * nm(t1) + 0.2 * nm(t2)
    return mix * env(n)


# ---------- 3. melody (C major, 3/4, 100 BPM) ----------
BPM = 100; BEAT = 60 / BPM
N = librosa.note_to_midi
MELODY = [("G3", .75), ("G3", .25), ("A3", 1), ("G3", 1), ("C4", 1), ("B3", 2),
          ("G3", .75), ("G3", .25), ("A3", 1), ("G3", 1), ("D4", 1), ("C4", 2),
          ("G3", .75), ("G3", .25), ("G4", 1), ("E4", 1), ("C4", 1), ("B3", 1), ("A3", 2),
          ("F4", .75), ("F4", .25), ("E4", 1), ("C4", 1), ("D4", 1), ("C4", 3)]
CHORDS = [None, ["C3", "E3", "G3"], ["G2", "B2", "D3"], ["G2", "B2", "F3"], ["C3", "E3", "G3"],
          ["C3", "E3", "A#3"], ["F2", "A2", "C3"], None, ["C3", "E3", "G3"]]
BASS = [None, "C2", "G1", "G1", "C2", "C2", "F1", None, "C2"]


def place(buf, x, t, gain=1.0):
    i = int(t * SR)
    if i >= len(buf): return
    if i + len(x) > len(buf): x = x[:len(buf) - i]
    buf[i:i + len(x)] += gain * x


def synth_tri(f, dur, amp):
    t = np.arange(int(dur * SR)) / SR
    x = sg.sawtooth(2 * np.pi * f * t, 0.5)
    x = sg.lfilter(*sg.butter(2, 1800 / (SR / 2)), x)
    e = np.minimum(1, t / 0.25) * np.exp(-t * 0.8)
    return amp * x * e * env(len(t), 0.01, 0.2)


def synth_sine(f, dur, amp):
    t = np.arange(int(dur * SR)) / SR
    return amp * np.sin(2 * np.pi * f * t) * np.exp(-t * 2.2) * env(len(t), 0.005, 0.1)


# percussion made from the source
ks = sg.filtfilt(*sg.butter(4, 160 / (SR / 2)), y[int(5.0 * SR):int(5.25 * SR)])
kick = librosa.effects.pitch_shift(ks, sr=SR, n_steps=-5) * np.exp(-np.arange(len(ks)) / SR * 18)
kick /= np.abs(kick).max()
hs = sg.filtfilt(*sg.butter(4, 3500 / (SR / 2), 'high'), y[int(2.3 * SR):int(2.36 * SR)])
hat = hs * np.exp(-np.arange(len(hs)) / SR * 70); hat /= np.abs(hat).max()

NOTE_LOG = []


def render_pass(t_abs, harmony=False, groove=False):
    lead = np.zeros(int(18 * SR)); bg = np.zeros_like(lead)
    t = 0.0; k = 0
    for name, beats in MELODY:
        m = N(name)
        dur = beats * BEAT
        place(lead, note_sample(m, dur * 0.96, k), t)
        NOTE_LOG.append((round(t_abs + t, 3), name, round(dur, 3)))
        if harmony and beats >= 1:
            place(lead, note_sample(m - 12, dur * 0.96, k + 3), t, 0.3)
        t += dur; k += 1
    total = t
    for bar in range(1, 9):
        bt = BEAT * (1 + (bar - 1) * 3)
        if bar == 7:
            parts = [(["F2", "A2", "C3"], 0, 2), (["G2", "B2", "D3"], 2, 1)]
            bass = [("F1", 0), ("G1", 2)]
        else:
            parts = [(CHORDS[bar], 0, 3)]; bass = [(BASS[bar], 0)]
        for ch, off, ln in parts:
            for nn in ch:
                place(bg, synth_tri(librosa.note_to_hz(nn) * 2, ln * BEAT, 0.05), bt + off * BEAT)
        for bn, off in bass:
            place(bg, synth_sine(librosa.note_to_hz(bn) * 2, BEAT * 1.5, 0.22), bt + off * BEAT)
        if groove:
            for b_ in range(3):
                if bar == 8 and b_ > 0: break
                if b_ == 0: place(bg, kick, bt, 0.35)
                else: place(bg, hat, bt + b_ * BEAT, 0.12)
    n = int((total + 1.2) * SR)
    return lead[:n], bg[:n], total


# ---------- 4. arrangement ----------
intro_len = 2.6
intro = y[int(0.35 * SR):int((0.35 + intro_len) * SR)].copy()
fo = int(0.5 * SR)
intro *= np.linspace(0.2, 1, len(intro)) ** 0.5 * np.concatenate([np.ones(len(intro) - fo), np.linspace(1, 0, fo)])

p1 = intro_len
l1, b1, T1 = render_pass(p1, False, False)
p2 = p1 + T1 + 0.3
l2, b2, T2 = render_pass(p2, True, True)
tail = y[int(10.6 * SR):int(12.4 * SR)].copy(); tail *= np.linspace(1, 0, len(tail)) ** 1.2

end = p2 + T2 + 0.4
out = np.zeros(int((end + 2.2) * SR)); lead_only = np.zeros_like(out)
place(out, intro, 0, 0.55)
place(out, l1, p1, 0.85); place(lead_only, l1, p1); place(out, b1, p1, 0.8)
place(out, l2, p2, 0.85); place(lead_only, l2, p2); place(out, b2, p2, 1.0)
place(out, tail, end, 0.45)

out = out / np.abs(out).max()
out = np.tanh(out * 1.6) / np.tanh(1.6)
target_rms = 10 ** (-17 / 20)
out *= min(target_rms / np.sqrt((out ** 2).mean()), 0.89 / np.abs(out).max())
fade = int(0.04 * SR); out[:fade] *= np.linspace(0, 1, fade); out[-fade:] *= np.linspace(1, 0, fade)
sf.write(f"{outdir}/happy_birthday_mix.wav", out, SR)
sf.write(f"{outdir}/lead_only.wav", lead_only / np.abs(lead_only).max() * 0.9, SR)
json.dump({"intro": intro_len, "pass1": [p1, p1 + T1], "pass2": [p2, p2 + T2],
           "total": len(out) / SR, "beat": BEAT, "notes": NOTE_LOG}, open(f"{outdir}/timing.json", "w"))
print("done", round(len(out) / SR, 2), "s peak", round(float(np.abs(out).max()), 3),
      "rms dB", round(float(20 * np.log10(np.sqrt((out ** 2).mean()))), 1))
