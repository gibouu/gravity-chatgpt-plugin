"""Validate the distributable files and produce a Plugin Creator archive."""
import argparse
import json
import shutil
import subprocess
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

ROOT = Path(__file__).resolve().parents[1]
manifest = json.loads((ROOT / "plugin.json").read_text())
settings = manifest["extensions"]["com.openai"]
interface = settings["interface"]
assert len(interface["shortDescription"]) <= 30
assert 1 <= len(interface["defaultPrompt"]) <= 3
mcp = json.loads((ROOT / "mcp.json").read_text())["mcpServers"]["gravity"]
assert (mcp["type"], mcp["url"]) == ("streamable-http", "https://app.buildgravity.co/api/mcp")
assert mcp["extensions"]["com.openai"]["auth"]["client"]["mode"] == "dcr"
skills = sorted(ROOT.glob("skills/*/SKILL.md"))
assert {p.parent.name for p in skills} == {"onboard-gravity", "network-brief", "find-intro-path", "plan-outreach", "find-reachable-buyers", "watch-network", "prepare-for-meeting"}
assert ROOT / settings["onboardingSkill"] in skills
assets = {ROOT / interface[name] for name in ("logo", "composerIcon")}
files = sorted([ROOT / "plugin.json", ROOT / "mcp.json", *assets, *skills])
for file in files:
    assert file.resolve().is_relative_to(ROOT) and file.is_file() and not file.is_symlink(), file
for skill in skills:
    opening, frontmatter, body = skill.read_text().split("---", 2)
    assert not opening and body.strip(), skill
    command = ["ruby", "-ryaml", "-rjson", "-e", "puts JSON.generate(YAML.safe_load(STDIN.read))"]
    meta = json.loads(subprocess.check_output(command, input=frontmatter, text=True))
    assert meta["name"] == skill.parent.name and meta["description"].strip(), skill
out = ROOT / "dist" / f"{manifest['name']}-{manifest['version']}.zip"
out.parent.mkdir(exist_ok=True)
with ZipFile(out, "w", compression=ZIP_DEFLATED) as bundle:
    for file in files:
        bundle.write(file, file.relative_to(ROOT))
with ZipFile(out) as bundle:
    assert bundle.testzip() is None
    assert set(bundle.namelist()) == {str(p.relative_to(ROOT)) for p in files}
    for file in files:
        assert bundle.read(str(file.relative_to(ROOT))) == file.read_bytes()
print(f"{out} ({len(skills)} skills, {len(files)} verified files)")

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--demo-marketplace", action="store_true", help="Also create a repo marketplace using the fictional loopback server.")
if parser.parse_args().demo_marketplace:
    catalog = ROOT / "dist" / "demo-marketplace"
    plugin = catalog / "plugins" / manifest["name"]
    for source in files:
        target = plugin / source.relative_to(ROOT)
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(source, target)
    demo_manifest = json.loads((plugin / "plugin.json").read_text())
    view = demo_manifest["extensions"]["com.openai"]["interface"]
    view["displayName"] = "Gravity Local Demo"
    view["shortDescription"] = "Explore a fictional network"
    (plugin / "plugin.json").write_text(json.dumps(demo_manifest, indent=2) + "\n")
    demo_mcp = json.loads((plugin / "mcp.json").read_text())
    demo_mcp["mcpServers"]["gravity"] = {
        "type": "streamable-http",
        "url": "http://127.0.0.1:4317/mcp",
    }
    (plugin / "mcp.json").write_text(json.dumps(demo_mcp, indent=2) + "\n")
    index = catalog / ".agents" / "plugins" / "marketplace.json"
    index.parent.mkdir(parents=True, exist_ok=True)
    entry = {
        "name": manifest["name"],
        "source": {"source": "local", "path": "./plugins/" + manifest["name"]},
    }
    index.write_text(json.dumps({"name": "gravity-local", "interface": {"displayName": "Gravity local review"}, "plugins": [entry]}, indent=2) + "\n")
    print(f"Local marketplace for an on-device client: {catalog}")
