#!/bin/sh
# Name: Zulkefel | Reg No: 2600004
# Usage: sh scripts/set-identity.sh "Ali Khan" "12345674"
# Replaces the placeholders in EVERY file so the header comment has your real name and registration number (C18).
if [ -z "$1" ] || [ -z "$2" ]; then echo 'Usage: sh scripts/set-identity.sh "Zulkefel" "YourRegNo"'; exit 1; fi
grep -rl "Zulkefel\|2600004" --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=dist . | while read -r f; do
  sed -i "s/Zulkefel/$1/g; s/2600004/$2/g" "$f"
done
echo "Done. Check with: grep -r \"Zulkefel\" . --exclude-dir=node_modules --exclude-dir=.git"
