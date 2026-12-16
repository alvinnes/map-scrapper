import re
import pandas as pd
from sqlalchemy import create_engine, text

# --- KONFIGURASI ---
INPUT_CSV = "hasil_scraping.csv"
OUTPUT_SQL = "scraped_data.sql"

BUAT_FILE_SQL = True
INSERT_KE_DB = True

# Konfigurasi MariaDB (dipakai jika INSERT_KE_DB = True)
DB_USER = "ipin"
DB_PASSWORD = "s0t0kudus"
DB_HOST = "127.0.0.1"
DB_PORT = 3306
DB_NAME = "gosom"
TABLE_NAME = "scraped_maps"


def buat_link_wa(no_hp):
  if pd.isna(no_hp):
    return None
  angka = re.sub(r"\D", "", str(no_hp))
  if angka.startswith("0"):
    angka = "62" + angka[1:]
  elif angka.startswith("8"):
    angka = "62" + angka
  return f"https://wa.me/{angka}" if angka.startswith("628") else None


def escape_sql(val):
  if val is None or pd.isna(val) or str(val).strip() == "":
    return "NULL"
  teks = str(val).strip()
  teks = teks.replace("\\", "\\\\").replace("'", "\\'")
  return f"'{teks}'"


def siapkan_data(csv_path):
  df = pd.read_csv(csv_path, low_memory=False)
  total_awal = len(df)

  # 1. Filter: belum memiliki website (skip yang sudah punya website)
  kemungkinan_web = ["website", "web_site", "url", "Website"]
  kolom_web = next((c for c in kemungkinan_web if c in df.columns), None)

  if kolom_web:
    tanpa_web = df[kolom_web].fillna("").astype(str).str.strip() == ""
    df = df[tanpa_web].copy()

  # 2. Filter: wajib memiliki nomor HP
  if "phone" in df.columns:
    hp_bersih = df["phone"].fillna("").astype(str).str.strip()
    ada_hp = (
        (hp_bersih != "")
        & (~hp_bersih.str.lower().isin(["nan", "none", "null", "-"]))
        & (hp_bersih.str.contains(r"\d", regex=True))
    )
    df = df[ada_hp].copy()

  # 3. Ambil kolom yang sesuai dengan tabel Anda (id auto-increment, jadi tidak perlu di-insert)
  kolom_target = ["link", "title", "category", "address", "phone"]
  for col in kolom_target:
    if col not in df.columns:
      df[col] = None

  df_clean = df[kolom_target].copy()

  for col in kolom_target:
    df_clean[col] = df_clean[col].apply(
        lambda x: None if pd.isna(x) or str(x).strip() == "" else str(x).strip()
    )

  # Buang baris tanpa link, lalu hapus duplikat link di dalam file CSV
  df_clean = df_clean[df_clean["link"].notna()].drop_duplicates(subset=["link"])
  df_clean["link_wa"] = df_clean["phone"].apply(buat_link_wa)
  df_clean = df_clean.astype(object).where(pd.notna(df_clean), None)

  return df_clean, total_awal


def export_ke_sql(df_clean, sql_path, table_name):
  lines = [
      "SET NAMES utf8mb4;",
      "START TRANSACTION;",
      "",
  ]

  for row in df_clean.to_dict(orient="records"):
    vals = ", ".join([
        escape_sql(row["link"]),
        escape_sql(row["title"]),
        escape_sql(row["category"]),
        escape_sql(row["address"]),
        escape_sql(row["phone"]),
        escape_sql(row["link_wa"]),
    ])
    lines.append(
        f"INSERT INTO `{table_name}` (`link`, `title`, `category`, `address`,"
        f" `phone`, `link_wa`) VALUES ({vals});"
    )

  lines.extend([
      "",
      "COMMIT;",
      "",
  ])

  with open(sql_path, "w", encoding="utf-8") as f:
    f.write("\n".join(lines))


def insert_ke_mariadb(df_clean):
  engine = create_engine(
      f"mysql+pymysql://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}?charset=utf8mb4"
  )
  rows = df_clean.to_dict(orient="records")

  query = text(f"""
        INSERT INTO `{TABLE_NAME}` (`link`, `title`, `category`, `address`, `phone`, `link_wa`)
        VALUES (:link, :title, :category, :address, :phone, :link_wa)
    """)

  with engine.begin() as conn:
    conn.execute(query, rows)


def main():
  df_clean, total_awal = siapkan_data(INPUT_CSV)
  print(f"Total baris CSV awal       : {total_awal}")
  print(f"Lolos filter (tanpa web+HP): {len(df_clean)}")

  if df_clean.empty:
    print("Tidak ada data yang lolos filter.")
    return

  if BUAT_FILE_SQL:
    export_ke_sql(df_clean, OUTPUT_SQL, TABLE_NAME)
    print(f"File SQL berhasil dibuat   : {OUTPUT_SQL}")

  if INSERT_KE_DB:
    insert_ke_mariadb(df_clean)
    print(f"Data berhasil masuk ke     : {DB_NAME}.{TABLE_NAME}")


if __name__ == "__main__":
  main()