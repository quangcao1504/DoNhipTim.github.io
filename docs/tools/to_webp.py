import sys, os
from PIL import Image
d = sys.argv[1]; tot_in = tot_out = 0
for n in sorted(os.listdir(d)):
    if n.lower().endswith(".png") and n != "mascot-sheet.png":
        p = os.path.join(d, n); w = p[:-4] + ".webp"
        im = Image.open(p); im.save(w, "WEBP", quality=84, method=6)
        a, b = os.path.getsize(p), os.path.getsize(w); tot_in += a; tot_out += b
        print(f"{n}: {a//1024} KB -> {b//1024} KB")
print(f"TOTAL: {tot_in//1024} KB -> {tot_out//1024} KB ({100 - 100*tot_out//tot_in}% nhe hon)")
