"""
NutriVoice Python Data Processing Pipeline
Cleans, normalizes units, deduplicates, and converts food nutrition datasets
(USDA FoodData Central, IFCT 2017, Open Food Facts, FAO/INFOODS) into standardized JSON
and RAG-ready knowledge documents.
"""

import json
import re
from pathlib import Path
import pandas as pd

BASE_DIR = Path(__file__).resolve().parent
RAW_DIR = BASE_DIR / "datasets"
OUT_DIR = BASE_DIR / "processed"
OUT_DIR.mkdir(parents=True, exist_ok=True)


def normalize_unit(value, unit: str, target_unit: str = "g"):
    if pd.isna(value):
        return None
    val = float(value)
    u = str(unit or "").strip().lower()
    if target_unit == "g":
        if u in ("mg", "milligram", "milligrams"):
            return round(val / 1000.0, 4)
        if u in ("mcg", "ug", "microgram"):
            return round(val / 1_000_000.0, 6)
        return round(val, 3)
    if target_unit == "mg":
        if u in ("g", "gram", "grams"):
            return round(val * 1000.0, 2)
        if u in ("mcg", "ug"):
            return round(val / 1000.0, 3)
        return round(val, 2)
    return round(val, 3)


def clean_food_dataframe(df: pd.DataFrame, source_name: str, source_url: str) -> list[dict]:
    required_cols = {"name", "calories", "protein_g", "carbs_g", "fat_g"}
    missing = required_cols - set(df.columns)
    if missing:
        raise ValueError(f"Dataset missing required columns: {missing}")

    df = df.copy()
    df["name"] = df["name"].astype(str).str.strip().apply(lambda x: re.sub(r"\s+", " ", x))
    df = df[df["name"] != ""]
    df = df.drop_duplicates(subset=["name"], keep="first")

    for col in ["calories", "protein_g", "carbs_g", "fat_g", "fiber_g", "sugar_g", "sodium_mg"]:
        if col not in df.columns:
            df[col] = 0.0
        df[col] = pd.to_numeric(df[col], errors="coerce").fillna(0.0).clip(lower=0.0)

    records = []
    for _, row in df.iterrows():
        records.append(
            {
                "name": row["name"],
                "category": str(row.get("category", "General")).strip() or "General",
                "servingDescription": str(row.get("serving_description", "100g")).strip() or "100g",
                "servingWeightG": float(row.get("serving_weight_g", 100) or 100),
                "nutrientsPer100g": {
                    "calories": round(float(row["calories"]), 1),
                    "proteinG": round(float(row["protein_g"]), 2),
                    "carbsG": round(float(row["carbs_g"]), 2),
                    "fatG": round(float(row["fat_g"]), 2),
                    "fiberG": round(float(row["fiber_g"]), 2),
                    "sugarG": round(float(row["sugar_g"]), 2),
                    "sodiumMg": round(float(row["sodium_mg"]), 1),
                },
                "source": {
                    "name": source_name,
                    "url": source_url,
                    "isDemoSeed": False,
                },
            }
        )
    return records


def generate_knowledge_documents(records: list[dict]) -> list[dict]:
    docs = []
    for rec in records:
        n = rec["nutrientsPer100g"]
        content = (
            f"{rec['name']} ({rec['category']}) per 100g provides "
            f"{n['calories']} kcal, {n['proteinG']}g protein, {n['carbsG']}g carbohydrates, "
            f"{n['fatG']}g fat, {n['fiberG']}g dietary fiber, and {n['sodiumMg']}mg sodium. "
            f"Source: {rec['source']['name']}."
        )
        docs.append(
            {
                "category": "food_nutrition",
                "title": rec["name"],
                "content": content,
                "metadata": {
                    "sourceName": rec["source"]["name"],
                    "sourceUrl": rec["source"]["url"],
                    "tags": [rec["category"].lower()],
                },
            }
        )
    return docs


def run_pipeline():
    csv_files = list(RAW_DIR.glob("*.csv"))
    if not csv_files:
        print(f"No raw CSV files found in {RAW_DIR}. Place USDA/IFCT/OpenFoodFacts CSVs there and re-run.")
        return

    all_foods = []
    for csv_path in csv_files:
        print(f"Processing {csv_path.name}...")
        df = pd.read_csv(csv_path)
        cleaned = clean_food_dataframe(df, source_name=csv_path.stem, source_url="https://fdc.nal.usda.gov/")
        all_foods.extend(cleaned)

    out_foods = OUT_DIR / "standardized_foods.json"
    out_docs = OUT_DIR / "knowledge_documents.json"

    with open(out_foods, "w", encoding="utf-8") as f:
        json.dump(all_foods, f, indent=2, ensure_ascii=False)

    docs = generate_knowledge_documents(all_foods)
    with open(out_docs, "w", encoding="utf-8") as f:
        json.dump(docs, f, indent=2, ensure_ascii=False)

    print(f"Done! Exported {len(all_foods)} food items to {out_foods} and {len(docs)} RAG docs to {out_docs}.")


if __name__ == "__main__":
    run_pipeline()
