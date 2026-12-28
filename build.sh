set -eu
: "${ANDROID_JAR:?Set ANDROID_JAR to an Android platform jar}"
: "${KEYSTORE:?Set KEYSTORE outside the project}"
: "${SIGN_PASS:?Set SIGN_PASS}"
OUT=$(mktemp -d "${TMPDIR:-.}/aether.XXXXXX")
mkdir -p build "$OUT/classes"
javac -encoding UTF-8 --release 8 -cp "$ANDROID_JAR" -d "$OUT/classes" src/Game.java
jar cf "$OUT/activity.jar" -C "$OUT/classes" .
d8 --min-api 26 --lib "$ANDROID_JAR" --output "$OUT" "$OUT/activity.jar"
aapt package -f -M AndroidManifest.xml -S res -A assets -I "$ANDROID_JAR" -F "$OUT/base.apk"
(cd "$OUT" && aapt add base.apk classes.dex)
zipalign -f 4 "$OUT/base.apk" "$OUT/aligned.apk"
APK=build/Aetherfall-0.0.12.apk
apksigner sign --ks "$KEYSTORE" --ks-pass env:SIGN_PASS --out "$APK" "$OUT/aligned.apk"
apksigner verify --verbose "$APK"
aapt dump badging "$APK" | head -12
sha256sum "$APK" > "$APK.sha256"
