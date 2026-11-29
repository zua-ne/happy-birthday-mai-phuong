import sys, numpy as np, librosa
y, sr = librosa.load(sys.argv[1], sr=44100, mono=True)
print("dur", len(y)/sr, "peak", np.abs(y).max(), "rms", np.sqrt((y**2).mean()))
hop=512
rms = librosa.feature.rms(y=y, hop_length=hop)[0]
t = librosa.times_like(rms, sr=sr, hop_length=hop)
# print envelope every 0.1s
step = int(0.1*sr/hop)
line=[]
for i in range(0,len(rms),step):
    db = 20*np.log10(rms[i:i+step].max()+1e-9)
    line.append(f"{t[i]:.1f}:{db:.0f}")
print(" ".join(line))
on = librosa.onset.onset_detect(y=y, sr=sr, hop_length=hop, units='time', backtrack=True)
print("onsets", np.round(on,2).tolist())
f0, vf, vp = librosa.pyin(y, fmin=60, fmax=1500, sr=sr, hop_length=hop)
for i in range(0,len(f0),step):
    seg=f0[i:i+step]; v=seg[~np.isnan(seg)]
    if len(v): print(f"{t[i]:.1f}s f0~{np.median(v):.0f}Hz ({librosa.hz_to_note(np.median(v))}) voiced {len(v)}/{len(seg)} prob {np.nanmean(vp[i:i+step]):.2f}")
cent = librosa.feature.spectral_centroid(y=y, sr=sr, hop_length=hop)[0]
flat = librosa.feature.spectral_flatness(y=y, hop_length=hop)[0]
zcr = librosa.feature.zero_crossing_rate(y, hop_length=hop)[0]
for i in range(0,len(cent),step*5):
    print(f"{t[i]:.1f}s centroid {np.mean(cent[i:i+step*5]):.0f} flat {np.mean(flat[i:i+step*5]):.3f} zcr {np.mean(zcr[i:i+step*5]):.3f}")
