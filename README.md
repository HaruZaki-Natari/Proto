# Aetherfall • เศษเสียงแห่งระฆัง

[ดาวน์โหลด APK 0.0.7](https://github.com/HaruZaki-Natari/Proto/releases/download/v0.0.7/Aetherfall-0.0.7.apk) · [รายละเอียดรุ่นและวิธีกู้เซฟ](RELEASE.md) · [SHA-256](release/Aetherfall-0.0.7.apk.sha256)

![เมือง โรงเตี๊ยม ร้านอาวุธ ร้านเสื้อผ้า ม้านั่ง และบ้านสองชั้น](life.png)

เกมผจญภัย Pixel Art ภาษาอังกฤษและไทย เปลี่ยนภาษาได้ที่หน้าไตเติล **English → ไทย** เล่นคนเดียวได้แบบออฟไลน์บน Android 8 ขึ้นไปที่ใช้ WebView รุ่นใหม่ สำรองเซฟแล้วติดตั้ง APK ทับแอปเดิมเพื่อรักษาเซฟ หรือเปิด `assets/index.html` ในเบราว์เซอร์เพื่อเล่นเวอร์ชันเว็บ เซฟของทั้งสองแบบแยกกัน

## ก้าวแรกในต่างโลก

- เลือกช่องว่างจาก 6 ช่อง ตั้งชื่อ เลือกเผ่าได้จาก 20 เผ่า ปรับรูปร่าง หน้าตา ชุดและพรสวรรค์ เลือกเผ่าได้ครั้งเดียว คัทซีนจะเริ่มเองและข้ามได้ มีแสงขาววาบตอนรถชน ปรับลดแสงวาบได้จากหน้าตั้งค่า
- เริ่มด้วยหมัดเปล่า 0 เหรียญและกระเป๋าว่าง คุยกับมะลิ เก็บสมุนไพรสองกอทางขวาบน แล้วกลับมาส่ง 3 ชิ้นเพื่อปลดล็อกเวท
- เปิด **เควส → รถด่วนข้ามโลก** เพื่ออ่านจดหมาย 7 ตอนและเลือกบทส่งท้าย เดินเปิดหมอกบนแผนที่ สำรวจ 36 ชุมชนและ 324 ค่าย พักที่ลานชมวิว ตามหาสัตว์ขี่และร้านลับ
- ลองซูมโลกด้วยสองนิ้ว จัดช่องลัด 10 ช่อง และปรับปุ่มกับกราฟิกที่ **กระเป๋า → ระบบ** ถ้าเห็นเหตุการณ์ข้างทาง เดินเข้าไปสำรวจหรือเดินผ่านได้
- แวะโรงเตี๊ยม สั่งอาหารแล้วเดินไปนั่งกิน จ่ายที่เคาน์เตอร์ ลองเลือกอาวุธจากชั้น หรือตามหาสำนักฝึกเพื่อเปิดทักษะสายใหม่
- ซื้อแปลงใน **กระเป๋า → ผจญภัย → ที่ดิน** ยืนบนแปลงแล้วเลือก **ก่อสร้าง → กระท่อม** ใช้ไม้ 12 แร่ 5 หนัง 1 เข้าบ้านแล้วเปิด **กระเป๋า → ผจญภัย → แต่งบ้าน → แบบบ้าน** เลือกผังสองชั้นหรือดูตัวอย่างจัดห้องก่อนลงมือ
- เล่นคู่ในรุ่นเดียวกันที่ **กระเป๋า → ระบบ → ชวนเพื่อน** เจ้าบ้านส่งรหัส 10 ตัวและกดยอมรับเพื่อน เดินแยกกันได้ เปิดกระเป๋าและเก็บความคืบหน้าในเซฟของตัวเอง บ้าน ที่ดิน เควสและเหตุการณ์ห่างไกลแยกกันตามผู้เล่น
- ใช้ **สำรองเซฟ** ที่หน้าไตเติลเพื่อส่งออกไฟล์ JSON ก่อนถอนเกมหรือเปลี่ยนเครื่อง เลือก Google Drive ได้ถ้า Android แสดงตัวเลือกนี้ นำเข้าลงช่องว่างเท่านั้น ยังไม่มีบัญชี Google หรือการซิงก์อัตโนมัติ

![นักเดินทางและชุดต่าง ๆ](travelers.png)
![ฉากเปิด](cafe.png)

## Build and test

The Android app loads bundled Canvas and JavaScript assets in a Java WebView. Solo play works offline. Opening or joining a room uses the bundled [PeerJS client](assets/peerjs-LICENSE.txt), PeerJS signaling and WebRTC. Only share invitations with trusted friends. Peers may see each other's IP addresses.

- Run `node tests/game.cjs` with Node 18+ for game logic, simulated gestures, save migration and mobile viewport checks. The tests supply resources, move characters and reset some cooldowns.
- With jsdom installed, run `node tests/ui.cjs` for the menus and file round trip. With Node 22+ and werift installed, `node tests/party.cjs` opens an internet room for two synthetic clients. Physical device installation, touch response, Drive picker behavior, frame rates and multiplayer across phones still need device testing.
- Run `python tools/pixel.py` to regenerate the sprite sheets or `python tools/offline.py` to generate the standalone web edition in `build/Aetherfall.html`.
- Use a JDK and Android build tools with aapt, d8, zipalign and apksigner. Set `ANDROID_JAR` to an Android 35 platform jar, `KEYSTORE` to your private signing keystore outside the repository and `SIGN_PASS` to its password. Run `sh build.sh`. Use a single signing key with the same password and keep a private backup for future upgrades.

The release workflow tests the game, verifies the signed APK and checksum, and compares all embedded assets before publishing on tag `v0.0.7`. A manual run on a branch only verifies. The signing key stays outside GitHub. Update the version in the manifest, build script, title, release files and workflow together.

English is the initial language and Thai can be selected on the title screen. Buildings use shared layouts with regional furnishing variations. Full NPC schedules and a persistent multiplayer server remain future work.
