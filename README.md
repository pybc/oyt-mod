# OYT

Yok leads a team of nine pixel dogs in **Claude Code**. The battle runs above the prompt in the Code tab of Claude Desktop. Cookie joins first when you start a subagent.

![Yok at the office, in the Christmas village, and above a sample input](docs/preview.gif)

## ติดตั้ง

ใช้ Claude Desktop แท็บ **Code** ในเซสชันที่รันบนเครื่อง สำหรับ Terminal จะเห็นแผงแบบข้อความ

**จาก GitHub** เปิดแท็บ Code แล้วพิมพ์คำสั่งนี้

```text
/plugin install oyt --marketplace pybc/oyt-mod
```

คลิกที่ฉากหรือพิมพ์ `/oyt open` เพื่อเปิดแผง Yok กด **×** ข้างฉากเพื่อซ่อนโดยไม่หยุดงาน พิมพ์ `/oyt battle` เพื่อแสดงอีกครั้ง หรือ `/oyt christmas` เพื่อไปหมู่บ้านหิมะ

เปิด **Transparent sky** ในแผง `/oyt open` ให้ทีมวิ่งชิดขอบช่องพิมพ์ มีวิวเมืองหรือภูเขาและของริมทางเลื่อนผ่าน เปิดหรือปิดการเลื่อนฉากแยกได้

**จากไฟล์ ZIP** แตกไฟล์ เปิดโฟลเดอร์ที่มี README นี้ใน Terminal แล้วรัน

```sh
claude plugin install oyt --marketplace ./
```

ถ้าเปิด Claude ค้างอยู่ ให้พิมพ์ `/reload-plugins` แล้ว `/oyt open` ไม่ต้องติดตั้ง Node หรือคัดลอกไฟล์ลงแคช เก็บโฟลเดอร์ไว้หากติดตั้งจากไฟล์ในเครื่อง

## Controls

| Command | Action |
| --- | --- |
| `/oyt` | Toggle the panel |
| `/oyt open` | Open or focus the panel |
| `/oyt christmas` | Visit the snow village |
| `/oyt yok` | Return to the office |
| `/oyt battle` | Restore a hidden battle |

Press the theme button in the full or compact panel to switch without interrupting work. The first session starts in **Yok**. OYT remembers your last selection. The panel also has switches for the sky, scrolling and task statistics. The panel supports Thai, English, Russian and Hebrew. Bosses speak Thai.

Yok fights solo until you delegate work. Cookie, Corgi, Shiba, Husky, Golden, Poodle, Beagle, Doxie and Samoyed join in order. Every twentieth encounter is a boss. The team earns Victory when the main task and all tracked agents succeed.

## Privacy and usage

The mod renders local SVG artwork. It reads task descriptions, prompts, reports and usage data for the panel. It stores display preferences and the encounter count locally. Starting or retrying an agent runs a real Claude task with your session permissions and may use tokens. The animation itself makes no model requests. Cost figures are estimates.

Tested with Claude Code 2.1.358. If two battle strips appear, disable the other battle mod in `/plugin`. To uninstall this one, run `/plugin uninstall oyt@oyt-mods`.

[Claude Code installation guide](https://code.claude.com/docs/en/plugins/install) · [Development](docs/development.md) · [MIT license](LICENSE)

Based on savvy-progress 1.2.1 by johnnyvizz.
