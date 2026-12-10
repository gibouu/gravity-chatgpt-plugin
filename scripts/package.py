"""Build a portable Gravity plugin and optional team or demo marketplace."""
import argparse
import json
import subprocess
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
mode = parser.add_mutually_exclusive_group()
mode.add_argument("--submission-candidate", action="store_true",
                  help="Build the separately named public-review ZIP with five positive and three negative cases.")
mode.add_argument("--team-marketplace", type=Path, metavar="NEW_DIR",
                          help="Create a release catalog with the production OAuth connection.")
mode.add_argument("--demo-marketplace", action="store_true",
                          help="Create a local catalog using the fictional loopback server.")
args = parser.parse_args()
if args.team_marketplace and args.team_marketplace.exists():
    parser.error("--team-marketplace needs a new directory to avoid mixing release files")

manifest = json.loads((ROOT / "plugin.json").read_text())
settings = manifest["extensions"]["com.openai"]
interface = settings["interface"]
assert 1 <= len(interface["displayName"]) <= 30
assert 1 <= len(interface["shortDescription"]) <= 30
assert 1 <= len(interface["longDescription"]) <= 4000
prompts = interface["defaultPrompt"]
assert 1 <= len(prompts) <= 3
assert len({" ".join(prompt.split()) for prompt in prompts}) == len(prompts)
assert all(prompt.strip() and len(prompt) <= 128 and "\n" not in prompt for prompt in prompts)
assert not manifest.get("apps") and not settings.get("apps")
mcp = json.loads((ROOT / "mcp.json").read_text())["mcpServers"]["gravity"]
assert (mcp["type"], mcp["url"]) == ("streamable-http", "https://app.buildgravity.co/api/mcp")
auth = mcp["extensions"]["com.openai"]["auth"]
assert auth == {
    "type": "mixed",
    "authorizationUrl": "https://app.buildgravity.co/oauth/authorize",
    "tokenUrl": "https://app.buildgravity.co/oauth/token",
    "registrationUrl": "https://app.buildgravity.co/oauth/register",
    "client": {"mode": "dcr"},
    "baseScopes": ["gravity"],
}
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
contents = {file.relative_to(ROOT).as_posix(): file.read_bytes() for file in files}
stem = manifest["name"]
if args.submission_candidate:
    cases = json.loads((ROOT / "review" / "submission-cases.json").read_text())
    assert 1 <= len(cases["prompts"]) <= 20
    assert all(prompt.strip() and len(prompt) <= 4000 for prompt in cases["prompts"])
    tests = cases["test_cases"]
    assert len(tests["positive"]) == 5 and len(tests["negative"]) == 3
    for case in tests["positive"]:
        assert set(case) == {"description", "prompt", "tools_triggered", "expected_behavior"}
        assert all(isinstance(value, str) and value.strip() for value in case.values())
    for case in tests["negative"]:
        assert set(case) == {"description", "prompt"}
        assert all(isinstance(value, str) and value.strip() for value in case.values())
    settings["review"].update(cases)
    contents["plugin.json"] = (json.dumps(manifest, indent=2, ensure_ascii=False) + "\n").encode()
    stem = "gravity-chatgpt-public-submission-candidate"
out = ROOT / "dist" / f"{stem}-{manifest['version']}.zip"
out.parent.mkdir(exist_ok=True)
with ZipFile(out, "w", compression=ZIP_DEFLATED) as bundle:
    for name, data in contents.items():
        # Fix ZIP timestamps and permissions so every checkout produces the same release.
        info = ZipInfo(name)
        info.create_system = 3
        info.external_attr = 0o100644 << 16
        bundle.writestr(info, data, compress_type=ZIP_DEFLATED)
with ZipFile(out) as bundle:
    assert bundle.testzip() is None
    assert set(bundle.namelist()) == set(contents)
    assert all(bundle.read(name) == data for name, data in contents.items())
print(f"{out} ({len(skills)} skills, {len(files)} verified files)")

if not args.team_marketplace and not args.demo_marketplace:
    raise SystemExit(0)

catalog = args.team_marketplace or ROOT / "dist" / "demo-marketplace"
plugin = catalog / "plugins" / manifest["name"]
with ZipFile(out) as bundle:
    bundle.extractall(plugin)

if args.demo_marketplace:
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
else:
    # Codex CLI 0.173 rejects per-server extensions in a local portable catalog.
    # Keep the URL portable. Some Codex versions require explicit MCP login.
    team_mcp = json.loads((plugin / "mcp.json").read_text())
    del team_mcp["mcpServers"]["gravity"]["extensions"]
    (plugin / "mcp.json").write_text(json.dumps(team_mcp, indent=2) + "\n")

index = catalog / ".agents" / "plugins" / "marketplace.json"
index.parent.mkdir(parents=True, exist_ok=True)
entry = {
    "name": manifest["name"],
    "source": {"source": "local", "path": "./plugins/" + manifest["name"]},
    "policy": {"authentication": "ON_USE"},
}
marketplace = {
    "name": "gravity-local" if args.demo_marketplace else "gravity-team",
    "interface": {"displayName": "Gravity local review" if args.demo_marketplace else "Gravity team"},
    "plugins": [entry],
}
index.write_text(json.dumps(marketplace, indent=2) + "\n")
print(f"{marketplace['interface']['displayName']} marketplace: {catalog}")
