---
trigger: always_on
---

# AGENT.md — Personal Finance Tracker

เอกสารนี้ใช้เป็นแนวทาง (context) สำหรับ AI Coding Agent (เช่น Claude Code, Cursor, Copilot) และนักพัฒนา
เมื่อทำงานกับโปรเจกต์นี้ เพื่อให้โค้ดที่ออกมามีมาตรฐานเดียวกัน เป็นระเบียบ และสอดคล้องกับ Requirement เดิม

> อ้างอิง Requirement หลัก: `personal-finance-tracker-requirements.md`

---

## 1. ภาพรวมโปรเจกต์

ระบบบันทึกรายรับ-รายจ่ายส่วนบุคคล แบ่งหมวดหมู่ คำนวณยอดคงเหลืออัตโนมัติ
และสรุปผลด้วยกราฟวงกลม (Pie Chart)

**เป้าหมายของ Agent:** เขียน/แก้โค้ดให้ตรงกับ Requirement, โครงสร้างโปรเจกต์เดิม และไม่ทำลาย
ฟีเจอร์ที่มีอยู่ (regression-free)

---

## 2. Tech Stack

| ส่วน | เทคโนโลยี |
|---|---|
| Frontend | React (Vite) |
| State | React hooks / Context API |
| Chart | Recharts (Pie Chart) |
| Backend | Node.js + Express |
| Database | SQLite (dev) → PostgreSQL (prod) |
| ORM | Prisma |
| Styling | Tailwind CSS |
| Testing | Vitest + React Testing Library (frontend), Jest (backend) |
| Package Manager | npm |

> Agent ต้องไม่เปลี่ยน stack เอง หากจำเป็นต้องเปลี่ยน ให้ถามผู้ใช้ก่อนเสมอ

---

## 3. โครงสร้างโปรเจกต์ (Project Structure)

```
finance-tracker/
├── client/                    # Frontend (React)
│   ├── src/
│   │   ├── components/        # UI components (Button, Modal, PieChart, ฯลฯ)
│   │   ├── pages/              # Dashboard, History, CategorySettings
│   │   ├── hooks/               # useTransactions, useCategories
│   │   ├── services/            # API calls (api.js)
│   │   ├── utils/                # formatCurrency, calculateBalance
│   │   └── types/                # TypeScript types/interfaces
│   └── tests/
├── server/                    # Backend (Express)
│   ├── src/
│   │   ├── routes/              # transaction.routes.js, category.routes.js
│   │   ├── controllers/         # transaction.controller.js
│   │   ├── services/             # business logic (balance calculation ฯลฯ)
│   │   ├── models/               # Prisma schema / DB models
│   │   └── middlewares/          # validation, error handler
│   └── tests/
├── prisma/
│   └── schema.prisma
├── docs/
│   ├── personal-finance-tracker-requirements.md
│   └── AGENT.md
└── README.md
```

**กฎ:** ไฟล์ใหม่ต้องถูกวางในโฟลเดอร์ที่ตรงตามหน้าที่ข้างต้นเสมอ ห้ามสร้างไฟล์ลอยไว้ที่ root
ยกเว้น config files (`.env`, `package.json`, ฯลฯ)

---

## 4. Data Model (ต้องตรงกับ Requirement เดิม)

### Transaction
```ts
{
  id: string;          // UUID
  type: "income" | "expense";
  amount: number;       // เก็บเป็นสตางค์ (integer) ห้ามเก็บเป็น float
  categoryId: string;
  date: string;          // ISO 8601
  note?: string;
  createdAt: string;
  updatedAt: string;
}
```

### Category
```ts
{
  id: string;
  name: string;
  type: "income" | "expense";
  icon: string;
  color: string;         // hex code
  isDefault: boolean;    // true = ห้ามลบ
}
```

> **สำคัญ:** `amount` ต้องเก็บเป็นจำนวนเต็ม (หน่วยสตางค์) เพื่อป้องกัน floating point error
> แปลงเป็นบาทเฉพาะตอนแสดงผล (ใช้ฟังก์ชันกลางใน `utils/formatCurrency`)

---

## 5. Coding Conventions

### ทั่วไป
- ภาษาโค้ด: อังกฤษ (ตัวแปร ฟังก์ชัน คอมเมนต์) / UI Text: ภาษาไทย
- ใช้ TypeScript ทุกไฟล์ใหม่ (`.ts`/`.tsx`) หากโปรเจกต์เป็น TS
- ตั้งชื่อไฟล์ component แบบ `PascalCase.tsx`, ไฟล์ util แบบ `camelCase.ts`
- ฟังก์ชันคำนวณเงิน (balance, sum) ต้องอยู่ใน `utils/` หรือ `services/` เท่านั้น ห้ามคำนวณกระจายอยู่ใน component
- ทุก API endpoint ต้องมี input validation ก่อนเข้าถึง business logic

### Git Commit
ใช้รูปแบบ Conventional Commits:
```
feat: เพิ่มฟอร์มบันทึกรายรับ-รายจ่าย
fix: แก้บั๊กยอดคงเหลือคำนวณผิดเมื่อไม่มีรายการ
refactor: แยก logic คำนวณ pie chart ออกจาก component
docs: อัปเดต AGENT.md
test: เพิ่ม unit test สำหรับ calculateBalance
```

### Branch Naming
```
feature/<ชื่อฟีเจอร์>
fix/<ชื่อบั๊ก>
docs/<ชื่อเอกสาร>
```

---

## 6. กฎการทำงานของ Agent (Agent Workflow Rules)

1. **อ่าน Requirement ก่อนเริ่มงานเสมอ** — ตรวจสอบ `docs/personal-finance-tracker-requirements.md` ว่าโจทย์ตรง FR ข้อไหน
2. **ห้ามแก้ Data Model โดยไม่แจ้ง** — หากจำเป็นต้องเพิ่ม/แก้ field ต้องอธิบายเหตุผลและผลกระทบก่อน
3. **ทุกฟีเจอร์ใหม่ต้องมี test ประกอบ** — อย่างน้อย unit test สำหรับ business logic (เช่น การคำนวณยอดคงเหลือ, สัดส่วนกราฟ)
4. **ห้ามลบ/แก้ฟีเจอร์เดิมโดยไม่ได้รับการร้องขอ** — งานที่ไม่เกี่ยวข้องกับ task ปัจจุบันห้ามแตะ
5. **Validation ต้องอยู่ทั้ง Frontend และ Backend** — ห้าม trust ข้อมูลจาก client อย่างเดียว
6. **จำนวนเงินต้องไม่ติดลบผิดปกติ** — ตรวจสอบ `amount > 0` ก่อนบันทึกทุกครั้ง
7. **เมื่อแก้ไข UI ที่เกี่ยวกับกราฟ/ยอดเงิน ต้องอัปเดตแบบ real-time** ตาม FR-3.2 และ FR-4
8. **ก่อนส่งงาน ให้ตรวจสอบ Acceptance Criteria (AC) ในเอกสาร Requirement ว่าเคสที่เกี่ยวข้องผ่านหรือไม่**
9. **ไม่ต้อง refactor โครงสร้างใหญ่โดยไม่ถาม** แม้จะเห็นว่าโค้ดเดิมไม่สวย ให้แจ้งเสนอแนะแทนการแก้เอง
10. **สรุปการเปลี่ยนแปลงทุกครั้งท้าย task** — ไฟล์ไหนถูกสร้าง/แก้/ลบ และเหตุผล

---

## 7. Definition of Done (DoD)

ฟีเจอร์จะถือว่า "เสร็จ" เมื่อ:
- [ ] ตรงตาม Functional Requirement ที่เกี่ยวข้อง
- [ ] ผ่าน Acceptance Criteria ที่เกี่ยวข้อง
- [ ] มี validation ทั้งฝั่ง client และ server
- [ ] มี unit test ครอบคลุม logic หลัก
- [ ] ไม่มี console error / warning
- [ ] UI responsive ใช้งานได้บนมือถือ
- [ ] อัปเดตเอกสารที่เกี่ยวข้อง (ถ้ามีการเปลี่ยนโครงสร้างข้อมูลหรือ API)

---

## 8. คำสั่งที่ใช้บ่อย (Common Commands)

```bash
# ติดตั้ง dependencies
npm install

# รัน dev server (frontend + backend)
npm run dev

# รัน test
npm run test

# generate prisma client / migrate db
npx prisma generate
npx prisma migrate dev

# build production
npm run build
```

---

## 9. สิ่งที่ Agent ควรถามผู้ใช้ก่อนดำเนินการ (Clarify Before Acting)

- เปลี่ยน/เพิ่ม field ใน Data Model
- เปลี่ยน tech stack หรือ library หลัก
- ลบไฟล์/ฟีเจอร์ที่มีอยู่
- เปลี่ยนโครงสร้างโฟลเดอร์หลัก
- งานที่กระทบ API contract ที่ frontend ใช้อยู่แล้ว
