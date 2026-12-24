#!/bin/bash
# Two heavy jobs at a time on this machine, however many builders and checkers are at work: a build, a browser, a test run.
# Usage: scripts/heavy.sh <command...>   (waits its turn, then runs it; give the tool call a long timeout)
for n in 1 2; do exec 9>"/tmp/relic-heavy-$n.lock"; flock -n 9 && { "$@"; exit $?; }; done
exec 9>"/tmp/relic-heavy-$((RANDOM % 2 + 1)).lock"; flock 9; "$@"
