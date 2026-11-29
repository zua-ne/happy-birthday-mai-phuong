import sys, json, numpy as np, librosa
wav, timing = sys.argv[1], sys.argv[2]
y, sr = librosa.load(wav, sr=22050)
T = json.load(open(timing))
ok = 0; rows = []
for t, name, dur in T["notes"]:
    a = int((t + 0.25 * dur) * sr); b = int((t + 0.8 * dur) * sr)
    seg = y[a:b]
    f0, vf, vp = librosa.pyin(seg, fmin=150, fmax=900, sr=sr, frame_length=2048)
    v = f0[~np.isnan(f0)]
    target = librosa.note_to_hz(name)
    if len(v) == 0:
        rows.append(f"{t:6.2f} {name:3s} target {target:6.1f}  UNVOICED"); continue
    med = np.median(v)
    cents = 1200 * np.log2(med / target)
    # allow octave errors from pitch tracker to be flagged separately
    good = abs(cents) < 35
    ok += good
    rows.append(f"{t:6.2f} {name:3s} target {target:6.1f} got {med:6.1f} ({cents:+5.0f} c) voiced {len(v)}/{len(f0)} {'OK' if good else 'XX'}")
print("\n".join(rows))
print(f"{ok}/{len(T['notes'])} notes within 35 cents")
