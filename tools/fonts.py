# the headline font the site sends: Newsreader at the one weight the site sets it in, in two parts. the first has all that plain English needs,
# and a browser only fetches the second for other letters. the shapes are the ones in the full file, which the editor still uses.
# pip install fonttools brotli && python3 tools/fonts.py
import io, os
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

fonts = os.path.join(os.path.dirname(__file__), "../apps/web/static/fonts/")
full = TTFont(fonts + "newsreader-latin-opsz-normal.woff2")
cmap = set(full.getBestCmap())
near = (set(range(0x20, 0x7F)) | {0xA0, 0x2013, 0x2014, 0x2018, 0x2019, 0x201C, 0x201D, 0x2026}) & cmap
one = instancer.instantiateVariableFont(full, {"wght": 300})
one.flavor = None
buffer = io.BytesIO()
one.save(buffer)


def ranges(codes):
    runs = []
    for c in sorted(codes):
        if runs and runs[-1][1] == c - 1: runs[-1][1] = c
        else: runs.append([c, c])
    return ", ".join(f"U+{a:X}" if a == b else f"U+{a:X}-{b:X}" for a, b in runs)


for name, codes in (("newsreader-300", near), ("newsreader-300-more", cmap - near)):
    font = TTFont(io.BytesIO(buffer.getvalue()))
    options = subset.Options(layout_features=["*"], notdef_outline=True)
    cut = subset.Subsetter(options)
    cut.populate(unicodes=codes)
    cut.subset(font)
    font.flavor = "woff2"
    font.save(f"{fonts}{name}.woff2")
    print(name, os.path.getsize(f"{fonts}{name}.woff2"), "bytes. unicode-range:", ranges(codes))
