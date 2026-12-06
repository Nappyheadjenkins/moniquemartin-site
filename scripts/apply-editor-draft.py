"""Write content saved in the claude.ai site editor back into the site's files.

Usage: python3 scripts/apply-editor-draft.py draft.json [blob_dir]
draft.json is the editor's site/draft (or site/live) document. Photos uploaded in
the editor are referenced as /_blob/<id>; put those files in blob_dir named <id>.<ext>
and they are copied into src/media/uploads/.
"""
import json, os, re, sys, shutil, glob
import yaml

def slugify(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-") or "project"

def dump_md(path, front, body):
    with open(path, "w") as f:
        f.write("---\n" + yaml.safe_dump(front, allow_unicode=True, sort_keys=False, width=1000) + "---\n" + (body or "").strip() + "\n")

state = json.load(open(sys.argv[1]))
blob_dir = sys.argv[2] if len(sys.argv) > 2 else None
os.makedirs("src/media/uploads", exist_ok=True)

def fix(v):
    if isinstance(v, str) and v.startswith("/_blob/"):
        bid = v.split("/")[-1]
        found = glob.glob(os.path.join(blob_dir or "", bid + ".*")) if blob_dir else []
        if not found:
            sys.exit("missing uploaded photo " + bid)
        name = os.path.basename(found[0])
        shutil.copy(found[0], "src/media/uploads/" + name)
        return "/media/uploads/" + name
    if isinstance(v, dict):
        return {k: fix(x) for k, x in v.items()}
    if isinstance(v, list):
        return [fix(x) for x in v]
    return v

state = fix(state)
json.dump(state["site"], open("src/_data/site.json", "w"), ensure_ascii=False, indent=2)
json.dump(state["home"], open("src/_data/home.json", "w"), ensure_ascii=False, indent=2)
about = dict(state["about"]); body = about.pop("body", "")
dump_md("src/about.md", {"layout": "about.njk", "permalink": "/about/", "title": "About", **about}, body)

keep = set()
for i, w in enumerate(state["work"]):
    w = dict(w); body = w.pop("body", ""); slug = w.pop("slug", "") or slugify(w.get("title", ""))
    while slug in keep: slug += "-2"
    keep.add(slug)
    w["order"] = i + 1
    w = {k: v for k, v in w.items() if v not in ("", None, [])}
    dump_md(f"src/work/{slug}.md", w, body)
for p in glob.glob("src/work/*.md"):
    if os.path.basename(p)[:-3] not in keep:
        os.remove(p)
print("applied", len(keep), "projects")
