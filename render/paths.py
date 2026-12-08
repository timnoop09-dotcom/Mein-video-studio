"""Project paths. Set VIDEO_PROJECT=<name> to work on projects/<name>/script.json with
its own build/<name>/ and stills/<name>/ folders; unset = the original root script.json."""
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PROJECT = os.environ.get("VIDEO_PROJECT", "")
SCRIPT = os.path.join(ROOT, "projects", PROJECT, "script.json") if PROJECT else os.path.join(ROOT, "script.json")
BUILD = os.path.join(ROOT, "build", PROJECT) if PROJECT else os.path.join(ROOT, "build")
STILLS = os.path.join(ROOT, "stills", PROJECT) if PROJECT else os.path.join(ROOT, "stills")
CACHE = os.path.join(ROOT, "cache")
