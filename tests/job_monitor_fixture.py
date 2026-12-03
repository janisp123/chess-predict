"""Synthetic smoke fixture; no external services."""
import os
from pathlib import Path
import sys
import time
sys.path.insert(0, str(Path(__file__).resolve().parents[1]/"tools"))
from job_monitor import mark

mode = sys.argv[1]
if mode == "healthy":
    mark("phase-one", 40)
    time.sleep(18)
    mark("phase-two", 40)
    time.sleep(18)
elif mode == "overdue":
    mark("stalled", 6)
    time.sleep(30)
    raise AssertionError("deadline did not stop child")
elif mode == "failed":
    mark("failure", 20)
    time.sleep(4)
    raise SystemExit(7)
else:
    raise ValueError("unknown fixture")
