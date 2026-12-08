#!/usr/bin/env python3
"""Read-only structural checks; not a numerical or scientific validator."""
import argparse
import json
import math
import sys
from pathlib import Path


def validate(record, root):
    errors = []

    def require(ok, message):
        if not ok:
            errors.append(message)

    def nonempty(value):
        return isinstance(value, str) and bool(value.strip())

    if not isinstance(record, dict):
        return ["record must be a JSON object"]
    schema = record.get("schema_version")
    require(type(schema) is int and schema in [1, 2], "schema_version must be integer 1 or 2")
    for section, fields in {"paper": ["id", "source"], "claim": ["id", "text", "source_location"]}.items():
        obj = record.get(section)
        if not isinstance(obj, dict):
            errors.append(f"{section} must be an object")
            continue
        for key in fields:
            require(nonempty(obj.get(key)), f"{section}.{key} must be nonempty")
    for key in ["execution", "coverage", "verification", "finding"]:
        require(isinstance(record.get(key), dict), f"{key} must be an object")
    if any(not isinstance(record.get(k), dict) for k in ["execution", "coverage", "verification", "finding"]):
        return errors
    execution, coverage, verification, finding = (record[k] for k in ["execution", "coverage", "verification", "finding"])
    kind = execution.get("kind")
    status = execution.get("status")
    require(kind in ["material_scan", "static", "run"], "invalid execution.kind")
    require(status in ["planned", "submitted", "completed", "blocked", "failed"], "invalid execution.status")
    modes = record.get("modes")
    modes_ok = isinstance(modes, list) and all(isinstance(x, str) and x in ["M", "I", "G", "C"] for x in modes)
    require(modes_ok, "modes must contain only M, I, G, C")
    if modes_ok:
        require(len(set(modes)) == len(modes), "duplicate modes")
        require(bool(modes) or kind == "material_scan", "audit checks need at least one mode")
    require(isinstance(record.get("objects"), list), "objects must be a list")
    if kind == "run" and status == "completed":
        require(type(execution.get("exit_code")) is int and execution["exit_code"] == 0, "completed run requires integer exit_code 0")
        require(nonempty(execution.get("command")), "completed run requires its command")

    evidence = record.get("evidence")
    ids = set()
    root = Path(root).resolve()
    if not isinstance(evidence, list):
        errors.append("evidence must be a list")
        evidence = []
    for item in evidence:
        if not isinstance(item, dict):
            errors.append("evidence entries must be objects")
            continue
        ident = item.get("id")
        if not nonempty(ident):
            errors.append("evidence id must be nonempty")
        else:
            require(ident not in ids, f"duplicate evidence id: {ident}")
            ids.add(ident)
        require(nonempty(item.get("description")), "evidence description must be nonempty")
        path = item.get("path")
        if not nonempty(path):
            errors.append("evidence path must be nonempty")
            continue
        p = Path(path)
        target = (root / p).resolve()
        contained = not p.is_absolute() and target.is_relative_to(root)
        require(contained, f"evidence path must stay inside root: {path}")
        if contained:
            require(target.is_file(), f"evidence file missing: {path}")

    def check_refs(refs, label, required=False):
        valid = isinstance(refs, list) and all(isinstance(x, str) for x in refs)
        require(valid, f"{label} must be a list of evidence IDs")
        if valid:
            require(not required or bool(refs), f"{label} needs evidence")
            for ref in refs:
                require(ref in ids, f"unknown evidence ID in {label}: {ref}")

    require(nonempty(coverage.get("unit")), "coverage.unit must state the counted unit or why counts are inapplicable")
    counts = [coverage.get(k) for k in ["expected", "observed", "excluded"]]
    if not all(x is None for x in counts):
        valid = all(type(x) is int and x >= 0 for x in counts)
        require(valid, "coverage counts must all be nonnegative integers or all null")
        if valid:
            expected, observed, excluded = counts
            require(observed + excluded <= expected, "coverage exceeds expected denominator")
            if status == "completed":
                require(observed + excluded == expected, "completed coverage must account for every planned unit")
            if excluded:
                require(nonempty(coverage.get("exclusion_reason")), "excluded units need a reason")

    vstatus = verification.get("status")
    require(vstatus in ["pending", "passed", "failed", "not_applicable"], "invalid verification.status")
    checks = verification.get("checks")
    if not isinstance(checks, list):
        errors.append("verification.checks must be a list")
        checks = []
    for check in checks:
        if not isinstance(check, dict):
            errors.append("verification checks must be objects")
            continue
        require(nonempty(check.get("name")), "verification check needs name")
        require(type(check.get("passed")) is bool, "verification check passed must be boolean")
        check_refs(check.get("evidence"), "verification check evidence", required=True)
    if vstatus == "passed":
        require(bool(checks) and all(isinstance(x, dict) and x.get("passed") is True for x in checks), "passed verification requires passing checks")
        require(status == "completed", "passed verification requires completed work")

    outcome = finding.get("outcome")
    require(outcome in ["supported", "supported_with_limits", "counterexample_or_defect", "unresolved"], "invalid finding.outcome")
    require(nonempty(finding.get("summary")), "finding.summary must be nonempty")
    require(nonempty(finding.get("scope")), "finding.scope must be nonempty")
    blockers = finding.get("blockers")
    require(isinstance(blockers, list) and all(nonempty(x) for x in blockers), "finding.blockers must be a list of nonempty strings")
    check_refs(finding.get("evidence"), "finding.evidence", required=outcome != "unresolved")
    if outcome == "unresolved":
        require(isinstance(blockers, list) and bool(blockers), "unresolved finding needs a concrete remaining step")
    else:
        require(status == "completed" and vstatus == "passed", "scientific finding requires completed work and passed verification")
        require(kind != "material_scan", "material-only scan cannot produce a scientific verdict")
    if schema == 2:
        claim = record.get("claim", {})
        if isinstance(claim, dict):
            require(nonempty(claim.get("author_statement")), "claim.author_statement needs the exact source statement")
            for field in ["conditions", "stated_limits"]:
                values = claim.get(field)
                require(isinstance(values, list) and all(nonempty(x) for x in values), f"claim.{field} must be a list of nonempty strings")
            require(claim.get("check_type") in ["author_claim", "extension"], "claim.check_type must be author_claim or extension")
        else:
            claim = {}
        assessment = record.get("assessment")
        if not isinstance(assessment, dict):
            errors.append("assessment must be an object")
            return errors
        scope = assessment.get("scope_status")
        require(scope in ["matched", "extension", "policy_excluded", "material_blocked"], "invalid assessment.scope_status")
        if scope in ["matched", "extension"]:
            require((scope == "extension") == (claim.get("check_type") == "extension"), "scope and claim.check_type disagree")
        endpoint = assessment.get("endpoint_kind")
        require(endpoint in ["behavior_change", "correctness", "measurement", "independence", "scope", "causal_response", "materials"], "invalid assessment.endpoint_kind")
        for field in ["endpoint_definition", "decision_rule", "result_identity"]:
            require(nonempty(assessment.get(field)), f"assessment.{field} must be nonempty")
        origin = assessment.get("criterion_origin")
        require(origin in ["author_defined", "predeclared", "posthoc_diagnostic"], "invalid assessment.criterion_origin")
        role = assessment.get("result_role")
        require(role in ["latest_matching", "historical", "diagnostic"], "invalid assessment.result_role")
        if endpoint == "correctness":
            require(nonempty(assessment.get("correctness_reference")), "correctness endpoint requires its reference")
        threshold = assessment.get("threshold")
        if threshold is not None:
            if not isinstance(threshold, dict):
                errors.append("assessment.threshold must be an object or null")
            else:
                require(threshold.get("operator") in ["<", "<=", "=", ">=", ">", "!=", "abs<=", "abs<"], "invalid threshold operator")
                value = threshold.get("value")
                require(type(value) in [int, float] and math.isfinite(value), "threshold value must be finite numeric")
                require(nonempty(threshold.get("unit")), "threshold needs a unit")
        if outcome != "unresolved":
            require(scope in ["matched", "extension"], "policy exclusion or missing materials cannot establish a scientific verdict")
            require(role == "latest_matching", "current scientific finding needs the latest matching result")
        if outcome in ["supported_with_limits", "counterexample_or_defect"] and claim.get("check_type") == "author_claim":
            require(origin != "posthoc_diagnostic", "post-hoc diagnostic alone cannot downgrade the author claim")
        if outcome == "counterexample_or_defect":
            for field in ["source_requirement", "observed_conflict"]:
                require(nonempty(assessment.get(field)), f"defect finding needs assessment.{field}")
        bindings = record.get("headline_bindings")
        require(isinstance(bindings, list), "headline_bindings must be a list")
        if isinstance(bindings, list):
            require(outcome == "unresolved" or bool(bindings), "scientific finding requires headline bindings")
            for binding in bindings:
                if not isinstance(binding, dict):
                    errors.append("headline bindings must be objects")
                    continue
                for field in ["headline", "locator", "unit"]:
                    require(nonempty(binding.get(field)), f"headline binding needs {field}")
                check_refs([binding.get("evidence")], "headline binding evidence", required=True)
                denominator = binding.get("denominator")
                require(denominator is None or (type(denominator) is int and denominator >= 0), "headline denominator must be a nonnegative integer or null")
    return errors


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("record", type=Path)
    parser.add_argument("--root", type=Path, help="Evidence root; defaults to record's parent directory")
    args = parser.parse_args()
    try:
        record = json.loads(args.record.read_text(encoding="utf-8"))
        errors = validate(record, args.root or args.record.parent)
    except (OSError, ValueError, RuntimeError) as exc:
        errors = [f"cannot inspect record: {exc}"]
    print(json.dumps({"record_consistent": not errors, "scientific_validation": "not_performed_by_this_checker", "errors": errors}, indent=2))
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
