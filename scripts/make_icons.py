"""앱·트레이·메뉴 막대 아이콘을 만든다. 모양을 바꿀 때만 실행: python3 scripts/make_icons.py"""
from pathlib import Path

from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parent.parent / "resources"


def draw(size: int, frame: str, dot: str, background: str | None) -> Image.Image:
    s = max(16 * 16, size)  # 크게 그린 뒤 줄여야 가장자리가 매끈하다
    img = Image.new("RGBA", (s, s))
    d = ImageDraw.Draw(img)
    u = s / 16
    if background:
        d.rounded_rectangle((0, 0, s - 1, s - 1), 3.5 * u, fill=background)
    w = int(1.7 * u)
    a, b, arm = 2.5 * u, 13.5 * u, 3.5 * u
    for x, sx in ((a, 1), (b, -1)):
        for y, sy in ((a, 1), (b, -1)):
            for ex, ey in ((x + sx * arm, y), (x, y + sy * arm)):
                x0, x1 = sorted((x, ex))
                y0, y1 = sorted((y, ey))
                d.rounded_rectangle((x0 - w / 2, y0 - w / 2, x1 + w / 2, y1 + w / 2), w / 2, fill=frame)
    d.ellipse((5.7 * u, 5.7 * u, 10.3 * u, 10.3 * u), fill=dot)
    return img.resize((size, size), Image.LANCZOS)


OUT.mkdir(exist_ok=True)
for scale, suffix in ((1, ""), (1.5, "@1.5x"), (2, "@2x")):
    draw(int(16 * scale), "white", "#ffd23f", "#4b2a8c").save(OUT / f"tray{suffix}.png")
for scale, suffix in ((1, ""), (2, "@2x")):
    # Mac 메뉴 막대는 검은색+투명 그림을 밝은/어두운 배경에 맞춰 자동으로 바꿔 준다
    draw(16 * scale, "black", "black", None).save(OUT / f"trayTemplate{suffix}.png")

# 설치 파일용 앱 아이콘. electron-builder가 이 그림으로 .ico와 .icns를 만든다.
BUILD = OUT.parent / "build"
BUILD.mkdir(exist_ok=True)
big = Image.new("RGBA", (1024, 1024))
big.paste(draw(824, "white", "#ffd23f", "#4b2a8c"), (100, 100))
big.save(BUILD / "icon.png")
