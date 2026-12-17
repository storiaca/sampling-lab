"""Summarise results/*.jsonl. Run: npm run analyze"""
import glob
import sys

import pandas as pd

pd.set_option("display.width", 160)
pd.set_option("display.max_columns", 30)

files = sorted(glob.glob("results/*.jsonl"))
if not files:
    sys.exit("No results yet. Run: npm run exp:a (or exp:b / exp:c)")

df = pd.concat([pd.read_json(f, lines=True) for f in files], ignore_index=True)
df["accuracy"] = df["correct"] / df["total"]
df["hallu_rate"] = df["hallucinated"] / df["total"]


def summary(d: pd.DataFrame, by: list[str]) -> pd.DataFrame:
    g = d.groupby(by)
    out = g.agg(
        calls=("run", "size"),
        valid_json=("validJson", "mean"),
        valid_schema=("validSchema", "mean"),
        accuracy=("accuracy", "mean"),
        hallu_rate=("hallu_rate", "mean"),
        avg_ms=("ms", "mean"),
    )
    # consistency: fewer distinct outputs per message across repeats = more consistent
    distinct = (
        d.groupby(by + ["messageId"])["fingerprint"].nunique().groupby(by).mean().rename("distinct_outputs")
    )
    return out.join(distinct).round(3)


for exp, d in df.groupby("experiment"):
    print(f"\n=== Experiment {exp} ===")
    by = ["model", "method", "temperature"]
    print(summary(d, by))
    print("\n-- by difficulty --")
    print(summary(d, by + ["difficulty"]))
