#!/bin/sh
# Name: YOUR NAME | Reg No: YOUR-REG-NO
# Usage: sh scripts/set-identity.sh "Ali Khan" "12345674"
# Replaces the placeholders in EVERY file so the header comment has your real name and registration number (C18).
if [ -z "$1" ] || [ -z "$2" ]; then echo 'Usage: sh scripts/set-identity.sh "Your Name" "YourRegNo"'; exit 1; fi
grep -rl "YOUR NAME\|YOUR-REG-NO" --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=dist . | while read -r f; do
  sed -i "s/YOUR NAME/$1/g; s/YOUR-REG-NO/$2/g" "$f"
done
echo "Done. Check with: grep -r \"YOUR NAME\" . --exclude-dir=node_modules --exclude-dir=.git"
