# Aetherfall • เศษเสียงแห่งระฆัง

[ดาวน์โหลด APK 0.0.6](https://github.com/HaruZaki-Natari/Proto/releases/download/v0.0.6/Aetherfall-0.0.6.apk) · [รายละเอียดรุ่นและวิธีกู้เซฟ](RELEASE.md) · [SHA-256](release/Aetherfall-0.0.6.apk.sha256)

![รถด่วน จุดชมวิว สัตว์ขี่ บาเรีย และการบินข้ามโลก](expedition.png)

เกมผจญภัย Pixel Art ภาษาไทย เล่นคนเดียวได้แบบออฟไลน์บน Android 8 ขึ้นไปที่ใช้ WebView รุ่นใหม่ ติดตั้ง APK ทับแอปเดิมเพื่อรักษาเซฟ หรือเปิด `assets/index.html` ในเบราว์เซอร์เพื่อเล่นเวอร์ชันเว็บ เซฟของทั้งสองแบบแยกกัน

## ก้าวแรกในต่างโลก

- เลือกช่องว่างจาก 6 ช่อง ตั้งชื่อ เลือกหน้าตา ชุดและพรสวรรค์ คัทซีนจะเริ่มเองและข้ามได้ มีแสงขาววาบตอนรถชน ปรับลดแสงวาบได้จากหน้าตั้งค่า
- เริ่มด้วยหมัดเปล่า 0 เหรียญและกระเป๋าว่าง คุยกับมะลิ เก็บสมุนไพรสองกอทางขวาบน แล้วกลับมาส่ง 3 ชิ้นเพื่อปลดล็อกเวท
- เปิด **เควส → รถด่วนข้ามโลก** เพื่ออ่านจดหมาย 7 ตอนและเลือกบทส่งท้าย เดินเปิดหมอกบนแผนที่ สำรวจ 36 หมู่บ้านและ 324 ค่าย พักที่ลานชมวิว ตามหาสัตว์ขี่และร้านลับ
- เปิด **กระเป๋า → ระบบ** เพื่อปรับกราฟิกและจัดปุ่มแยกตามแนวหน้าจอ หรือเลือก **ชวนเพื่อน** เพื่อเปิดห้องออนไลน์ 2 คน แขกช่วยเก็บทรัพยากรและต่อสู้ได้ในระยะ 9 ช่องกลางแจ้ง ความคืบหน้าและรางวัลอยู่กับเจ้าบ้าน
- ใช้ **สำรองเซฟ** ที่หน้าไตเติลเพื่อส่งออกไฟล์ JSON ก่อนถอนเกมหรือเปลี่ยนเครื่อง เลือก Google Drive ได้ถ้า Android แสดงตัวเลือกนี้ นำเข้าลงช่องว่างเท่านั้น ยังไม่มีบัญชี Google หรือการซิงก์อัตโนมัติ

![นักเดินทางและชุดต่าง ๆ](travelers.png)
![ฉากเปิด](opening.png)

## Build and test

The Android app loads bundled Canvas and JavaScript assets in a Java WebView. Solo play works offline. Opening or joining a room uses the bundled [PeerJS client](assets/peerjs-LICENSE.txt), PeerJS signaling and WebRTC. Only share invitations with trusted friends. Peers may see each other's IP addresses.

- Run `node tests/game.cjs` with Node 18+ for game logic, simulated gestures, save migration and mobile viewport checks. The tests supply resources, move characters and reset some cooldowns.
- With jsdom installed, run `node tests/ui.cjs` for the menus and file round trip. With Node 22+ and werift installed, `node tests/party.cjs` opens an internet room for two synthetic clients. Physical device installation, touch response, Drive picker behavior, frame rates and multiplayer across phones still need device testing.
- Run `python tools/pixel.py` to regenerate the sprite sheets or `python tools/offline.py` to generate the standalone web edition in `build/Aetherfall.html`.
- Use a JDK and Android build tools with aapt, d8, zipalign and apksigner. Set `ANDROID_JAR` to an Android 35 platform jar, `KEYSTORE` to your private signing keystore outside the repository and `SIGN_PASS` to its password. Run `sh build.sh`. Use a single signing key with the same password and keep a private backup for future upgrades.

The release workflow tests the game, verifies the signed APK and checksum, and compares all embedded assets before publishing on tag `v0.0.6`. A manual run on a branch only verifies. The signing key stays outside GitHub. Update the version in the manifest, build script, title, release files and workflow together.

The game includes an authored campaign, shared town layouts, three starting talents and Thai UI. Large-scale faction simulation, full NPC schedules and a procedurally expanding overworld remain future work.
