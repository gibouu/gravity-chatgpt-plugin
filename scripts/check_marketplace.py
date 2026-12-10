"""Install the Gravity catalog with a fresh Codex profile and inspect its tools."""
import argparse
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import threading

ROOT = Path(__file__).resolve().parents[1]
CATALOG = "gravity-team"
PLUGIN = "gravity-chatgpt-plugin"
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--github", action="store_true", help="Test the public marketplace branch.")
args = parser.parse_args()


def inspect_plugin(env, directory, catalog):
    with subprocess.Popen(["codex", "app-server"], env=env, cwd=directory, text=True,
                          stdin=subprocess.PIPE, stdout=subprocess.PIPE) as server:
        deadline = threading.Timer(30, server.kill)
        deadline.start()
        try:
            def send(message):
                server.stdin.write(json.dumps(message) + "\n")
                server.stdin.flush()

            def request(number, method, params):
                send({"id": number, "method": method, "params": params})
                for line in server.stdout:
                    reply = json.loads(line)
                    if reply.get("id") == number:
                        if "error" in reply:
                            raise RuntimeError(reply["error"])
                        return reply["result"]
                raise RuntimeError("Codex closed before responding to " + method)

            request(1, "initialize", {"clientInfo": {"name": "gravity-check", "version": "1"},
                                      "capabilities": {"experimentalApi": True}})
            send({"method": "initialized"})
            return request(2, "plugin/read", {
                "pluginName": PLUGIN, "marketplacePath": str(catalog / ".agents/plugins/marketplace.json")
            })["plugin"]
        finally:
            deadline.cancel()
            server.terminate()


with tempfile.TemporaryDirectory(prefix="gravity-check-") as scratch:
    temp = Path(scratch).resolve()
    profile = temp / "profile"
    profile.mkdir()
    home = temp / "user"
    home.mkdir()
    # Do not load saved credentials, personal Codex settings, or project config.
    env = {"PATH": os.environ["PATH"], "CODEX_HOME": str(profile), "HOME": str(home),
           "GIT_TERMINAL_PROMPT": "0"}
    if args.github:
        source = ["gibouu/gravity-chatgpt-plugin", "--ref", "marketplace"]
    else:
        local = temp / "catalog"
        subprocess.run([sys.executable, str(ROOT / "scripts/package.py"), "--team-marketplace", str(local)],
                       check=True)
        source = [str(local)]

    def cli(*command):
        result = subprocess.check_output(["codex", "plugin", *command, "--json"],
                                         env=env, cwd=temp, text=True, timeout=90)
        return json.loads(result)

    added = cli("marketplace", "add", *source)
    assert added["marketplaceName"] == CATALOG
    catalog = Path(added["installedRoot"])
    selector = PLUGIN + "@" + CATALOG
    available = cli("list", "--marketplace", CATALOG, "--available")["available"][0]
    assert available["pluginId"] == selector
    assert available["authPolicy"] == "ON_USE", available
    installed = cli("add", selector)
    package = Path(installed["installedPath"])
    assert package.resolve().is_relative_to(profile)
    assert installed["version"] == json.loads((ROOT / "plugin.json").read_text())["version"]
    assert cli("list", "--marketplace", CATALOG)["installed"][0]["enabled"]
    info = inspect_plugin(env, temp, catalog)
    assert info["mcpServers"] == ["gravity"], info["mcpServers"]
    expected = {p.parent.name for p in (ROOT / "skills").glob("*/SKILL.md")}
    assert {s["name"] for s in info["skills"]} == {PLUGIN + ":" + name for name in expected}
    servers = json.loads((package / "mcp.json").read_text())["mcpServers"]
    assert servers == {"gravity": {"type": "streamable-http", "url": "https://app.buildgravity.co/api/mcp"}}
    print(f"PASS {selector} {installed['version']} enabled, {len(expected)} skills, production Gravity MCP.")
