"""Rewrite catalog.json with semantic categories and Russian titles."""

from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "public" / "images" / "eyes" / "catalog.json"

# Meaning-first taxonomy used by gallery + section placement
META: dict[str, dict] = {
    "eye-01": {"category": "pair", "role": "gallery", "title": "Парная работа в интерьере", "placement": "gallery"},
    "eye-02": {"category": "products", "role": "gallery", "title": "Полароид", "placement": "gallery"},
    "eye-03": {"category": "info", "role": "gallery", "title": "Каждый взгляд уникален", "placement": "info"},
    "eye-04": {"category": "individual", "role": "hero", "title": "Цветная радужка — макро", "placement": "gallery"},
    "eye-05": {"category": "info", "role": "gallery", "title": "Это про эмоции", "placement": "info"},
    "eye-06": {"category": "individual", "role": "gallery", "title": "Макропортрет взгляда", "placement": "gallery"},
    "eye-07": {"category": "products", "role": "gallery", "title": "3D-стикер с радужкой", "placement": "gallery"},
    "eye-08": {"category": "pair", "role": "hero", "title": "Парный портрет в рамке", "placement": "gallery"},
    "eye-09": {"category": "products", "role": "gallery", "title": "Стикер на телефон", "placement": "gallery"},
    "eye-10": {"category": "products", "role": "gallery", "title": "Кулон с радужкой", "placement": "gallery"},
    "eye-11": {"category": "info", "role": "gallery", "title": "Контактные линзы — можно ли снимать", "placement": "info"},
    "eye-12": {"category": "info", "role": "gallery", "title": "Когда линзы лучше снять", "placement": "info"},
    "eye-13": {"category": "pair", "role": "gallery", "title": "Две радужки — одна композиция", "placement": "gallery"},
    "eye-14": {"category": "individual", "role": "hero", "title": "Голубая радужка", "placement": "gallery"},
    "eye-15": {"category": "individual", "role": "gallery", "title": "Двухцветная радужка", "placement": "gallery"},
    "eye-16": {"category": "individual", "role": "gallery", "title": "Макро с бликом", "placement": "gallery"},
    "eye-17": {"category": "individual", "role": "gallery", "title": "Радужка в пейзаже", "placement": "gallery"},
    "eye-18": {"category": "individual", "role": "gallery", "title": "Текстура золотистой радужки", "placement": "gallery"},
    "eye-19": {"category": "info", "role": "gallery", "title": "Зачем мы фотографируем радужку", "placement": "info"},
    "eye-20": {"category": "individual", "role": "gallery", "title": "Космическая радужка", "placement": "gallery"},
    "eye-21": {"category": "individual", "role": "hero", "title": "Голубой макропортрет", "placement": "gallery"},
    "eye-22": {"category": "info", "role": "gallery", "title": "Варианты арт-обработки", "placement": "info"},
    "eye-23": {"category": "individual", "role": "gallery", "title": "Тёплая радужка", "placement": "gallery"},
    "eye-24": {"category": "info", "role": "gallery", "title": "Красота, которую не видно в зеркале", "placement": "info"},
    "eye-25": {"category": "pair", "role": "gallery", "title": "Парные голубые радужки", "placement": "gallery"},
    "eye-26": {"category": "kids", "role": "gallery", "title": "Фото для детей", "placement": "gallery"},
    "eye-27": {"category": "info", "role": "gallery", "title": "Нужно ли снимать линзы", "placement": "info"},
    "eye-28": {"category": "info", "role": "gallery", "title": "Форматы печати", "placement": "info"},
    "eye-29": {"category": "individual", "role": "gallery", "title": "Ореховая радужка", "placement": "gallery"},
    "eye-30": {"category": "family", "role": "gallery", "title": "Семейное фото радужек", "placement": "gallery"},
    "eye-31": {"category": "kids", "role": "gallery", "title": "Съёмка детей — важные условия", "placement": "info"},
    "eye-32": {"category": "pair", "role": "gallery", "title": "Парный полароид", "placement": "gallery"},
    "eye-33": {"category": "info", "role": "gallery", "title": "Личный символ", "placement": "info"},
    "eye-34": {"category": "products", "role": "gallery", "title": "Стикеры на смартфон", "placement": "gallery"},
    "eye-35": {"category": "info", "role": "gallery", "title": "Контактные линзы — кратко", "placement": "info"},
    "eye-36": {"category": "individual", "role": "gallery", "title": "Янтарная радужка", "placement": "gallery"},
    "eye-37": {"category": "products", "role": "gallery", "title": "Магниты и мини-принты", "placement": "gallery"},
    "eye-38": {"category": "info", "role": "gallery", "title": "Это красиво", "placement": "info"},
    "eye-39": {"category": "individual", "role": "gallery", "title": "Радужка над океаном", "placement": "gallery"},
    "eye-40": {"category": "individual", "role": "hero", "title": "Кинематографичный макрокадр", "placement": "gallery"},
}


def main() -> None:
    data = json.loads(CATALOG.read_text(encoding="utf-8"))
    out = []
    for item in data:
        meta = META[item["id"]]
        item = {**item, **meta}
        # Keep gallery active for photographic/product work; info still in catalog for Info section
        item["is_active"] = True
        out.append(item)

    # Sort: gallery photos by category priority then sort_order; keep numeric order within
    priority = {
        "individual": 1,
        "pair": 2,
        "family": 3,
        "kids": 4,
        "products": 5,
        "info": 6,
    }
    out.sort(key=lambda x: (priority.get(x["category"], 9), x["sort_order"]))
    for i, item in enumerate(out, start=1):
        item["sort_order"] = i

    CATALOG.write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    counts: dict[str, int] = {}
    for item in out:
        counts[item["category"]] = counts.get(item["category"], 0) + 1
    print("categories:", counts)
    print("info placed:", sum(1 for i in out if i.get("placement") == "info"))


if __name__ == "__main__":
    main()
