#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
S=app/src/main/java/vn/vibecity/money; O=$(mktemp -d)
javac -encoding UTF-8 -d "$O" $S/ZipReader.java $S/Statement.java $S/XlsxWriter.java $S/Backup.java tests/CoreTest.java
java -Dstdout.encoding=UTF-8 -cp "$O" vn.vibecity.money.CoreTest
node tests/core.test.js
node --check app/src/main/assets/app.js
