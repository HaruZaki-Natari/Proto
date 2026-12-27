# Aetherfall • เศษเสียงแห่งระฆัง

![ธารมรกต](scene.png)

[รายละเอียดรุ่น 0.0.4](RELEASE.md) · [APK](release/Aetherfall-0.0.4.apk) · [SHA-256](release/Aetherfall-0.0.4.apk.sha256)

เปิด `assets/index.html` ในเบราว์เซอร์ หรือใช้ APK บน Android ที่มี WebView รุ่นใหม่ ทั้งสองแบบเก็บเซฟคนละที่

## Aetherfall 0.0.4 • คืนที่ไม่มีใครรอ

ติดตั้ง APK ทับรุ่นเดิมเพื่อเก็บเซฟ ไม่ต้องถอนแอปก่อน ช่องใหม่เริ่มด้วยหมัดเปล่า ช่องเก่ายังมีอาวุธที่เคยปลดล็อกและย้ายพิกัดให้เข้ากับแผนที่ใหม่

- จอยขวา แตะโจมตี ลากเล็ง กดค้างชาร์จแล้วปล่อย ปรับได้ที่ กระเป๋า → จัดปุ่ม รวมถึงผังถนัดซ้าย รูปแบบปุ่ม และช่องลัด 4 ช่อง
- คราฟต์ดาบหรือใช้ผลึกปลดล็อกอาวุธ ซื้อวัตถุดิบได้ที่ตลาด เลื่อนเลเวลเพื่อรับ 2 แต้มดาวไปเรียน 30 ทักษะใน 6 สาย
- เปิดเควส → จดหมายและงานเสริม เริ่มเรื่องต่อเนื่อง 4 ตอนด้วยการตกปลา 2 ตัว อีก 12 งานนับความคืบหน้าสะสม
- โลก 640 × 640 ช่อง มีพื้นที่ยกสูง ป่า แม่น้ำ 16 เขต 144 ค่าย และศิลาดาว 16 แห่ง สัตว์ป่าให้เนื้อและหนัง พบเหตุการณ์สุ่ม 16 แบบ รวมถึงการช่วยคนจากโจร
- กระเป๋า → ที่ดิน แตะแผนผังเลือกมุมแปลง กำหนดแต่ละด้าน 3–16 ช่อง ซื้อพื้นที่เขียวล้วน จากนั้นยืนในแปลง เปิดก่อสร้างเพื่อสร้างกระท่อม ใช้ไม้ 12 แร่ 5 และหนัง 1 บ้านทุกหลังใช้หีบกับระดับต่อเติมร่วมกัน
- สร้างเซฟใหม่ ตั้งชื่อ เลือกสีผมและพรสวรรค์เพื่อเริ่มบทเปิดอัตโนมัติ ใช้เวลาประมาณ 6 นาที 14 วินาที แตะข้ามได้ เซฟเก่าเข้าเกมตามปกติ
- บทเปิดใช้ซับไทย ดนตรีและเอฟเฟกต์สังเคราะห์ ไม่มีเสียงพากย์ มีแสงขาววาบ 0.3 วินาทีช่วงรถชน

ใช้ Canvas วาดพิกเซลแบบ 2.5D มีชั้นความสูงกับเงาจำลอง บางเมืองและเหตุการณ์ยังใช้โครงสร้างร่วมกัน การทดสอบเป็นแบบจำลอง ยังไม่ได้วัดเฟรมเรตหรือทดสอบการติดตั้งบนมือถือจริง

![ยามเย็น](dusk.png)
![ทรัคคุง](opening.png)
![โลก](atlas.png)

## Build and release

The game uses Canvas and JavaScript with a small Java WebView host. No runtime dependencies or network permissions. Use Node 18+ for `node tests/game.cjs`. The simulated tests supply some resources, positions and combat cooldowns and do not test touch input, Android installation or difficulty.

Use a JDK, Android build tools (aapt, d8, zipalign, apksigner), and an Android 35 platform jar. Set `ANDROID_JAR` to its absolute path, `KEYSTORE` to your private signing keystore outside the repository and `SIGN_PASS` to its password. Run `sh build.sh`. The keystore must have a single signing key with the same password. Keep it backed up privately for future upgrades.

The release workflow checks the signed APK, checksum and embedded web assets before publishing on tag `v0.0.4`. It uses the locally signed artifact in `release/` so the signing key never enters GitHub. A manual workflow run on a branch only verifies. For a new version update the manifest, artifact names and workflow tag together.

The current release has one authored campaign, shared town layouts, three starting talents and Thai UI. It does not yet contain the planned large-scale faction simulation, full NPC schedules, procedurally expanding overworld, English translation or hundreds of quests.
