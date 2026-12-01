# -*- coding: utf-8 -*-
from pathlib import Path

from openpyxl import Workbook
from openpyxl.comments import Comment
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation

root = Path(__file__).resolve().parent
out = root / "Точка_взгляда_CMS.xlsx"

header_fill = PatternFill("solid", fgColor="16181D")
header_font = Font(name="Calibri", bold=True, color="E8EAEE", size=11)
section_fill = PatternFill("solid", fgColor="7B82B8")
section_font = Font(name="Calibri", bold=True, color="FFFFFF", size=13)
label_fill = PatternFill("solid", fgColor="2A2E38")
label_font = Font(name="Calibri", bold=True, color="C5CAD3", size=10)
hint_fill = PatternFill("solid", fgColor="F4F1EA")
hint_font = Font(name="Calibri", italic=True, color="5C6570", size=9)
required_fill = PatternFill("solid", fgColor="FFF3CD")
input_fill = PatternFill("solid", fgColor="FFFFFF")
soft_fill = PatternFill("solid", fgColor="EEF0F5")
thin = Border(
    left=Side(style="thin", color="D0D5DD"),
    right=Side(style="thin", color="D0D5DD"),
    top=Side(style="thin", color="D0D5DD"),
    bottom=Side(style="thin", color="D0D5DD"),
)
wrap = Alignment(wrap_text=True, vertical="center")
center = Alignment(horizontal="center", vertical="center", wrap_text=True)

BRANCH_ROWS = [
    ("branch_name", "", "Название филиала, например: Точка взгляда — Екатеринбург"),
    ("city", "", "Город филиала"),
    ("address", "", "Полный адрес. ОБЯЗАТЕЛЬНО заполнить реальными данными"),
    ("description", "", "Краткое описание филиала для сайта"),
    ("phone", "", "Основной телефон. Формат: +7 ..."),
    ("phone_secondary", "", "Дополнительный телефон (необязательно)"),
    ("email", "", "Email филиала"),
    ("working_hours", "", "Например: ежедневно 12:00–20:00"),
    ("latitude", "", "Широта для геолокации и карт. Число"),
    ("longitude", "", "Долгота. Число"),
    ("two_gis_url", "", "Ссылка на карточку филиала в 2ГИС"),
    ("two_gis_widget_id", "", "ID официального виджета 2ГИС, если есть"),
    ("yandex_maps_url", "", "Ссылка на Яндекс Карты"),
    ("route_url", "", "Ссылка «построить маршрут»"),
    ("vk_url", "", "Ссылка VK"),
    ("telegram_url", "", "Ссылка Telegram"),
    ("whatsapp_url", "", "Ссылка WhatsApp (wa.me/...)"),
    ("other_social", "", "Другие соцсети через ;"),
    ("photo_main", "", "URL основной фотографии филиала"),
    ("photo_interior", "", "URL фотографии интерьера"),
    ("photos_extra", "", "Доп. фото через ; (URL)"),
    ("is_active", "TRUE", "TRUE = показывать филиал на сайте, FALSE = скрыть"),
]

PRICE_HEADERS = [
    "ID позиции",
    "Категория",
    "Подкатегория",
    "Название услуги или продукта",
    "Описание",
    "Цена в рублях",
    "Размер или комплектация",
    "Ссылка на фотографию",
    "Отображение на сайте",
    "Порядок отображения",
    "Возможность оформления заявки",
]

PRICE_HINTS = [
    "Уникальный код, например ekb-svc-01",
    "Съёмка / Печать / Картины / Украшения / Сувениры / Сертификаты / Дополнительно / Выезд",
    "Уточнение внутри категории",
    "Как будет видно клиенту",
    "Короткое описание без выдуманных обещаний",
    "Только число, без ₽. Пусто = Цена по запросу",
    "A5 / A4 / холст и т.п. Можно пусто",
    "Публичный URL изображения",
    "TRUE / FALSE",
    "Число: меньше = выше в списке",
    "TRUE / FALSE — можно ли выбрать в форме записи",
]

CATEGORIES = (
    '"Съёмка,Печать,Полароид,Дополнительно,Сувениры,Глянец,Документы,'
    'Сертификаты,Картины,Украшения,Выезд"'
)
BOOLS = '"TRUE,FALSE"'
GALLERY_CATS = '"Индивидуальные,Парные,Семейные,Детские"'
CITY_OR_ALL = '"ALL,Екатеринбург,Тюмень"'
STATUSES = '"Новая,Ожидает звонка,На согласовании,Подтверждена,Отменена"'
NOTIFY = '"Не отправлено,Отправлено подтверждение,Отправлено об отмене,Ошибка"'

# Актуальные данные сайта (блок «Где мы снимаем» + прайс). Меняйте здесь и перегенерируйте xlsx.
BRANCH_DATA = {
    "Екатеринбург": {
        "id_prefix": "ekb",
        "values": {
            "branch_name": "Точка взгляда — Екатеринбург",
            "city": "Екатеринбург",
            "address": "Адрес студии — по запросу у администратора",
            "description": "Фото радужки и фото на документы. ТЦ Мега — уточняйте у администратора.",
            "phone": "Телефон — уточнит администратор",
            "email": "vzglyadtvoi@yandex.ru",
            "working_hours": "График — уточнит администратор",
            "latitude": "56.8136",
            "longitude": "60.5465",
            "photo_main": "/images/branches/ekb-studio.jpg",
            "is_active": "TRUE",
        },
        "prices": [
            ("svc-ekb-individual-a6", "Съёмка", "A6", "Индивидуальное фото радужки · A6", "Одна радужка, печать A6.", 700, "A6", "/images/products/svc-individual-a6.webp", 1),
            ("svc-ekb-individual-a5", "Съёмка", "A5", "Индивидуальное фото радужки · A5", "Одна радужка, печать A5.", 800, "A5", "/images/products/svc-individual-a5.webp", 2),
            ("svc-ekb-individual-a4", "Съёмка", "A4", "Индивидуальное фото радужки · A4", "Одна радужка, печать A4.", 900, "A4", "/images/products/svc-individual-a4.webp", 3),
            ("svc-ekb-pair-a6", "Съёмка", "A6", "Парное фото двух радужек · A6", "Две радужки, печать A6.", 1000, "A6", "/images/products/svc-pair-a6.webp", 4),
            ("svc-ekb-pair-a5", "Съёмка", "A5", "Парное фото двух радужек · A5", "Две радужки, печать A5.", 1100, "A5", "/images/products/svc-pair-a5.webp", 5),
            ("svc-ekb-pair-a4", "Съёмка", "A4", "Парное фото двух радужек · A4", "Две радужки, печать A4.", 1300, "A4", "/images/products/svc-pair-a4.webp", 6),
            ("svc-ekb-family3-a6", "Съёмка", "A6", "Семейное фото · 3 радужки · A6", "Три радужки, печать A6.", 1300, "A6", "/images/products/svc-family3.webp", 7),
            ("svc-ekb-family3-a5", "Съёмка", "A5", "Семейное фото · 3 радужки · A5", "Три радужки, печать A5.", 1400, "A5", "/images/products/svc-family3.webp", 8),
            ("svc-ekb-family3-a4", "Съёмка", "A4", "Семейное фото · 3 радужки · A4", "Три радужки, печать A4.", 1700, "A4", "/images/products/svc-family3.webp", 9),
            ("svc-ekb-family4-a6", "Съёмка", "A6", "Семейное фото · 4 радужки · A6", "Четыре радужки, печать A6.", 1600, "A6", "/images/products/svc-family4.webp", 10),
            ("svc-ekb-family4-a5", "Съёмка", "A5", "Семейное фото · 4 радужки · A5", "Четыре радужки, печать A5.", 1700, "A5", "/images/products/svc-family4.webp", 11),
            ("svc-ekb-family4-a4", "Съёмка", "A4", "Семейное фото · 4 радужки · A4", "Четыре радужки, печать A4.", 2100, "A4", "/images/products/svc-family4.webp", 12),
            ("svc-ekb-family4-xl", "Съёмка", "XL", "Семейное фото · 4 радужки · крупный формат", "Четыре радужки, крупный формат печати.", 2500, "крупный", "/images/products/svc-family4-xl.webp", 13),
            ("svc-ekb-docs-photo", "Документы", "Фото", "Фото на документы", "Паспорт, загранпаспорт, виза, удостоверения — комплект по требованиям.", 400, "комплект", "/images/products/svc-docs-photo-v2.jpg", 14),
            ("prd-ekb-polaroid-2", "Полароид", "", "Полароид · 2 фото", "Формат 7,5 × 10 см. Комплект из двух фото.", 1000, "7,5×10", "/images/eyes/gallery/eye-02.webp", 20),
            ("prd-ekb-frame-a6", "Дополнительно", "Рамка", "Рамка для фото · A6", "Рамка под формат A6.", 350, "A6", "/images/products/card-frame-a6.webp", 21),
            ("prd-ekb-frame-a5", "Дополнительно", "Рамка", "Рамка для фото · A5", "Рамка под формат A5.", 400, "A5", "/images/products/card-frame-a5.webp", 22),
            ("prd-ekb-frame-a4", "Дополнительно", "Рамка", "Рамка для фото · A4", "Рамка под формат A4.", 450, "A4", "/images/products/card-frame-a4.webp", 23),
            ("prd-ekb-digital", "Дополнительно", "", "Электронная версия фото", "Отправка на почту или в мессенджер.", 200, "", "/images/products/card-digital.webp", 24),
            ("prd-ekb-design", "Дополнительно", "", "Дизайн", "Художественное оформление работы.", 500, "", "/images/eyes/gallery/eye-22.webp", 25),
            ("prd-ekb-keychain", "Сувениры", "", "Брелок", "Сувенир с вашей радужкой.", 700, "", "/images/products/card-keychain.webp", 30),
            ("prd-ekb-pendant", "Сувениры", "", "Кулон", "Кулон с вашей радужкой.", 700, "", "/images/eyes/gallery/eye-10.webp", 31),
            ("prd-ekb-sticker-square", "Сувениры", "", "Квадратный стикер", "Стикер с радужкой.", 400, "", "/images/eyes/gallery/eye-09.webp", 32),
            ("prd-ekb-sticker-round", "Сувениры", "", "Круглый стикер", "Круглый стикер с радужкой.", 300, "", "/images/eyes/gallery/eye-34.webp", 33),
            ("prd-ekb-magnet", "Сувениры", "", "Магнит", "Магнит с радужкой.", 700, "", "/images/eyes/gallery/eye-37.webp", 34),
            ("prd-ekb-glossy-a6", "Глянец", "A6", "Фотопечать глянец · A6", "10 × 15 см.", 40, "10×15", "/images/products/card-glossy-a6.webp", 40),
            ("prd-ekb-glossy-a5", "Глянец", "A5", "Фотопечать глянец · A5", "15 × 21 см.", 50, "15×21", "/images/products/card-glossy-a5.webp", 41),
            ("prd-ekb-glossy-a4", "Глянец", "A4", "Фотопечать глянец · A4", "21 × 29,7 см.", 60, "A4", "/images/products/card-glossy-a4.webp", 42),
            ("prd-ekb-glossy-a3", "Глянец", "A3", "Фотопечать глянец · A3", "29,7 × 42 см.", 70, "A3", "/images/products/card-glossy-a3.webp", 43),
            ("prd-ekb-doc-bw", "Документы", "Печать", "Печать документов A4 · ч/б", "С любых носителей.", 15, "A4", "/images/products/card-doc-bw.webp", 50),
            ("prd-ekb-doc-color", "Документы", "Печать", "Печать документов A4 · цвет", "С любых носителей.", 30, "A4", "/images/products/card-doc-color.webp", 51),
            ("prd-ekb-laminate-a6", "Документы", "Ламинация", "Ламинация · A6", "Ламинация формата A6.", 150, "A6", "/images/products/card-laminate-a6.webp", 52),
            ("prd-ekb-laminate-a5", "Документы", "Ламинация", "Ламинация · A5", "Ламинация формата A5.", 200, "A5", "/images/products/card-laminate-a5.webp", 53),
            ("prd-ekb-laminate-a4", "Документы", "Ламинация", "Ламинация · A4", "Ламинация формата A4.", 300, "A4", "/images/products/card-laminate-a4.webp", 54),
            ("cert-individual", "Сертификаты", "", "Сертификат — индивидуальная съёмка", "Подарочный сертификат.", None, "", "/images/products/cert-individual.webp", 60),
            ("cert-pair", "Сертификаты", "", "Сертификат — парная съёмка", "Подарок для двоих.", None, "", "/images/products/cert-pair.webp", 61),
        ],
    },
    "Тюмень": {
        "id_prefix": "tyumen",
        "values": {
            "branch_name": "Точка взгляда — Тюмень",
            "city": "Тюмень",
            "address": "ТРЦ Сити Молл, ул. Тимофея Чаркова, 60, 2 этаж",
            "description": "Студия макрофотографии радужки в Сити Молл.",
            "phone": "+7 996 321-30-35",
            "email": "vzglyadtvoi@yandex.ru",
            "working_hours": "ежедневно с 10:00 (уточняйте в 2ГИС)",
            "latitude": "57.175447",
            "longitude": "65.655572",
            "two_gis_url": "https://2gis.ru/tyumen/firm/70000001116470096",
            "route_url": "https://2gis.ru/tyumen/firm/70000001116470096",
            "whatsapp_url": "https://wa.me/79963213035",
            "photo_main": "/images/branches/tyumen-studio.webp",
            "is_active": "TRUE",
        },
        "prices": [
            ("svc-tm-individual-a6", "Съёмка", "A6", "Индивидуальное фото радужки · A6", "Одна радужка, печать A6.", 700, "A6", "/images/products/svc-individual-a6.webp", 1),
            ("svc-tm-individual-a5", "Съёмка", "A5", "Индивидуальное фото радужки · A5", "Одна радужка, печать A5.", 800, "A5", "/images/products/svc-individual-a5.webp", 2),
            ("svc-tm-individual-a4", "Съёмка", "A4", "Индивидуальное фото радужки · A4", "Одна радужка, печать A4.", 900, "A4", "/images/products/svc-individual-a4.webp", 3),
            ("svc-tm-pair-a6", "Съёмка", "A6", "Парное фото двух радужек · A6", "Две радужки, печать A6.", 1000, "A6", "/images/products/svc-pair-a6.webp", 4),
            ("svc-tm-pair-a5", "Съёмка", "A5", "Парное фото двух радужек · A5", "Две радужки, печать A5.", 1100, "A5", "/images/products/svc-pair-a5.webp", 5),
            ("svc-tm-pair-a4", "Съёмка", "A4", "Парное фото двух радужек · A4", "Две радужки, печать A4.", 1300, "A4", "/images/products/svc-pair-a4.webp", 6),
            ("svc-tm-family3-a6", "Съёмка", "A6", "Семейное фото · 3 радужки · A6", "Три радужки, печать A6.", 1300, "A6", "/images/products/svc-family3.webp", 7),
            ("svc-tm-family3-a5", "Съёмка", "A5", "Семейное фото · 3 радужки · A5", "Три радужки, печать A5.", 1400, "A5", "/images/products/svc-family3.webp", 8),
            ("svc-tm-family3-a4", "Съёмка", "A4", "Семейное фото · 3 радужки · A4", "Три радужки, печать A4.", 1700, "A4", "/images/products/svc-family3.webp", 9),
            ("svc-tm-family4-a6", "Съёмка", "A6", "Семейное фото · 4 радужки · A6", "Четыре радужки, печать A6.", 1600, "A6", "/images/products/svc-family4.webp", 10),
            ("svc-tm-family4-a5", "Съёмка", "A5", "Семейное фото · 4 радужки · A5", "Четыре радужки, печать A5.", 1700, "A5", "/images/products/svc-family4.webp", 11),
            ("svc-tm-family4-a4", "Съёмка", "A4", "Семейное фото · 4 радужки · A4", "Четыре радужки, печать A4.", 2100, "A4", "/images/products/svc-family4.webp", 12),
            ("svc-tm-family4-xl", "Съёмка", "XL", "Семейное фото · 4 радужки · крупный формат", "Четыре радужки, крупный формат.", 2500, "крупный", "/images/products/svc-family4-xl.webp", 13),
            ("prd-tm-polaroid-2", "Полароид", "", "Полароид · 2 фото", "Формат 7,5 × 10 см. Комплект из двух фото.", 1000, "7,5×10", "/images/eyes/gallery/eye-02.webp", 20),
            ("prd-tm-frame-a6", "Дополнительно", "Рамка", "Рамка для фото · A6", "Рамка под формат A6.", 350, "A6", "/images/products/card-frame-a6.webp", 21),
            ("prd-tm-frame-a5", "Дополнительно", "Рамка", "Рамка для фото · A5", "Рамка под формат A5.", 400, "A5", "/images/products/card-frame-a5.webp", 22),
            ("prd-tm-frame-a4", "Дополнительно", "Рамка", "Рамка для фото · A4", "Рамка под формат A4.", 450, "A4", "/images/products/card-frame-a4.webp", 23),
            ("prd-tm-digital", "Дополнительно", "", "Электронная версия фото", "Отправка на почту или в мессенджер.", 200, "", "/images/products/card-digital.webp", 24),
            ("prd-tm-design", "Дополнительно", "", "Дизайн", "Художественное оформление работы.", 500, "", "/images/eyes/gallery/eye-22.webp", 25),
            ("prd-tm-keychain", "Сувениры", "", "Брелок", "Сувенир с вашей радужкой.", 700, "", "/images/products/card-keychain.webp", 30),
            ("prd-tm-pendant", "Сувениры", "", "Кулон", "Кулон с вашей радужкой.", 700, "", "/images/eyes/gallery/eye-10.webp", 31),
            ("prd-tm-sticker-square", "Сувениры", "", "Квадратный стикер", "Стикер с радужкой.", 400, "", "/images/eyes/gallery/eye-09.webp", 32),
            ("prd-tm-sticker-round", "Сувениры", "", "Круглый стикер", "Круглый стикер с радужкой.", 300, "", "/images/eyes/gallery/eye-34.webp", 33),
            ("prd-tm-magnet", "Сувениры", "", "Магнит", "Магнит с радужкой.", 700, "", "/images/eyes/gallery/eye-37.webp", 34),
            ("prd-tm-glossy-a6", "Глянец", "A6", "Фотопечать глянец · A6", "10 × 15 см.", 40, "10×15", "/images/products/card-glossy-a6.webp", 40),
            ("prd-tm-glossy-a5", "Глянец", "A5", "Фотопечать глянец · A5", "15 × 21 см.", 50, "15×21", "/images/products/card-glossy-a5.webp", 41),
            ("prd-tm-glossy-a4", "Глянец", "A4", "Фотопечать глянец · A4", "21 × 29,7 см.", 60, "A4", "/images/products/card-glossy-a4.webp", 42),
            ("prd-tm-glossy-a3", "Глянец", "A3", "Фотопечать глянец · A3", "29,7 × 42 см.", 70, "A3", "/images/products/card-glossy-a3.webp", 43),
            ("prd-tm-doc-bw", "Документы", "Печать", "Печать документов A4 · ч/б", "С любых носителей.", 15, "A4", "/images/products/card-doc-bw.webp", 50),
            ("prd-tm-doc-color", "Документы", "Печать", "Печать документов A4 · цвет", "С любых носителей.", 30, "A4", "/images/products/card-doc-color.webp", 51),
            ("prd-tm-laminate-a6", "Документы", "Ламинация", "Ламинация · A6", "Ламинация формата A6.", 150, "A6", "/images/products/card-laminate-a6.webp", 52),
            ("prd-tm-laminate-a5", "Документы", "Ламинация", "Ламинация · A5", "Ламинация формата A5.", 200, "A5", "/images/products/card-laminate-a5.webp", 53),
            ("prd-tm-laminate-a4", "Документы", "Ламинация", "Ламинация · A4", "Ламинация формата A4.", 300, "A4", "/images/products/card-laminate-a4.webp", 54),
            ("cert-individual", "Сертификаты", "", "Сертификат — индивидуальная съёмка", "Подарочный сертификат.", None, "", "/images/products/cert-individual.webp", 60),
            ("cert-pair", "Сертификаты", "", "Сертификат — парная съёмка", "Подарок для двоих.", None, "", "/images/products/cert-pair.webp", 61),
        ],
    },
}


def style_header_row(ws, row, start_col, end_col):
    for col in range(start_col, end_col + 1):
        cell = ws.cell(row=row, column=col)
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = center
        cell.border = thin


def set_col_widths(ws, widths):
    for i, w in enumerate(widths, 1):
        ws.column_dimensions[get_column_letter(i)].width = w


def build_branch_sheet(wb, title: str):
    data = BRANCH_DATA[title]
    values_map = data["values"]
    prices = data["prices"]

    ws = wb.create_sheet(title)
    ws.sheet_view.showGridLines = False

    ws.merge_cells("A1:K1")
    ws["A1"] = f"ТОЧКА ВЗГЛЯДА — CMS · {title.upper()}"
    ws["A1"].font = Font(name="Calibri", bold=True, size=16, color="16181D")
    ws["A1"].alignment = Alignment(vertical="center")
    ws.row_dimensions[1].height = 28

    ws.merge_cells("A2:K2")
    ws["A2"] = (
        "Блок «Где мы снимаем»: поля филиала сверху (адрес, телефон, email, photo_main = фото слева). "
        "Прайс снизу — меняйте цены/названия; пустые строки в конце — для новых услуг. "
        "Пустая цена = «по запросу»."
    )
    ws["A2"].font = hint_font
    ws["A2"].fill = hint_fill
    ws.row_dimensions[2].height = 40

    ws.merge_cells("A4:C4")
    ws["A4"] = "ГДЕ МЫ СНИМАЕМ — ИНФОРМАЦИЯ О ФИЛИАЛЕ"
    ws["A4"].fill = section_fill
    ws["A4"].font = section_font
    ws["A4"].alignment = Alignment(vertical="center")
    ws["A4"].comment = Comment(
        "photo_main — фото слева в блоке «Где мы снимаем». Путь вида /images/branches/....jpg",
        "CMS",
    )
    ws.row_dimensions[4].height = 24

    ws["A5"] = "Ключ"
    ws["B5"] = "Значение"
    ws["C5"] = "Подсказка / что заполнить"
    style_header_row(ws, 5, 1, 3)

    required_keys = {
        "address",
        "phone",
        "email",
        "working_hours",
        "latitude",
        "longitude",
        "photo_main",
    }

    for i, (key, default, hint) in enumerate(BRANCH_ROWS):
        r = 6 + i
        key_cell = ws.cell(row=r, column=1, value=key)
        key_cell.font = label_font
        key_cell.fill = label_fill
        key_cell.border = thin

        val = values_map.get(key, default)

        cell = ws.cell(row=r, column=2, value=val if val not in ("", None) else None)
        cell.border = thin
        cell.alignment = wrap
        if key in required_keys and not val:
            cell.fill = required_fill
        else:
            cell.fill = input_fill

        hint_cell = ws.cell(row=r, column=3, value=hint)
        hint_cell.font = hint_font
        hint_cell.fill = hint_fill
        hint_cell.border = thin
        hint_cell.alignment = wrap
        ws.row_dimensions[r].height = 22

    # photo_main is row index: BRANCH_ROWS starts at 6, photo_main is index 18 → row 24
    photo_row = 6 + next(i for i, (k, _, _) in enumerate(BRANCH_ROWS) if k == "photo_main")
    ws.cell(row=photo_row, column=3).value = (
        "ФОТО В БЛОКЕ «ГДЕ МЫ СНИМАЕМ» (слева). "
        "Положите файл в website/public/images/branches/ и укажите путь, "
        "например /images/branches/ekb-studio.jpg"
    )

    dv_bool = DataValidation(type="list", formula1=BOOLS, allow_blank=True)
    dv_bool.error = "Выберите TRUE или FALSE"
    dv_bool.errorTitle = "Неверное значение"
    ws.add_data_validation(dv_bool)
    is_active_row = 6 + next(i for i, (k, _, _) in enumerate(BRANCH_ROWS) if k == "is_active")
    dv_bool.add(ws.cell(row=is_active_row, column=2))

    dv_num = DataValidation(
        type="decimal",
        operator="between",
        formula1="-180",
        formula2="180",
        allow_blank=True,
    )
    dv_num.error = "Введите число"
    ws.add_data_validation(dv_num)
    lat_row = 6 + next(i for i, (k, _, _) in enumerate(BRANCH_ROWS) if k == "latitude")
    lon_row = 6 + next(i for i, (k, _, _) in enumerate(BRANCH_ROWS) if k == "longitude")
    dv_num.add(f"B{lat_row}:B{lon_row}")

    price_title_row = 6 + len(BRANCH_ROWS) + 2
    ws.merge_cells(f"A{price_title_row}:K{price_title_row}")
    ws[f"A{price_title_row}"] = f"ПРАЙС-ЛИСТ {title.upper()}"
    ws[f"A{price_title_row}"].fill = section_fill
    ws[f"A{price_title_row}"].font = section_font
    ws.row_dimensions[price_title_row].height = 24

    ws.merge_cells(f"A{price_title_row + 1}:K{price_title_row + 1}")
    ws[f"A{price_title_row + 1}"] = (
        f"Цены только для «{title}». Чтобы ДОБАВИТЬ услугу — заполните пустую строку внизу: "
        "ID, категория, название, цена, ссылка на фото, TRUE в «Отображение». "
        "Чтобы СМЕНИТЬ фото позиции — колонка «Ссылка на фотографию»."
    )
    ws[f"A{price_title_row + 1}"].font = hint_font
    ws[f"A{price_title_row + 1}"].fill = hint_fill
    ws.row_dimensions[price_title_row + 1].height = 36

    header_row = price_title_row + 2
    for col, (h, hint) in enumerate(zip(PRICE_HEADERS, PRICE_HINTS), 1):
        cell = ws.cell(row=header_row, column=col, value=h)
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = center
        cell.border = thin
        cell.comment = Comment(hint, "Точка взгляда CMS")

    start = header_row + 1
    for i, row_data in enumerate(prices):
        r = start + i
        pid, cat, sub, name, desc, price, size, photo, order = row_data
        values = [
            pid,
            cat,
            sub,
            name,
            desc,
            price,
            size,
            photo,
            "TRUE",
            order,
            "TRUE",
        ]
        for col, val in enumerate(values, 1):
            cell = ws.cell(row=r, column=col, value=val)
            cell.border = thin
            cell.alignment = wrap
            cell.fill = required_fill if col == 6 and val is None else input_fill
        ws.row_dimensions[r].height = 20

    empty_rows = 20
    for i in range(empty_rows):
        r = start + len(prices) + i
        for col in range(1, 12):
            cell = ws.cell(row=r, column=col, value=None)
            cell.border = thin
            cell.fill = input_fill

    end_data = start + len(prices) + empty_rows - 1

    dv_cat = DataValidation(type="list", formula1=CATEGORIES, allow_blank=True)
    ws.add_data_validation(dv_cat)
    dv_cat.add(f"B{start}:B{end_data}")

    dv_bool2 = DataValidation(type="list", formula1=BOOLS, allow_blank=True)
    ws.add_data_validation(dv_bool2)
    dv_bool2.add(f"I{start}:I{end_data}")
    dv_bool2.add(f"K{start}:K{end_data}")

    dv_price = DataValidation(
        type="decimal",
        operator="greaterThanOrEqual",
        formula1="0",
        allow_blank=True,
    )
    dv_price.error = "Цена — число ≥ 0 или пусто"
    ws.add_data_validation(dv_price)
    dv_price.add(f"F{start}:F{end_data}")

    ws.freeze_panes = f"A{header_row + 1}"
    ws.auto_filter.ref = f"A{header_row}:K{end_data}"
    set_col_widths(ws, [26, 14, 14, 42, 40, 14, 14, 42, 14, 12, 16])
    ws.column_dimensions["C"].width = 55


def main():
    wb = Workbook()
    wb.remove(wb.active)

    build_branch_sheet(wb, "Екатеринбург")
    build_branch_sheet(wb, "Тюмень")

    # Общие настройки
    ws = wb.create_sheet("Общие настройки")
    ws.sheet_view.showGridLines = False
    ws.merge_cells("A1:C1")
    ws["A1"] = "ОБЩИЕ НАСТРОЙКИ САЙТА"
    ws["A1"].font = Font(name="Calibri", bold=True, size=16)
    ws.merge_cells("A2:C2")
    ws["A2"] = "Эти поля общие для обоих городов. Меняйте тексты бренда и SEO здесь."
    ws["A2"].font = hint_font
    ws["A2"].fill = hint_fill

    ws["A4"] = "Ключ"
    ws["B4"] = "Значение"
    ws["C4"] = "Подсказка"
    style_header_row(ws, 4, 1, 3)

    settings = [
        ("brand_name", "Точка взгляда", "Название бренда"),
        ("hero_title", "Твоя вселенная — в твоих глазах", "Главный заголовок первого экрана"),
        ("hero_subtitle", "Каждый взгляд уникален. Мы помогаем увидеть это.", "Подзаголовок"),
        ("brand_description", "Художественная макрофотография радужки глаза.", "Описание бренда"),
        ("advantages", "", "Общие преимущества через ; — заполнить реальными"),
        ("site_texts_extra", "", "Дополнительные общие тексты"),
        ("admin_email", "", "ОБЯЗАТЕЛЬНО: общий email администратора для заявок"),
        ("logo_url", "/images/brand/logo-lockup.png", "URL логотипа на сайте"),
        ("social_instagram", "https://www.instagram.com/tvoi.vzgliad/", "Instagram бренда"),
        ("social_vk", "", "Общая ссылка VK, если есть"),
        ("social_telegram", "", "Общий Telegram"),
        ("social_other", "", "Другие соцсети"),
        ("seo_title", "Точка взгляда — макрофотография радужки | Екатеринбург и Тюмень", "SEO title"),
        ("seo_description", "Художественная макрофотография радужки глаза. Екатеринбург и Тюмень.", "SEO description"),
        ("section_gallery", "TRUE", "Показывать галерею"),
        ("section_services", "TRUE", "Показывать услуги"),
        ("section_certificates", "TRUE", "Показывать сертификаты"),
        ("section_outbound", "FALSE", "Выездная съёмка: TRUE только после подтверждения заказчиком"),
        ("section_reviews", "TRUE", "Показывать блок отзывов 2ГИС"),
        ("section_faq", "TRUE", "Показывать FAQ"),
        ("default_city", "Екатеринбург", "Город по умолчанию: Екатеринбург или Тюмень"),
    ]

    for i, (k, v, h) in enumerate(settings):
        r = 5 + i
        ws.cell(row=r, column=1, value=k).fill = label_fill
        ws.cell(row=r, column=1).font = label_font
        ws.cell(row=r, column=1).border = thin
        cell = ws.cell(row=r, column=2, value=v if v != "" else None)
        cell.border = thin
        cell.fill = required_fill if k == "admin_email" else input_fill
        hint = ws.cell(row=r, column=3, value=h)
        hint.font = hint_font
        hint.fill = hint_fill
        hint.border = thin

    dv_bool_s = DataValidation(type="list", formula1=BOOLS, allow_blank=True)
    ws.add_data_validation(dv_bool_s)
    dv_bool_s.add("B18:B23")
    dv_city = DataValidation(type="list", formula1='"Екатеринбург,Тюмень"', allow_blank=False)
    ws.add_data_validation(dv_city)
    dv_city.add("B24")
    ws.freeze_panes = "A5"
    set_col_widths(ws, [24, 70, 55])

    # Галерея
    ws = wb.create_sheet("Галерея")
    ws.sheet_view.showGridLines = False
    ws.merge_cells("A1:M1")
    ws["A1"] = "ГАЛЕРЕЯ И HERO-ФОТОГРАФИИ"
    ws["A1"].font = Font(name="Calibri", bold=True, size=16)
    ws.merge_cells("A2:M2")
    ws["A2"] = (
        "Меняйте фото сайта здесь. Для первого экрана поставьте TRUE в колонке "
        "«Использовать на первом экране» (лучше одна активная)."
    )
    ws["A2"].font = hint_font
    ws["A2"].fill = hint_fill

    g_headers = [
        "ID фотографии",
        "Название работы",
        "Категория",
        "Город или ALL",
        "Ссылка на оригинальную фотографию",
        "Ссылка на оптимизированную миниатюру",
        "Ссылка на увеличенную версию",
        "Использовать на первом экране",
        "Использовать в галерее",
        "Описание фотографии",
        "Альтернативный текст",
        "Порядок отображения",
        "Активность фотографии",
    ]
    for col, h in enumerate(g_headers, 1):
        cell = ws.cell(row=4, column=col, value=h)
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = center
        cell.border = thin

    cats = ["Индивидуальные", "Парные", "Семейные", "Детские"]
    for i in range(1, 41):
        stem = f"eye-{i:02d}"
        row = [
            stem,
            f"Радужка {i:02d}",
            cats[(i - 1) % 4],
            "ALL",
            f"/images/eyes/originals/{stem}.jpg",
            f"/images/eyes/gallery/{stem}-thumb.webp",
            f"/images/eyes/gallery/{stem}.webp",
            "TRUE" if i == 4 else "FALSE",
            "TRUE",
            "",
            f"Макрофотография радужки — работа студии Точка взгляда, {stem}",
            i,
            "TRUE",
        ]
        r = 4 + i
        for c, val in enumerate(row, 1):
            cell = ws.cell(row=r, column=c, value=val)
            cell.border = thin
            cell.alignment = wrap
            cell.fill = input_fill

    for i in range(20):
        r = 45 + i
        for c in range(1, 14):
            cell = ws.cell(row=r, column=c, value=None)
            cell.border = thin
            cell.fill = input_fill

    end_g = 64
    dv_gc = DataValidation(type="list", formula1=GALLERY_CATS, allow_blank=True)
    ws.add_data_validation(dv_gc)
    dv_gc.add(f"C5:C{end_g}")
    dv_cityg = DataValidation(type="list", formula1=CITY_OR_ALL, allow_blank=True)
    ws.add_data_validation(dv_cityg)
    dv_cityg.add(f"D5:D{end_g}")
    dv_bg = DataValidation(type="list", formula1=BOOLS, allow_blank=True)
    ws.add_data_validation(dv_bg)
    dv_bg.add(f"H5:I{end_g}")
    dv_bg.add(f"M5:M{end_g}")
    ws.freeze_panes = "A5"
    ws.auto_filter.ref = f"A4:M{end_g}"
    set_col_widths(ws, [14, 18, 16, 14, 42, 42, 42, 18, 16, 28, 36, 14, 14])

    # Заявки
    ws = wb.create_sheet("Заявки")
    ws.sheet_view.showGridLines = False
    ws.merge_cells("A1:R1")
    ws["A1"] = "ЗАЯВКИ КЛИЕНТОВ"
    ws["A1"].font = Font(name="Calibri", bold=True, size=16)
    ws.merge_cells("A2:R2")
    ws["A2"] = (
        "Сайт добавляет новые строки автоматически. Администратор меняет Статус и "
        "согласованные дату/время. Письмо клиенту уходит ТОЛЬКО при смене статуса на "
        "«Подтверждена» или «Отменена», если уведомление ещё не отправлялось."
    )
    ws["A2"].font = hint_font
    ws["A2"].fill = hint_fill

    a_headers = [
        "ID заявки",
        "Дата и время поступления",
        "Город",
        "Услуга",
        "Продукт",
        "Имя клиента",
        "Телефон",
        "Электронная почта",
        "Количество участников",
        "Желаемая дата",
        "Желаемое время",
        "Согласованная дата",
        "Согласованное время",
        "Комментарий клиента",
        "Комментарий администратора",
        "Статус",
        "Дата последнего изменения",
        "Статус уведомления клиенту",
    ]
    for col, h in enumerate(a_headers, 1):
        cell = ws.cell(row=4, column=col, value=h)
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = center
        cell.border = thin

    for r in range(5, 205):
        for c in range(1, 19):
            cell = ws.cell(row=r, column=c, value=None)
            cell.border = thin
            cell.fill = input_fill

    dv_st = DataValidation(type="list", formula1=STATUSES, allow_blank=True)
    ws.add_data_validation(dv_st)
    dv_st.add("P5:P204")
    dv_nt = DataValidation(type="list", formula1=NOTIFY, allow_blank=True)
    ws.add_data_validation(dv_nt)
    dv_nt.add("R5:R204")
    dv_ac = DataValidation(type="list", formula1='"Екатеринбург,Тюмень"', allow_blank=True)
    ws.add_data_validation(dv_ac)
    dv_ac.add("C5:C204")
    ws.freeze_panes = "A5"
    ws.auto_filter.ref = "A4:R204"
    set_col_widths(ws, [16, 22, 14, 24, 18, 18, 16, 24, 12, 14, 14, 16, 16, 28, 28, 18, 22, 28])

    # Инструкция
    ws = wb.create_sheet("Инструкция")
    ws.sheet_view.showGridLines = False
    ws.merge_cells("A1:B1")
    ws["A1"] = "ИНСТРУКЦИЯ ДЛЯ ВЛАДЕЛЬЦА САЙТА «ТОЧКА ВЗГЛЯДА»"
    ws["A1"].font = Font(name="Calibri", bold=True, size=16)
    ws.column_dimensions["A"].width = 36
    ws.column_dimensions["B"].width = 100

    instructions = [
        ("Где править Екатеринбург?", "Лист «Екатеринбург». Сверху — блок «Где мы снимаем» (адрес, телефон, email, фото). Ниже — прайс только ЕКБ."),
        ("Где править Тюмень?", "Лист «Тюмень». Та же структура, данные только для Тюмени."),
        ("Как сменить фото в «Где мы снимаем»?", "Лист города → поле photo_main. Положите jpg/webp в website/public/images/branches/ и укажите путь, например /images/branches/ekb-studio.jpg"),
        ("Как менять адрес / телефон / email / график?", "Лист города → поля address, phone, email, working_hours. Для карты — two_gis_url / route_url."),
        ("Как менять цены?", "В прайсе города измените «Цена в рублях» — только число, без ₽. Пусто = «по запросу»."),
        ("Как добавить услугу?", "В прайсе заполните ПУСТУЮ строку внизу: ID (уникальный), Категория (из списка), Название, Описание, Цена, Ссылка на фото, TRUE в «Отображение» и «Можно в заявке», Порядок."),
        ("Как сменить фото услуги в прайсе?", "Колонка «Ссылка на фотографию» — путь /images/products/... Положите файл в website/public/images/products/"),
        ("Как скрыть позицию?", "FALSE в «Отображение на сайте». Строку лучше не удалять."),
        ("Категории прайса", "Съёмка, Полароид, Дополнительно, Сувениры, Глянец, Документы, Сертификаты и др. — выпадающий список в колонке «Категория»."),
        ("Как добавить фото в галерею?", "Лист «Галерея»: новая строка → ссылки на оригинал/миниатюру → категория и порядок."),
        ("Как сменить фото на первом экране?", "В «Галерея» TRUE в «Использовать на первом экране» у одного фото."),
        ("Как работать с заявками?", "Лист «Заявки»: новые строки с сайта. Позвоните → согласуйте дату/время → смените статус."),
        ("Когда уходит письмо клиенту?", "Только при статусе «Подтверждена» или «Отменена», если уведомление ещё не отправлялось."),
        ("Как подключить таблицу к сайту?", "Загрузите xlsx в Google Таблицы и следуйте admin/GOOGLE_SHEETS_SETUP.md. Пока Sheets не подключены — сайт читает mock-data в коде."),
    ]

    ws["A3"] = "Вопрос"
    ws["B3"] = "Что делать"
    style_header_row(ws, 3, 1, 2)
    for i, (q, a) in enumerate(instructions):
        r = 4 + i
        q_cell = ws.cell(row=r, column=1, value=q)
        q_cell.font = Font(bold=True, color="16181D")
        q_cell.fill = soft_fill
        q_cell.border = thin
        q_cell.alignment = wrap
        a_cell = ws.cell(row=r, column=2, value=a)
        a_cell.alignment = wrap
        a_cell.border = thin
        ws.row_dimensions[r].height = 48

    ws_ref = wb.create_sheet("_Списки")
    ws_ref["A1"] = "Категории прайса"
    for i, v in enumerate(
        [
            "Съёмка",
            "Печать",
            "Полароид",
            "Дополнительно",
            "Сувениры",
            "Глянец",
            "Документы",
            "Сертификаты",
            "Картины",
            "Украшения",
            "Выезд",
        ],
        2,
    ):
        ws_ref[f"A{i}"] = v
    ws_ref["B1"] = "Категории галереи"
    for i, v in enumerate(["Индивидуальные", "Парные", "Семейные", "Детские"], 2):
        ws_ref[f"B{i}"] = v
    ws_ref["C1"] = "Статусы заявок"
    for i, v in enumerate(
        ["Новая", "Ожидает звонка", "На согласовании", "Подтверждена", "Отменена"],
        2,
    ):
        ws_ref[f"C{i}"] = v
    ws_ref.sheet_state = "hidden"

    wb.save(out)
    print(f"saved {out} ({out.stat().st_size} bytes)")
    print("sheets:", wb.sheetnames)


if __name__ == "__main__":
    main()
