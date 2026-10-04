candidates = [
    {"id": 1, "target_language": "English"},
    {"id": 2, "target_language": "French"},
    {"id": 3, "target_language": "English"},
]
user = {"id": 1, "target_language": "English"}

def eligible_candidates(user: dict, candidates: list[dict]) -> list[dict]:
    result = []
    for cand in candidates:
        if candidate["id"] != user["id"] and candidate["target_language"] == user["target_language"]:
            result.append(cand)
    return result

print(eligible_candidates(user, candidates))
