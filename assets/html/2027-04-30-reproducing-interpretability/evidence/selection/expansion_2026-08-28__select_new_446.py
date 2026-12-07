#!/usr/bin/env python3
"""Select 446 new papers to combine with the frozen legacy set of 54."""

from __future__ import annotations

import argparse
import csv
import json
import math
import random
import re
import unicodedata
from collections import Counter, defaultdict
from difflib import SequenceMatcher
from pathlib import Path


SEED = 20260828
QUOTAS = {
    "direct_identity": 70,
    "circuits_causal": 89,
    "sae_features": 102,
    "probing_representation": 79,
    "steering_editing": 61,
    "reasoning_monitoring": 21,
    "attribution_explanation": 20,
    "safety_monitoring": 4,
}
MIN_SCORE = {
    "direct_identity": 20,
    "circuits_causal": 20,
    "sae_features": 20,
    "probing_representation": 20,
    "steering_editing": 20,
    "reasoning_monitoring": 16,
    "attribution_explanation": 18,
    "safety_monitoring": 9,
}
FAMILY_PRIORITY = [
    "safety_monitoring",
    "reasoning_monitoring",
    "circuits_causal",
    "sae_features",
    "attribution_explanation",
    "probing_representation",
    "steering_editing",
    "direct_identity",
]
FAMILY_ZH = {
    "direct_identity": "综合机械可解释性",
    "circuits_causal": "回路与因果识别",
    "sae_features": "SAE 与特征表征",
    "probing_representation": "探针与内部表征",
    "steering_editing": "激活控制与模型编辑",
    "reasoning_monitoring": "CoT 忠实性与监测",
    "attribution_explanation": "归因与解释忠实性",
    "safety_monitoring": "安全与内部监测",
}
LEAP_ZH = {
    "direct_identity": "可读内部结构 → 已识别真实机制",
    "circuits_causal": "局部干预/归因图 → 唯一且完整的因果机制",
    "sae_features": "稀疏/可命名特征 → 忠实且稳定的模型表征",
    "probing_representation": "可解码信息 → 模型实际使用该信息",
    "steering_editing": "可控输出变化 → 定向、稳定且无副作用的机制干预",
    "reasoning_monitoring": "可读推理轨迹 → 忠实反映内部计算",
    "attribution_explanation": "归因/理由看似合理 → 解释忠实、稳定且完备",
    "safety_monitoring": "内部安全信号可检测 → 可泛化识别并可靠干预风险行为",
}


def norm_title(value: str) -> str:
    value = unicodedata.normalize("NFKC", value or "").lower()
    value = re.sub(r"[^\w]+", " ", value, flags=re.UNICODE)
    return " ".join(value.split())


def quarter(date_text: str) -> str:
    year, month = map(int, date_text[:7].split("-"))
    return f"{year}-Q{(month - 1) // 3 + 1}"


def primary_family(value: str) -> str:
    families = {item.strip() for item in value.split(" | ") if item.strip()}
    for family in FAMILY_PRIORITY:
        if family in families:
            return family
    return "unclassified"


def looks_like_non_empirical_overview(title: str) -> bool:
    lowered = title.lower()
    patterns = [
        r"\ba survey\b",
        r"\bsurvey of\b",
        r"\bsystematic review\b",
        r"\bliterature review\b",
        r"\btutorial\b",
        r"\broadmap\b",
        r"\bposition paper\b",
        r"^position:",
    ]
    return any(re.search(pattern, lowered) for pattern in patterns)


def looks_like_non_llm_primary(title: str) -> bool:
    lowered = title.lower()
    excluded_modalities = [
        "vision-language",
        "vision language",
        "vision",
        "visual",
        "multimodal",
        "multi-modal",
        "image generation",
        "image classification",
        "video",
        "music generation",
        "face",
        "voice",
        "speech",
        "protein",
        "genomic",
    ]
    if any(term in lowered for term in excluded_modalities):
        return True
    explicit_lm = any(
        term in lowered
        for term in ["language model", "llm", "gpt", "llama", "gemma", "qwen", "mistral"]
    )
    non_lm_terms = [
        "time series",
        "vision transformer",
    ]
    return any(term in lowered for term in non_lm_terms) and not explicit_lm


def family_title_gate(family: str, title: str, abstract: str) -> bool:
    lowered = title.lower()
    text = f"{lowered}\n{abstract.lower()}"
    lm_terms = [
        "language model",
        "llm",
        "gpt",
        "llama",
        "gemma",
        "qwen",
        "mistral",
        "transformer",
    ]
    if not any(term in text for term in lm_terms):
        return False
    title_terms = {
        "direct_identity": [
            "interpret",
            "explain",
            "mechanis",
            "circuit",
            "attribution",
            "feature",
            "activation",
            "representation",
            "probe",
            "steer",
        ],
        "circuits_causal": [
            "circuit",
            "causal",
            "patch",
            "attribution",
            "localiz",
            "mechanis",
            "activation",
            "neuron",
            "knowledge",
        ],
        "sae_features": [
            "sparse autoencoder",
            "sae",
            "sparse feature",
            "dictionary",
            "superposition",
            "monosem",
            "polysem",
            "transcoder",
            "feature",
        ],
        "probing_representation": [
            "prob",
            "representation",
            "concept",
            "neuron",
            "internal",
            "encode",
            "linear",
            "subspace",
        ],
        "steering_editing": [
            "steer",
            "edit",
            "unlearn",
            "activation",
            "control",
            "intervention",
            "representation",
            "latent",
        ],
        "reasoning_monitoring": [
            "faith",
            "monitor",
            "chain-of-thought",
            "chain of thought",
            "reasoning trace",
            "hidden reasoning",
            "reasoning process",
            "shortcut",
            "rationale",
        ],
        "attribution_explanation": [
            "attribution",
            "saliency",
            "explan",
            "rationale",
            "faith",
            "interpret",
        ],
        "safety_monitoring": [
            "jailbreak",
            "decept",
            "safety",
            "reward model",
            "monitor",
            "misalign",
            "backdoor",
        ],
    }
    if not any(term in lowered for term in title_terms[family]):
        return False
    if family == "attribution_explanation":
        title_lm_terms = [
            "language model",
            "llm",
            "gpt",
            "llama",
            "gemma",
            "qwen",
            "mistral",
            "transformer",
            "nlp model",
        ]
        if not any(term in lowered for term in title_lm_terms):
            return False
    if family == "safety_monitoring":
        internal_terms = [
            "activation",
            "representation",
            "latent",
            "neuron",
            "mechanistic",
            "reward model",
            "internal",
        ]
        return any(term in lowered for term in internal_terms)
    return True


def allocate_with_minimum(strata: dict[str, list[dict]], quota: int) -> dict[str, int]:
    if quota > sum(len(rows) for rows in strata.values()):
        raise ValueError("quota exceeds eligible pool")
    allocation = {key: 0 for key in strata}
    nonempty = [key for key, rows in strata.items() if rows]
    if quota >= len(nonempty):
        for key in nonempty:
            allocation[key] = 1
    remaining = quota - sum(allocation.values())
    while remaining > 0:
        capacity = {key: len(strata[key]) - allocation[key] for key in strata}
        total_capacity = sum(capacity.values())
        exact = {key: remaining * capacity[key] / total_capacity for key in strata}
        increments = {key: min(capacity[key], math.floor(exact[key])) for key in strata}
        added = sum(increments.values())
        for key, value in increments.items():
            allocation[key] += value
        remaining -= added
        if remaining == 0:
            break
        ranked = sorted(
            strata,
            key=lambda key: (exact[key] - math.floor(exact[key]), capacity[key], key),
            reverse=True,
        )
        progressed = False
        for key in ranked:
            if allocation[key] < len(strata[key]):
                allocation[key] += 1
                remaining -= 1
                progressed = True
                if remaining == 0:
                    break
        if not progressed:
            raise RuntimeError("could not complete allocation")
    return allocation


def write_csv(path: Path, rows: list[dict]) -> None:
    with path.open("w", encoding="utf-8-sig", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--candidate-csv", type=Path, required=True)
    parser.add_argument("--legacy-json", type=Path, required=True)
    parser.add_argument("--output-dir", type=Path, required=True)
    args = parser.parse_args()
    args.output_dir.mkdir(parents=True, exist_ok=True)

    with args.candidate_csv.open(encoding="utf-8-sig", newline="") as handle:
        all_rows = list(csv.DictReader(handle))
    legacy_matrix = json.loads(args.legacy_json.read_text(encoding="utf-8"))
    legacy_header = legacy_matrix[0]
    legacy_rows = [dict(zip(legacy_header, row)) for row in legacy_matrix[1:]]
    legacy_norms = {norm_title(row["标题"]) for row in legacy_rows}

    eligible = []
    exclusions = Counter()
    for row in all_rows:
        if "arXiv" not in row["sources"]:
            exclusions["not_arxiv"] += 1
            continue
        normalized = norm_title(row["title"])
        if normalized in legacy_norms:
            exclusions["exact_legacy_title"] += 1
            continue
        near_legacy_candidates = [
            old
            for old in legacy_norms
            if abs(len(normalized) - len(old)) <= max(8, int(0.12 * len(old)))
            and normalized[:16] == old[:16]
        ]
        if any(SequenceMatcher(None, normalized, old).ratio() >= 0.94 for old in near_legacy_candidates):
            exclusions["near_legacy_title"] += 1
            continue
        if looks_like_non_empirical_overview(row["title"]):
            exclusions["overview_or_survey"] += 1
            continue
        if looks_like_non_llm_primary(row["title"]):
            exclusions["non_llm_primary"] += 1
            continue
        family = primary_family(row["retrieval_families"])
        if family == "unclassified":
            exclusions["unclassified"] += 1
            continue
        if int(row["triage_score"]) < MIN_SCORE[family]:
            exclusions["below_selection_bucket"] += 1
            continue
        if not family_title_gate(family, row["title"], row["abstract"]):
            exclusions["failed_family_title_gate"] += 1
            continue
        item = dict(row)
        item["selection_primary_family"] = family
        item["selection_primary_family_zh"] = FAMILY_ZH[family]
        item["selection_quarter"] = quarter(row["publication_date"])
        eligible.append(item)

    by_family = defaultdict(list)
    for row in eligible:
        by_family[row["selection_primary_family"]].append(row)

    rng = random.Random(SEED)
    selected = []
    family_pool_counts = {}
    for family, quota in QUOTAS.items():
        family_rows = by_family[family]
        family_pool_counts[family] = len(family_rows)
        if len(family_rows) < quota:
            raise ValueError(
                f"quota exceeds eligible pool for {family}: quota={quota}, pool={len(family_rows)}; "
                f"all_pools={family_pool_counts}"
            )
        strata = defaultdict(list)
        for row in family_rows:
            strata[row["selection_quarter"]].append(row)
        allocation = allocate_with_minimum(strata, quota)
        for period in sorted(strata):
            pool = strata[period]
            n = allocation[period]
            for row in rng.sample(pool, n):
                item = dict(row)
                item["selection_stratum"] = f"{family} × {period}"
                item["stratum_population_n"] = len(pool)
                item["stratum_selected_n"] = n
                item["conditional_inclusion_probability"] = f"{n / len(pool):.10f}"
                item["conditional_analysis_weight"] = f"{len(pool) / n:.10f}"
                item["selection_seed"] = SEED
                item["legacy_overlap_check"] = "已排除精确标题及相似度≥0.94的原54版本"
                item["selection_scope_note"] = "从冻结的高相关arXiv候选框分层随机补样；不是全领域无偏样本"
                selected.append(item)

    selected.sort(
        key=lambda row: (
            FAMILY_PRIORITY.index(row["selection_primary_family"]),
            row["selection_quarter"],
            row["title"],
        )
    )
    if len(selected) != 446:
        raise AssertionError(f"expected 446, got {len(selected)}")
    if len({norm_title(row["title"]) for row in selected}) != 446:
        raise AssertionError("duplicate title in selection")

    for index, row in enumerate(selected, start=1):
        row["selection_id"] = f"X{index:03d}"
        row["skeptic_axis"] = FAMILY_ZH[row["selection_primary_family"]]
        row["challenged_inference"] = LEAP_ZH[row["selection_primary_family"]]
        row["reproduction_level"] = "待分级"
        row["estimated_resources"] = "待论文/代码核验"
        row["priority"] = "待筛选"
        row["our_status"] = "新纳入；待题目/摘要复核"
        row["local_status"] = "未建仓"
        row["main_doubt"] = LEAP_ZH[row["selection_primary_family"]]
        row["first_experiment_focus"] = "先核验主张、代码和数据，再设计最小可证伪实验"

    write_csv(args.output_dir / "selected_new_446.csv", selected)
    (args.output_dir / "selected_new_446.json").write_text(
        json.dumps(selected, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    summary = {
        "seed": SEED,
        "legacy_count": len(legacy_rows),
        "selected_new_count": len(selected),
        "combined_target_count": len(legacy_rows) + len(selected),
        "quotas": QUOTAS,
        "eligible_pool_counts": family_pool_counts,
        "selected_counts": dict(Counter(row["selection_primary_family"] for row in selected)),
        "selected_quarters": dict(sorted(Counter(row["selection_quarter"] for row in selected).items())),
        "automatic_exclusion_counts": dict(exclusions),
        "scope_warning": "The fixed legacy 54 plus structured expansion 446 is a hybrid research ledger, not an unbiased field sample.",
    }
    (args.output_dir / "selection_446_summary.json").write_text(
        json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(json.dumps(summary, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
