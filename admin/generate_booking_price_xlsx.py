# -*- coding: utf-8 -*-
"""Одна страница Excel: прайс из блока «Оставьте заявку на съёмку», по блокам."""
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation

out = Path(__file__).resolve().parent / "Прайс_заявки.xlsx"

header_fill = PatternFill("solid", fgColor="16181D")
header_font = Font(name="Calibri", bold=True, color="E8EAEE", size=11)
section_fill = PatternFill("solid", fgColor="7B82B8")
section_font = Font(name="Calibri", bold=True, color="FFFFFF", size=12)
city_fill = PatternFill("solid", fgColor="2A2E38")
city_font = Font(name="Calibri", bold=True, color="E8EAEE", size=13)
hint_fill = PatternFill("solid", fgColor="F4F1EA")
hint_font = Font(name="Calibri", italic=True, color="5C6570", size=9)
input_fill = PatternFill("solid", fgColor="FFFFFF")
empty_fill = PatternFill("solid", fgColor="FFFDE7")
thin = Border(
    left=Side(style="thin", color="D0D5DD"),
    right=Side(style="thin", color="D0D5DD"),
    top=Side(style="thin", color="D0D5DD"),
    bottom=Side(style="thin", color="D0D5DD"),
)
wrap = Alignment(wrap_text=True, vertical="center")
center = Alignment(horizontal="center", vertical="center", wrap_text=True)

# Блоки = вкладки в форме заявки
# (город, блок, id, название, описание, цена|None, размер, фото, порядок)
ROWS = [
    # —— ЕКБ · Съёмка ——
    ("Екатеринбург", "Съёмка", "svc-ekb-individual-a6", "Индивидуальное фото радужки · A6", "Одна радужка, печать A6.", 700, "A6", "/images/products/svc-individual-a6.webp", 1),
    ("Екатеринбург", "Съёмка", "svc-ekb-individual-a5", "Индивидуальное фото радужки · A5", "Одна радужка, печать A5.", 800, "A5", "/images/products/svc-individual-a5.webp", 2),
    ("Екатеринбург", "Съёмка", "svc-ekb-individual-a4", "Индивидуальное фото радужки · A4", "Одна радужка, печать A4.", 900, "A4", "/images/products/svc-individual-a4.webp", 3),
    ("Екатеринбург", "Съёмка", "svc-ekb-pair-a6", "Парное фото двух радужек · A6", "Две радужки, печать A6.", 1000, "A6", "/images/products/svc-pair-a6.webp", 4),
    ("Екатеринбург", "Съёмка", "svc-ekb-pair-a5", "Парное фото двух радужек · A5", "Две радужки, печать A5.", 1100, "A5", "/images/products/svc-pair-a5.webp", 5),
    ("Екатеринбург", "Съёмка", "svc-ekb-pair-a4", "Парное фото двух радужек · A4", "Две радужки, печать A4.", 1300, "A4", "/images/products/svc-pair-a4.webp", 6),
    ("Екатеринбург", "Съёмка", "svc-ekb-family3-a6", "Семейное фото · 3 радужки · A6", "Три радужки, печать A6.", 1300, "A6", "/images/products/svc-family3.webp", 7),
    ("Екатеринбург", "Съёмка", "svc-ekb-family3-a5", "Семейное фото · 3 радужки · A5", "Три радужки, печать A5.", 1400, "A5", "/images/products/svc-family3.webp", 8),
    ("Екатеринбург", "Съёмка", "svc-ekb-family3-a4", "Семейное фото · 3 радужки · A4", "Три радужки, печать A4.", 1700, "A4", "/images/products/svc-family3.webp", 9),
    ("Екатеринбург", "Съёмка", "svc-ekb-family4-a6", "Семейное фото · 4 радужки · A6", "Четыре радужки, печать A6.", 1600, "A6", "/images/products/svc-family4.webp", 10),
    ("Екатеринбург", "Съёмка", "svc-ekb-family4-a5", "Семейное фото · 4 радужки · A5", "Четыре радужки, печать A5.", 1700, "A5", "/images/products/svc-family4.webp", 11),
    ("Екатеринбург", "Съёмка", "svc-ekb-family4-a4", "Семейное фото · 4 радужки · A4", "Четыре радужки, печать A4.", 2100, "A4", "/images/products/svc-family4.webp", 12),
    ("Екатеринбург", "Съёмка", "svc-ekb-family4-xl", "Семейное фото · 4 радужки · крупный формат", "Четыре радужки, крупный формат.", 2500, "крупный", "/images/products/svc-family4-xl.webp", 13),
    ("Екатеринбург", "Съёмка", "svc-ekb-docs-photo", "Фото на документы", "Паспорт, загранпаспорт, виза, удостоверения.", 400, "комплект", "/images/products/svc-docs-photo-v2.jpg", 14),
    # —— ЕКБ · Полароид ——
    ("Екатеринбург", "Полароид", "prd-ekb-polaroid-2", "Полароид · 2 фото", "Формат 7,5 × 10 см. Комплект из двух фото.", 1000, "7,5×10", "/images/eyes/gallery/eye-02.webp", 1),
    # —— ЕКБ · Дополнительно ——
    ("Екатеринбург", "Дополнительно", "prd-ekb-frame-a6", "Рамка для фото · A6", "Рамка под формат A6.", 350, "A6", "/images/products/card-frame-a6.webp", 1),
    ("Екатеринбург", "Дополнительно", "prd-ekb-frame-a5", "Рамка для фото · A5", "Рамка под формат A5.", 400, "A5", "/images/products/card-frame-a5.webp", 2),
    ("Екатеринбург", "Дополнительно", "prd-ekb-frame-a4", "Рамка для фото · A4", "Рамка под формат A4.", 450, "A4", "/images/products/card-frame-a4.webp", 3),
    ("Екатеринбург", "Дополнительно", "prd-ekb-digital", "Электронная версия фото", "Отправка на почту или в мессенджер.", 200, "", "/images/products/card-digital.webp", 4),
    ("Екатеринбург", "Дополнительно", "prd-ekb-design", "Дизайн", "Художественное оформление работы.", 500, "", "/images/eyes/gallery/eye-22.webp", 5),
    # —— ЕКБ · Сувениры ——
    ("Екатеринбург", "Сувениры", "prd-ekb-keychain", "Брелок", "Сувенир с вашей радужкой.", 700, "", "/images/products/card-keychain.webp", 1),
    ("Екатеринбург", "Сувениры", "prd-ekb-pendant", "Кулон", "Кулон с вашей радужкой.", 700, "", "/images/eyes/gallery/eye-10.webp", 2),
    ("Екатеринбург", "Сувениры", "prd-ekb-sticker-square", "Квадратный стикер", "Стикер с радужкой.", 400, "", "/images/eyes/gallery/eye-09.webp", 3),
    ("Екатеринбург", "Сувениры", "prd-ekb-sticker-round", "Круглый стикер", "Круглый стикер с радужкой.", 300, "", "/images/eyes/gallery/eye-34.webp", 4),
    ("Екатеринбург", "Сувениры", "prd-ekb-magnet", "Магнит", "Магнит с радужкой.", 700, "", "/images/eyes/gallery/eye-37.webp", 5),
    # —— ЕКБ · Глянец ——
    ("Екатеринбург", "Глянец", "prd-ekb-glossy-a6", "Фотопечать глянец · A6", "10 × 15 см.", 40, "10×15", "/images/products/card-glossy-a6.webp", 1),
    ("Екатеринбург", "Глянец", "prd-ekb-glossy-a5", "Фотопечать глянец · A5", "15 × 21 см.", 50, "15×21", "/images/products/card-glossy-a5.webp", 2),
    ("Екатеринбург", "Глянец", "prd-ekb-glossy-a4", "Фотопечать глянец · A4", "21 × 29,7 см.", 60, "A4", "/images/products/card-glossy-a4.webp", 3),
    ("Екатеринбург", "Глянец", "prd-ekb-glossy-a3", "Фотопечать глянец · A3", "29,7 × 42 см.", 70, "A3", "/images/products/card-glossy-a3.webp", 4),
    # —— ЕКБ · Документы ——
    ("Екатеринбург", "Документы", "prd-ekb-doc-bw", "Печать документов A4 · ч/б", "С любых носителей.", 15, "A4", "/images/products/card-doc-bw.webp", 1),
    ("Екатеринбург", "Документы", "prd-ekb-doc-color", "Печать документов A4 · цвет", "С любых носителей.", 30, "A4", "/images/products/card-doc-color.webp", 2),
    ("Екатеринбург", "Документы", "prd-ekb-laminate-a6", "Ламинация · A6", "Ламинация формата A6.", 150, "A6", "/images/products/card-laminate-a6.webp", 3),
    ("Екатеринбург", "Документы", "prd-ekb-laminate-a5", "Ламинация · A5", "Ламинация формата A5.", 200, "A5", "/images/products/card-laminate-a5.webp", 4),
    ("Екатеринбург", "Документы", "prd-ekb-laminate-a4", "Ламинация · A4", "Ламинация формата A4.", 300, "A4", "/images/products/card-laminate-a4.webp", 5),
    # —— Тюмень · Съёмка ——
    ("Тюмень", "Съёмка", "svc-tm-individual-a6", "Индивидуальное фото радужки · A6", "Одна радужка, печать A6.", 700, "A6", "/images/products/svc-individual-a6.webp", 1),
    ("Тюмень", "Съёмка", "svc-tm-individual-a5", "Индивидуальное фото радужки · A5", "Одна радужка, печать A5.", 800, "A5", "/images/products/svc-individual-a5.webp", 2),
    ("Тюмень", "Съёмка", "svc-tm-individual-a4", "Индивидуальное фото радужки · A4", "Одна радужка, печать A4.", 900, "A4", "/images/products/svc-individual-a4.webp", 3),
    ("Тюмень", "Съёмка", "svc-tm-pair-a6", "Парное фото двух радужек · A6", "Две радужки, печать A6.", 1000, "A6", "/images/products/svc-pair-a6.webp", 4),
    ("Тюмень", "Съёмка", "svc-tm-pair-a5", "Парное фото двух радужек · A5", "Две радужки, печать A5.", 1100, "A5", "/images/products/svc-pair-a5.webp", 5),
    ("Тюмень", "Съёмка", "svc-tm-pair-a4", "Парное фото двух радужек · A4", "Две радужки, печать A4.", 1300, "A4", "/images/products/svc-pair-a4.webp", 6),
    ("Тюмень", "Съёмка", "svc-tm-family3-a6", "Семейное фото · 3 радужки · A6", "Три радужки, печать A6.", 1300, "A6", "/images/products/svc-family3.webp", 7),
    ("Тюмень", "Съёмка", "svc-tm-family3-a5", "Семейное фото · 3 радужки · A5", "Три радужки, печать A5.", 1400, "A5", "/images/products/svc-family3.webp", 8),
    ("Тюмень", "Съёмка", "svc-tm-family3-a4", "Семейное фото · 3 радужки · A4", "Три радужки, печать A4.", 1700, "A4", "/images/products/svc-family3.webp", 9),
    ("Тюмень", "Съёмка", "svc-tm-family4-a6", "Семейное фото · 4 радужки · A6", "Четыре радужки, печать A6.", 1600, "A6", "/images/products/svc-family4.webp", 10),
    ("Тюмень", "Съёмка", "svc-tm-family4-a5", "Семейное фото · 4 радужки · A5", "Четыре радужки, печать A5.", 1700, "A5", "/images/products/svc-family4.webp", 11),
    ("Тюмень", "Съёмка", "svc-tm-family4-a4", "Семейное фото · 4 радужки · A4", "Четыре радужки, печать A4.", 2100, "A4", "/images/products/svc-family4.webp", 12),
    ("Тюмень", "Съёмка", "svc-tm-family4-xl", "Семейное фото · 4 радужки · крупный формат", "Четыре радужки, крупный формат.", 2500, "крупный", "/images/products/svc-family4-xl.webp", 13),
    # —— Тюмень · Полароид ——
    ("Тюмень", "Полароид", "prd-tm-polaroid-2", "Полароид · 2 фото", "Формат 7,5 × 10 см. Комплект из двух фото.", 1000, "7,5×10", "/images/eyes/gallery/eye-02.webp", 1),
    # —— Тюмень · Дополнительно ——
    ("Тюмень", "Дополнительно", "prd-tm-frame-a6", "Рамка для фото · A6", "Рамка под формат A6.", 350, "A6", "/images/products/card-frame-a6.webp", 1),
    ("Тюмень", "Дополнительно", "prd-tm-frame-a5", "Рамка для фото · A5", "Рамка под формат A5.", 400, "A5", "/images/products/card-frame-a5.webp", 2),
    ("Тюмень", "Дополнительно", "prd-tm-frame-a4", "Рамка для фото · A4", "Рамка под формат A4.", 450, "A4", "/images/products/card-frame-a4.webp", 3),
    ("Тюмень", "Дополнительно", "prd-tm-digital", "Электронная версия фото", "Отправка на почту или в мессенджер.", 200, "", "/images/products/card-digital.webp", 4),
    ("Тюмень", "Дополнительно", "prd-tm-design", "Дизайн", "Художественное оформление работы.", 500, "", "/images/eyes/gallery/eye-22.webp", 5),
    # —— Тюмень · Сувениры ——
    ("Тюмень", "Сувениры", "prd-tm-keychain", "Брелок", "Сувенир с вашей радужкой.", 700, "", "/images/products/card-keychain.webp", 1),
    ("Тюмень", "Сувениры", "prd-tm-pendant", "Кулон", "Кулон с вашей радужкой.", 700, "", "/images/eyes/gallery/eye-10.webp", 2),
    ("Тюмень", "Сувениры", "prd-tm-sticker-square", "Квадратный стикер", "Стикер с радужкой.", 400, "", "/images/eyes/gallery/eye-09.webp", 3),
    ("Тюмень", "Сувениры", "prd-tm-sticker-round", "Круглый стикер", "Круглый стикер с радужкой.", 300, "", "/images/eyes/gallery/eye-34.webp", 4),
    ("Тюмень", "Сувениры", "prd-tm-magnet", "Магнит", "Магнит с радужкой.", 700, "", "/images/eyes/gallery/eye-37.webp", 5),
    # —— Тюмень · Глянец ——
    ("Тюмень", "Глянец", "prd-tm-glossy-a6", "Фотопечать глянец · A6", "10 × 15 см.", 40, "10×15", "/images/products/card-glossy-a6.webp", 1),
    ("Тюмень", "Глянец", "prd-tm-glossy-a5", "Фотопечать глянец · A5", "15 × 21 см.", 50, "15×21", "/images/products/card-glossy-a5.webp", 2),
    ("Тюмень", "Глянец", "prd-tm-glossy-a4", "Фотопечать глянец · A4", "21 × 29,7 см.", 60, "A4", "/images/products/card-glossy-a4.webp", 3),
    ("Тюмень", "Глянец", "prd-tm-glossy-a3", "Фотопечать глянец · A3", "29,7 × 42 см.", 70, "A3", "/images/products/card-glossy-a3.webp", 4),
    # —— Тюмень · Документы ——
    ("Тюмень", "Документы", "prd-tm-doc-bw", "Печать документов A4 · ч/б", "С любых носителей.", 15, "A4", "/images/products/card-doc-bw.webp", 1),
    ("Тюмень", "Документы", "prd-tm-doc-color", "Печать документов A4 · цвет", "С любых носителей.", 30, "A4", "/images/products/card-doc-color.webp", 2),
    ("Тюмень", "Документы", "prd-tm-laminate-a6", "Ламинация · A6", "Ламинация формата A6.", 150, "A6", "/images/products/card-laminate-a6.webp", 3),
    ("Тюмень", "Документы", "prd-tm-laminate-a5", "Ламинация · A5", "Ламинация формата A5.", 200, "A5", "/images/products/card-laminate-a5.webp", 4),
    ("Тюмень", "Документы", "prd-tm-laminate-a4", "Ламинация · A4", "Ламинация формата A4.", 300, "A4", "/images/products/card-laminate-a4.webp", 5),
]

HEADERS = [
    "Город",
    "Блок",
    "ID",
    "Название",
    "Описание",
    "Цена ₽",
    "Размер",
    "Фото (путь)",
    "Порядок",
    "Показывать",
]


def main():
    wb = Workbook()
    ws = wb.active
    ws.title = "Прайс заявки"
    ws.sheet_view.showGridLines = False

    ws.merge_cells("A1:J1")
    ws["A1"] = "ПРАЙС ИЗ БЛОКА «ОСТАВЬТЕ ЗАЯВКУ НА СЪЁМКУ»"
    ws["A1"].font = Font(name="Calibri", bold=True, size=16, color="16181D")
    ws.row_dimensions[1].height = 28

    ws.merge_cells("A2:J2")
    ws["A2"] = (
        "Одна страница — как вкладки в форме: Съёмка / Полароид / Дополнительно / Сувениры / Глянец / Документы. "
        "Фильтруйте по колонкам «Город» и «Блок». Чтобы добавить услугу — заполните жёлтую пустую строку внизу. "
        "Цена — только число, без ₽. Пустая цена = по запросу. Позже можно вставить этот лист в Google Таблицы."
    )
    ws["A2"].font = hint_font
    ws["A2"].fill = hint_fill
    ws["A2"].alignment = wrap
    ws.row_dimensions[2].height = 48

    for col, h in enumerate(HEADERS, 1):
        cell = ws.cell(row=4, column=col, value=h)
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = center
        cell.border = thin

    row = 5
    prev_city = None
    prev_block = None

    for city, block, pid, name, desc, price, size, photo, order in ROWS:
        if city != prev_city:
            ws.merge_cells(start_row=row, start_column=1, end_row=row, end_column=10)
            cell = ws.cell(row=row, column=1, value=f"  {city.upper()}")
            cell.fill = city_fill
            cell.font = city_font
            cell.alignment = Alignment(vertical="center")
            for c in range(2, 11):
                ws.cell(row=row, column=c).fill = city_fill
                ws.cell(row=row, column=c).border = thin
            ws.row_dimensions[row].height = 22
            row += 1
            prev_city = city
            prev_block = None

        if block != prev_block:
            ws.merge_cells(start_row=row, start_column=1, end_row=row, end_column=10)
            cell = ws.cell(row=row, column=1, value=f"  Блок: {block}")
            cell.fill = section_fill
            cell.font = section_font
            for c in range(2, 11):
                ws.cell(row=row, column=c).fill = section_fill
                ws.cell(row=row, column=c).border = thin
            ws.row_dimensions[row].height = 20
            row += 1
            prev_block = block

        values = [city, block, pid, name, desc, price, size, photo, order, "TRUE"]
        for col, val in enumerate(values, 1):
            cell = ws.cell(row=row, column=col, value=val)
            cell.border = thin
            cell.alignment = wrap
            cell.fill = input_fill
        ws.row_dimensions[row].height = 18
        row += 1

    # Пустые строки для новых позиций
    empty_start = row
    for i in range(15):
        for col in range(1, 11):
            cell = ws.cell(row=row, column=col, value=None)
            cell.border = thin
            cell.fill = empty_fill
        row += 1
    empty_end = row - 1

    ws.merge_cells(start_row=row, start_column=1, end_row=row, end_column=10)
    tip = ws.cell(
        row=row,
        column=1,
        value=(
            "↑ Жёлтые строки — для новых услуг. Укажите: Город, Блок (Съёмка/Полароид/…), "
            "уникальный ID, Название, Описание, Цена, Фото, Порядок, TRUE в «Показывать»."
        ),
    )
    tip.font = hint_font
    tip.fill = hint_fill
    tip.alignment = wrap
    ws.row_dimensions[row].height = 32

    dv_city = DataValidation(type="list", formula1='"Екатеринбург,Тюмень"', allow_blank=True)
    ws.add_data_validation(dv_city)
    dv_city.add(f"A{empty_start}:A{empty_end}")

    dv_block = DataValidation(
        type="list",
        formula1='"Съёмка,Полароид,Дополнительно,Сувениры,Глянец,Документы"',
        allow_blank=True,
    )
    ws.add_data_validation(dv_block)
    dv_block.add(f"B{empty_start}:B{empty_end}")

    dv_bool = DataValidation(type="list", formula1='"TRUE,FALSE"', allow_blank=True)
    ws.add_data_validation(dv_bool)
    dv_bool.add(f"J5:J{empty_end}")

    dv_price = DataValidation(
        type="decimal",
        operator="greaterThanOrEqual",
        formula1="0",
        allow_blank=True,
    )
    ws.add_data_validation(dv_price)
    dv_price.add(f"F5:F{empty_end}")

    ws.freeze_panes = "A5"
    ws.auto_filter.ref = f"A4:J{empty_end}"

    widths = [14, 14, 26, 42, 40, 10, 12, 44, 10, 12]
    for i, w in enumerate(widths, 1):
        ws.column_dimensions[get_column_letter(i)].width = w

    wb.save(out)
    print(f"saved {out} ({out.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
