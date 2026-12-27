# Aetherfall • เศษเสียงแห่งระฆัง

![ธารมรกต](scene.png)

[รายละเอียดรุ่น 0.0.2](RELEASE.md) · [APK](release/Aetherfall-0.0.2.apk) · [SHA-256](release/Aetherfall-0.0.2.apk.sha256)

เปิด `assets/index.html` ในเบราว์เซอร์ หรือใช้ APK บน Android ที่มี WebView รุ่นใหม่ ทั้งสองแบบเก็บเซฟคนละที่

## Aetherfall 0.0.2 • บ้านหลังแรกในต่างโลก

ติดตั้งทับ 0.0.1 โดยใช้ไฟล์ APK ด้านล่าง เก็บแอปเดิมไว้เพื่อรักษาช่องเซฟ เกมย้ายพิกัดเดิมเมื่อโหลดเซฟ

- ใช้โหมดเต็มจอ Android ปัดขอบเพื่อเรียกแถบระบบชั่วคราว
- แตะกระเป๋า → จัดปุ่ม ลากปุ่มหรือจอย เลือกขนาดด้วย − / + แล้วแตะเสร็จ ผังแยกตามแนวจอ
- แตะมินิแมพเพื่อดูโลก 384 × 384 ช่องและปักหมุด มี 16 เขตและค่ายพัก 64 แห่ง
- เข้าบ้านที่มุมซ้ายบนของทางแยก เดินไปหาช่างไม้ด้านขวาบนเพื่อจ้างต่อเติมได้ 8 ระดับ บ้านทุกเขตใช้ระดับและหีบเดียวกัน
- ฉากเปิดใหม่เล่าเรื่องอุบัติเหตุและการข้ามโลก เล่นอัตโนมัติในช่องใหม่ หรือแตะกระเป๋า → ดูฉากเปิดในเซฟเดิม

ทดสอบตรรกะเกมและขอบเขตปุ่มจำลองแล้ว ยังไม่ได้ทดสอบติดตั้งบนมือถือจริง

![บ้าน](home.png)
![ฉากเปิด](opening.png)
![โลก](atlas.png)

## การเดินทาง

- ลากจอยเพื่อเดิน ใช้ปุ่มสีทองโต้ตอบ กดฟันค้างเพื่อโจมตี ใช้เวทเมื่อมี MP อย่างน้อย 20 หลบออกจากวงแดงก่อนศัตรูโจมตี
- คีย์บอร์ดใช้ WASD, E, Space, Q, Shift, I, M และ Esc
- หาไม้ แร่ สมุนไพร ออกตกปลา ปลูกข้าว คราฟต์ของ และซื้อขายตามราคาท้องถิ่น ในกระเป๋าเลือกอาวุธ ใช้แต้มทักษะ วางแปลง กองไฟ หรือโคมไฟบนหญ้า
- ช่วยชาวเมือง 6 คน สำรวจ 8 เขต ชนะผู้พิทักษ์ 4 ตน แล้วแตะเสาหินที่ธารมรกต ผู้พิทักษ์อยู่ทางขวาล่างของทางแยก หีบความทรงจำอยู่ขวาบน ถ้ำอยู่ซ้ายล่าง
- คู่ชีวิตมอบอาหารทุกวัน บ้านที่อัปเกรดเพิ่มรายได้ ฝนเร่งพืชผลและส่งผลต่อราคาข้าว

## Build and release

The game uses Canvas and JavaScript with a small Java WebView host. No runtime dependencies or network permissions. Use Node 18+ for `node tests/game.cjs`. The simulated tests supply some resources, positions and combat cooldowns and do not test touch input, Android installation or difficulty.

Use a JDK, Android build tools (aapt, d8, zipalign, apksigner), and an Android 35 platform jar. Set `ANDROID_JAR` to its absolute path, `KEYSTORE` to your private signing keystore outside the repository and `SIGN_PASS` to its password. Run `sh build.sh`. The keystore must have a single signing key with the same password. Keep it backed up privately for future upgrades.

The release workflow checks the signed APK, checksum and embedded web assets before publishing on tag `v0.0.2`. It uses the locally signed artifact in `release/` so the signing key never enters GitHub. A manual workflow run on a branch only verifies. For a new version update the manifest, artifact names and workflow tag together.

The first release has one authored campaign, shared town layouts, three starting talents and Thai UI. It does not yet contain the planned large-scale faction simulation, full NPC schedules, procedurally expanding overworld, English translation or hundreds of quests.
