"""
Sample CSV generator & NHANES lab reference extractor helper.
"""
from pathlib import Path
import pandas as pd

DATASETS_DIR = Path(__file__).resolve().parent.parent / "datasets"
DATASETS_DIR.mkdir(parents=True, exist_ok=True)


def create_sample_template_csv():
    sample_path = DATASETS_DIR / "sample_foods_template.csv"
    if sample_path.exists():
        print(f"Template already exists: {sample_path}")
        return
    df = pd.DataFrame(
        [
            {
                "name": "Moong Dal Khichdi (Demo Template)",
                "category": "Indian Meals",
                "serving_description": "1 bowl (200g)",
                "serving_weight_g": 200,
                "calories": 122,
                "protein_g": 4.8,
                "carbs_g": 20.5,
                "fat_g": 2.2,
                "fiber_g": 2.8,
                "sugar_g": 0.6,
                "sodium_mg": 180,
            }
        ]
    )
    df.to_csv(sample_path, index=False)
    print(f"Created dataset template at {sample_path}")


if __name__ == "__main__":
    create_sample_template_csv()
