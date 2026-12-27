# Aetherfall • เศษเสียงแห่งระฆัง

![ธารมรกต](scene.png)

[รายละเอียดรุ่น 0.0.5](RELEASE.md) · [APK](release/Aetherfall-0.0.5.apk) · [SHA-256](release/Aetherfall-0.0.5.apk.sha256)

เปิด `assets/index.html` ในเบราว์เซอร์ หรือใช้ APK บน Android ที่มี WebView รุ่นใหม่ ทั้งสองแบบเก็บเซฟคนละที่

## Aetherfall 0.0.5 • รถด่วนข้ามโลก

เลือกช่องว่างจาก 6 ช่อง ตั้งชื่อ เลือกหน้าตา ชุด และพรสวรรค์ แล้วแตะเริ่มการเดินทาง คัทซีนจะเล่นเองและข้ามได้ มีแสงขาววาบสั้น ๆ ตอนรถชน

- เริ่มด้วยหมัดเปล่า 0 เหรียญ ไม่มีอาวุธสำรองหรือของในกระเป๋า ทำเควสชาวเมืองสำเร็จหรือขึ้น Lv.2 เพื่อปลดล็อกเวท
- คุยกับมะลิ เก็บสมุนไพรสองกอทางขวาบนแล้วกลับมาส่ง 3 ชิ้น จากนั้นเปิด เควส → รถด่วนข้ามโลก เพื่ออ่านจดหมายและรับตั๋วไปสถานีถัดไป มี 7 ตอนและทางเลือกท้ายเรื่อง
- เปิดแผนที่เพื่อปักหมุดหาไม้ แร่ สมุนไพร ท่าปลา ตลาด หรือบ้านใกล้ตัว เดินทางฟรีไปเมืองและค่ายที่ค้นพบแล้ว
- โลก 800 × 800 ช่อง รวม 25 เขต 225 ค่าย ศิลาดาว 25 แห่ง และถ้ำ 75 ชั้น ผู้พิทักษ์ในเขตใหม่เปลี่ยนรูปแบบยิงเมื่อพลังลดต่ำกว่าครึ่ง
- กระเป๋าแบ่งเป็นสัมภาระ ตัวละคร ผจญภัย และระบบ แตะรูปไอเทมเพื่อดูจำนวนและวิธีใช้ มี 4 ทรงผม 4 สี 3 โทนผิว และ 6 ชุด ชุดซากุระรับจากการส่งเสบียงครัวรถไฟ 3 วันในเกม ชุดอัศวินนภารับจากรถด่วนครบ 7 ตอน
- กระเป๋า → ระบบ → กราฟิก เลือกโหมดประหยัด สมดุล หรือละเอียด ปรับระยะกล้องและลดแสงวาบได้ การจัดปุ่มบันทึกแยกแนวตั้งและแนวนอน

ติดตั้ง APK ทับรุ่นเดิมเพื่อใช้เซฟเดิม ไม่ต้องถอนแอป เซฟที่อัปเดตแล้วใช้ผังแผนที่ใหม่ ควรหลีกเลี่ยงการย้อนรุ่น การทดสอบใช้ระบบจำลองกับการเรนเดอร์ Canvas ยังไม่ได้วัดเฟรมเรตหรือทดสอบการติดตั้งบนมือถือจริง

![นักเดินทางและภูมิภาคใหม่](travelers.png)

![ยามเย็น](dusk.png)
![ทรัคคุง](opening.png)
![โลก](atlas.png)

## Build and release

The game uses Canvas and JavaScript with a small Java WebView host. No runtime dependencies or network permissions. Use Node 18+ for `node tests/game.cjs`. The simulated tests supply some resources, positions and combat cooldowns and do not test touch input, Android installation or difficulty.

Use a JDK, Android build tools (aapt, d8, zipalign, apksigner), and an Android 35 platform jar. Set `ANDROID_JAR` to its absolute path, `KEYSTORE` to your private signing keystore outside the repository and `SIGN_PASS` to its password. Run `sh build.sh`. The keystore must have a single signing key with the same password. Keep it backed up privately for future upgrades.

The release workflow checks the signed APK, checksum and embedded web assets before publishing on tag `v0.0.5`. It uses the locally signed artifact in `release/` so the signing key never enters GitHub. A manual workflow run on a branch only verifies. For a new version update the manifest, artifact names and workflow tag together.

The current release has one authored campaign, shared town layouts, three starting talents and Thai UI. It does not yet contain the planned large-scale faction simulation, full NPC schedules, procedurally expanding overworld, English translation or hundreds of quests.

Run `python tools/pixel.py` to regenerate the original PNG sheets. The optional `node tests/ui.cjs` DOM test requires jsdom.
