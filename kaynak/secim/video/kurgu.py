# Ana sayfanın arka plan videosu (Eleman/sistem/secim/uretim.mp4.gz) bu kurguyla yapıldı. Ham klipler depoda yok
# (Pexels'ten indirilmiş tekstil üretimi videoları; Pexels lisansı: ücretsiz kullanım, atıf gerekmez).
# Yeniden yapmak için: klipleri H klasörüne koy, betiği çalıştır, sonra  python3 kaynak/secim/derle.py --video uretim.mp4
# Bölüm adları ve süreleri (bolum.json) ile her çeyrek saniyenin ortalama rengi secim.js'teki BOLUM ve VRENK'tir.
import subprocess, json
H = '/home/claude/el/video/ham/'
# (dosya, başlangıç, süre, bölüm)
SEG = [('K.mp4', 2.5, 2.5, 'KUMAŞ'), ('P.mp4', .8, 2.5, 'PLOTTER'), ('J.mp4', 8.6, 2.5, 'KALIP'),
       ('I4k.mp4', 6.0, 2.8, 'KESİM'), ('T.mp4', 5.0, 2.4, 'KESİM'), ('N.mp4', 1.2, 2.4, 'DİKİM'),
       ('G.mp4', 1.8, 2.4, 'DİKİM'), ('V.mp4', 2.5, 2.5, 'DİKİM'), ('R.mp4', 3.5, 2.4, 'DİKİM'),
       ('Q.mp4', 4.5, 2.5, 'ÜRETİM'), ('M.mp4', 4.0, 2.6, 'KALİTE KONTROL'), ('S.mp4', 1.0, 2.2, 'KALİTE KONTROL'),
       ('U.mp4', 2.0, 2.4, 'PAKETLEME')]
F = .4
girdi, filt = [], []
tum = SEG + [(SEG[0][0], SEG[0][1], F, SEG[0][3])]   # döngü için ilk planın başı
for i, (f, s, d, _) in enumerate(tum):
    girdi += ['-ss', str(s), '-t', str(d + .05), '-i', H + f]
    filt.append(f'[{i}:v]fps=25,scale=1280:720:force_original_aspect_ratio=increase:flags=lanczos,crop=1280:720,setsar=1,eq=saturation=0.9,format=yuv420p,trim=duration={d},setpts=PTS-STARTPTS[v{i}]')
ofs, t, son = [], 0, 'v0'
for i in range(1, len(tum)):
    t += tum[i - 1][2] - (F if i > 1 else 0)
    o = t - F
    ofs.append(o)
    filt.append(f'[{son}][v{i}]xfade=transition=fade:duration={F}:offset={o:.3f}[x{i}]')
    son = f'x{i}'
toplam = sum(d for _, _, d, _ in tum) - F * (len(tum) - 1)
filt.append(f'[{son}]trim=start={F}:end={toplam:.3f},setpts=PTS-STARTPTS[son]')
cmd = ['ffmpeg', '-v', 'error', '-y', *girdi, '-filter_complex', ';'.join(filt), '-map', '[son]', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '24',
       '-profile:v', 'high', '-g', '25', '-keyint_min', '25', '-sc_threshold', '0', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an',
       '/home/claude/el/video/cikti/uretim.mp4']
subprocess.run(cmd, check=True)
# bölüm zamanları (son videoda): her geçişin ortasında etiket değişir
bolum, onceki = [], None
for i, (f, s, d, ad) in enumerate(SEG):
    bas = 0 if i == 0 else ofs[i - 1] + F / 2 - F
    if ad != onceki: bolum.append([round(max(0, bas), 2), ad]); onceki = ad
json.dump({'sure': round(toplam - F, 3), 'bolum': bolum}, open('/home/claude/el/video/cikti/bolum.json', 'w'), ensure_ascii=False)
print('süre', round(toplam - F, 2), bolum)
