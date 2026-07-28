"""Скачивает woff2 (только кириллица + латиница) и генерит локальный fonts.css.

Запускать вручную при смене шрифтов: python scripts/fetch-fonts.py
Результат коммитится, в рантайме сеть не нужна.
"""
import os, re, urllib.request

URL = ("https://fonts.googleapis.com/css2"
       "?family=Comfortaa:wght@700"
       "&family=Nunito:wght@400;600;700"
       "&family=Caveat:wght@400;600"
       "&display=swap")
UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36")

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# Не public/: из src/styles Vite сам подставит base и хэши при сборке,
# иначе на GitHub Pages в подпапке шрифты отвалятся.
FONT_DIR = os.path.join(ROOT, "src", "styles", "fonts")
os.makedirs(FONT_DIR, exist_ok=True)


def get(url, binary=False):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req) as r:
        data = r.read()
    return data if binary else data.decode("utf-8")


css = get(URL)
blocks = re.findall(r"/\*\s*([\w\-\[\]]+)\s*\*/\s*(@font-face\s*\{.*?\})", css, re.S)

wanted = {"cyrillic", "cyrillic-ext", "latin", "latin-ext"}
out = []
seen = set()

for subset, block in blocks:
    if subset not in wanted:
        continue
    fam = re.search(r"font-family:\s*'([^']+)'", block).group(1)
    # У вариативных шрифтов Google отдаёт диапазон («400 700»). Если срезать
    # его до первого числа, браузер не найдёт жирного начертания и нарисует
    # уродливый синтетический полужирный.
    weight = re.search(r"font-weight:\s*([\d ]+?);", block).group(1).strip()
    style = re.search(r"font-style:\s*(\w+)", block).group(1)
    url = re.search(r"url\((https://[^)]+\.woff2)\)", block).group(1)
    rng = re.search(r"unicode-range:\s*([^;]+);", block).group(1).strip()

    name = f"{fam.lower().replace(' ', '-')}-{weight}-{subset}.woff2"
    path = os.path.join(FONT_DIR, name)
    if name not in seen:
        if not os.path.exists(path):
            with open(path, "wb") as f:
                f.write(get(url, binary=True))
            print("saved", name)
        seen.add(name)

    out.append(
        "@font-face {\n"
        f"  font-family: '{fam}';\n"
        f"  font-style: {style};\n"
        f"  font-weight: {weight};\n"
        "  font-display: swap;\n"
        f"  src: url('./fonts/{name}') format('woff2');\n"
        f"  unicode-range: {rng};\n"
        "}\n"
    )

css_path = os.path.join(ROOT, "src", "styles", "fonts.css")
os.makedirs(os.path.dirname(css_path), exist_ok=True)
with open(css_path, "w", encoding="utf-8") as f:
    f.write("/* Сгенерировано scripts/fetch-fonts.py — руками не править */\n\n")
    f.write("\n".join(out))

total = sum(os.path.getsize(os.path.join(FONT_DIR, n)) for n in seen)
print(f"files: {len(seen)}, total: {round(total/1024)} KB")
