#!/usr/bin/env bash
set -euo pipefail

SRC_DIR="ELEMENTS"
OUT_DIR="public/images"
TMP_DIR="/tmp/undangan-ih-webp"

mkdir -p "$OUT_DIR" "$TMP_DIR"

convert_img() {
  local src_name="$1"
  local out_name="$2"
  local max_width="$3"
  local quality="${4:-82}"

  local src_path="$SRC_DIR/$src_name"
  local tmp_path="$TMP_DIR/$out_name.png"
  local out_path="$OUT_DIR/$out_name.webp"

  if [ ! -f "$src_path" ]; then
    echo "SKIP missing: $src_path"
    return
  fi

  local cur_w
  cur_w=$(sips -g pixelWidth "$src_path" | awk '/pixelWidth/ {print $2}')

  if [ "$cur_w" -gt "$max_width" ]; then
    sips --resampleWidth "$max_width" "$src_path" --out "$tmp_path" >/dev/null
    cwebp -quiet -q "$quality" -m 6 "$tmp_path" -o "$out_path"
  else
    cwebp -quiet -q "$quality" -m 6 "$src_path" -o "$out_path"
  fi

  local before after
  before=$(du -h "$src_path" | awk '{print $1}')
  after=$(du -h "$out_path" | awk '{print $1}')
  echo "OK  $out_name.webp  ($before -> $after)"
}

# Backgrounds
convert_img "LATAR UTAMA.png"          "latar-utama"        1600 80
convert_img "LATAR POLOS.png"          "latar-polos"        1600 80
convert_img "DI ATAS MEJA.png"         "di-atas-meja"       1600 82

# Cover & Opening
convert_img "01. OPEN_PAPER.png"       "open-paper"         1200 84
convert_img "02. BISMILLAH.png"        "bismillah"           875 88
convert_img "03. FLOWER.png"           "flower"             1400 84
convert_img "04. LETTERIH.png"         "letter-ih"           615 88
convert_img "QS.ARRUM21.png"           "qs-arrum-21"        1058 88

# Story Chapter 1 (Jogja - Sumbawa)
convert_img "05. JOGJA - SUMBAWA.png"  "jogja-sumbawa"      1200 84
convert_img "06. STASIUN TUGU.png"     "stasiun-tugu"       1200 84
convert_img "07. PETA JARAK TEMPUH.png" "peta-jarak-tempuh" 1057 85
convert_img "08. PIN FIM.png"          "pin-fim"             300 88
convert_img "09. PIN AHLAN.png"        "pin-ahlan"           333 88

# Story Chapter 2 (Di Atas Meja)
convert_img "10. KORAN PERUNGGU.png"   "koran-perunggu"      995 84
convert_img "11. HPNOTHING.png"        "hp-nothing"         1200 84
convert_img "12. ISTIWALK.png"         "istiwalk"            772 85
convert_img "13. KHITBAH.png"          "khitbah"            1200 84
convert_img "14. MAEM ENAK.png"        "maem-enak"          1100 84
convert_img "15. TAPLAK MEJA SAMARA.png" "taplak-samara"    1600 80

# Ceremony & Closing (crop faded alpha tail below bottom lace on Akad Nikah)
cwebp -quiet -crop 0 0 1920 6820 -resize 1280 0 -q 86 -m 6 "$SRC_DIR/161718. AKAD NIKAH.png" -o "$OUT_DIR/akad-nikah.webp"
echo "OK  akad-nikah.webp  (cropped cleanly)"
convert_img "19. HATI BAHAGIA.png"     "hati-bahagia"       1500 85
convert_img "22.png"                   "qr-lokasi"           700 90

rm -rf "$TMP_DIR"
echo "Done. Total size in $OUT_DIR:"
du -sh "$OUT_DIR"
