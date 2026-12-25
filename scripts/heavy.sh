#!/bin/bash
# Two heavy jobs at a time on this machine, however many builders and checkers are at work: a build, a browser, a test run.
# Usage: scripts/heavy.sh <command...>   (waits its turn, then runs it; give the tool call a long timeout, and put any `timeout` inside)
# (It takes whichever of the two comes free first: it used to pick one and wait for that, with the other standing idle.)
while true; do
  for n in 1 2; do exec 9>"/tmp/relic-heavy-$n.lock"; flock -n 9 && { "$@"; exit $?; }; done
  exec 9>&-; sleep 2
done
