# Data Provenance & Copyright Compliance

## Canonical structural reference

`docs/archive/Al-Mathurat-JAKIM.pdf` (44 pages, Cetakan Keempat 2013 Edisi Baru, © JABATAN
KEMAJUAN ISLAM MALAYSIA) is used **only** for canonical item order, section structure, and
repetition counts.

Page 2 of that PDF states:

> "Hakcipta terpelihara. Tidak dibenarkan mengeluar ulang mana-mana bahagian artikel,
> ilustrasi, dan isi kandungan buku ini dalam apa juga bentuk dan dengan cara apa jua sama ada
> secara elektronik, fotokopi, mekanik, rakaman atau cara lain sebelum mendapat izin bertulis
> daripada Ketua Pengarah, Jabatan Kemajuan Islam Malaysia"

Therefore this project copies **zero** verbatim Malay prose, translations, or illustrations from
the JAKIM PDF. Any future use of JAKIM text requires prior written permission from the Ketua
Pengarah, JAKIM.

## Quranic Arabic text

Uthmani Arabic verses are sourced from open-licensed Tanzil Uthmani / Quran.com text
(CC-BY 4.0) and public-domain Quranic recitation material:

- Tanzil: https://tanzil.net
- Quran.com: https://quran.com

## Translations and transliteration

- Malay (`malayChildFriendly`) and English (`englishChildFriendly`) translations were newly
  authored for NurMathurat Ceria in original, child-friendly wording.
- Rumi transliterations were newly authored for this project.
- No third-party translation is copied.

## Zikir and doa

Sunnah zikir and doa references are cited (`sourceRef`, e.g. HR. Muslim, HR. Bukhari). The
Arabic wording, transliteration, and translations are original project renderings.

## Status

- Data file: `src/data/alMathurat.v1.json` (schema version 1, 41 items).
- Sughra subset: 25 items. Kubra: all 41 items.
- Slot-variant phrases: `Asbahna`/`Amsaina`, `asbahtu`/`amsaitu`, `asbaha`/`amsa`,
  `iqbalu naharika`/`iqbalu lailika`.
