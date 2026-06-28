"use strict";

const FACTORS = {
  budget_spike: { label: "งบเพิ่มผิดปกติ", weight: 20 },
  repeat_type: { label: "โครงการซ้ำ/คล้ายกันหลายรายการ", weight: 14 },
  missing_docs: { label: "เอกสารประกอบไม่ครบ", weight: 22 },
  high_cost: { label: "มูลค่าสูงกว่ากลุ่มใกล้เคียง", weight: 15 },
  full_disbursement: { label: "เบิกจ่าย/ทำสัญญาเต็มวงเงิน", weight: 8 },
  legal: { label: "มีภาระคดีหรือระเบียบเกี่ยวข้อง", weight: 23 },
  data_quality: { label: "ข้อมูลเอกสาร/OCR ต้องตรวจสอบ", weight: 18 },
  high_commitment: { label: "ภาระผูกพันสูง", weight: 17 },
  budget_concentration: { label: "งบกระจุกตัวในหมวดเดียว", weight: 10 },
  no_baseline: { label: "ไม่มีราคากลางหรือ baseline", weight: 12 }
};

const roleProfiles = {
  admin: {
    label: "Admin",
    municipalities: ["ท่าช้าง", "ปิงโค้ง", "โยนก"],
    note: "Admin เห็นทุกพื้นที่ จัดการ risk factors และเห็น feedback ทั้งหมด"
  },
  auditor: {
    label: "Auditor",
    municipalities: ["ท่าช้าง", "โยนก"],
    note: "Auditor เห็นพื้นที่ที่ได้รับมอบหมาย ให้ feedback และดู reference ได้"
  },
  municipality: {
    label: "Municipality User",
    municipalities: ["ปิงโค้ง"],
    note: "Municipality User เห็นเฉพาะข้อมูลพื้นที่ของตนเอง"
  },
  viewer: {
    label: "Viewer",
    municipalities: ["ท่าช้าง", "ปิงโค้ง", "โยนก"],
    note: "Viewer เห็น dashboard สรุปและข้อมูลที่ไม่ละเอียดอ่อน"
  }
};

const financialRecords = [
  {
    municipality: "ท่าช้าง",
    entity: "เทศบาลตำบลท่าช้าง",
    province: "สงขลา",
    fiscalYear: 2567,
    source: "ท่าช้าง67.json",
    title: "รายงานการตรวจสอบงบการเงิน",
    revenue: 191492044.4,
    expenses: 145346083.46,
    net: 46145960.94,
    budget: null,
    totalAssets: 532450592.85,
    liabilities: 2242159.35,
    equity: 530208433.5,
    commitments: 39752600,
    expenseBreakdown: {
      "บุคลากร": 53980929,
      "ดำเนินงาน": 11849848.58,
      "วัสดุ": 5308244.92,
      "เงินอุดหนุน": 51235367.05,
      "ค่าเสื่อม": 18871790.44,
      "อื่น ๆ": 4059903.47
    },
    flags: ["มีภาระผูกพันทุน 38.75M และคดีปกครองดำที่ 50/2565"]
  },
  {
    municipality: "ท่าช้าง",
    entity: "เทศบาลตำบลท่าช้าง",
    province: "สงขลา",
    fiscalYear: 2568,
    source: "ท่าช้าง68.json",
    title: "รายงานการตรวจสอบงบการเงิน",
    revenue: 220469186.83,
    expenses: 162693300.01,
    net: 57775886.82,
    budget: 108250800,
    totalAssets: 594605042.03,
    liabilities: 7472545.32,
    equity: 587132496.71,
    commitments: 34886350.29,
    expenseBreakdown: {
      "บุคลากร": 57366975.23,
      "ดำเนินงาน": 13567582.92,
      "วัสดุ": 7613120.35,
      "เงินอุดหนุน": 55075282.83,
      "ค่าเสื่อม": 21756411.94,
      "อื่น ๆ": 7313926.74
    },
    flags: ["มีภาระผูกพันทุน 32.32M และคดีปกครองดำที่ 66/2567"]
  },
  {
    municipality: "ปิงโค้ง",
    entity: "เทศบาลตำบลปิงโค้ง",
    province: "เชียงใหม่",
    fiscalYear: 2566,
    source: "ปิงโค้ง66.json",
    title: "รายงานงบการเงินประจำปีงบประมาณ ๒๕๖๖",
    revenue: 77690373.48,
    expenses: 69007121.91,
    net: 8527697.17,
    budget: 74000000,
    previousBudget: 70500000,
    totalAssets: 92099845.23,
    liabilities: 7545683.54,
    equity: 84554161.69,
    commitments: null,
    expenseBreakdown: {
      "บุคลากร": 22132335.52,
      "ดำเนินงาน": 8590381.13,
      "วัสดุ": 3137486.3,
      "เงินอุดหนุน": 26814431.67,
      "ค่าเสื่อม": 6066669.56,
      "อื่น ๆ": 2265817.73
    },
    flags: ["มีงบประมาณรวมเพิ่มจากปีก่อน 4.96%"]
  },
  {
    municipality: "ปิงโค้ง",
    entity: "เทศบาลตำบลปิงโค้ง",
    province: "เชียงใหม่",
    fiscalYear: 2567,
    source: "ปิงโค้ง67.json",
    title: "รายงานงบการเงินประจำปี งบประมาณ ๒๕๖๗",
    revenue: 83537791.22,
    expenses: 72736292.39,
    net: 10674009.03,
    budget: 76000000,
    previousBudget: 74000000,
    totalAssets: 10161114.01,
    liabilities: 6306483.32,
    equity: 95304630.69,
    commitments: null,
    expenseBreakdown: {
      "บุคลากร": 24541143.66,
      "ดำเนินงาน": 8449974.93,
      "วัสดุ": 2843567.5,
      "เงินอุดหนุน": 29013660.01,
      "ค่าเสื่อม": 5551470.53,
      "อื่น ๆ": 2336475.76
    },
    flags: ["สินทรัพย์รวม 2567 ต่ำผิดปกติเมื่อเทียบกับ equity และปีข้างเคียง อาจเป็น OCR/mapping issue"]
  },
  {
    municipality: "ปิงโค้ง",
    entity: "เทศบาลตำบลปิงโค้ง",
    province: "เชียงใหม่",
    fiscalYear: 2568,
    source: "ปิงโค้ง68.json",
    title: "รายงานงบการเงินประจำปี งบประมาณ ๒๕๖๘",
    revenue: 85140216.08,
    expenses: 78021326.46,
    net: 7020025.73,
    budget: 83000000,
    previousBudget: 76000000,
    totalAssets: 107436010.49,
    liabilities: 4724793.38,
    equity: 102711217.11,
    commitments: null,
    expenseBreakdown: {
      "บุคลากร": 27966809.3,
      "ดำเนินงาน": 6751709.55,
      "วัสดุ": 3528047.45,
      "เงินอุดหนุน": 30045156.87,
      "ค่าเสื่อม": 6258931.3,
      "อื่น ๆ": 3470672
    },
    flags: ["งบรวมเพิ่มจากปีก่อน 9.21% และมีชื่อแผนการศึกษาแสดงซ้ำในเอกสาร"]
  },
  {
    municipality: "โยนก",
    entity: "เทศบาลตำบลโยนก",
    province: "เชียงราย",
    fiscalYear: 2568,
    source: "โยนก68.json",
    title: "ประกาศรายงานงบการเงินประจำปีและผลการตรวจสอบของสำนักงานตรวจเงินแผ่นดิน",
    revenue: 50061168.69,
    expenses: 40622542.64,
    net: 9438626.05,
    budget: 26237500,
    totalAssets: 104937125.59,
    liabilities: 1423677.84,
    equity: 103513447.75,
    commitments: 1016000,
    expenseBreakdown: {
      "บุคลากร": 13359351.52,
      "ดำเนินงาน": 4789510.85,
      "วัสดุ": 1267893,
      "เงินอุดหนุน": 13970195.04,
      "ค่าเสื่อม": 5341048.87,
      "อื่น ๆ": 1894543.36
    },
    flags: ["มีรายการโครงการจริง 8 รายการใน budget_utilization_report_2568"]
  }
];

const projectSeeds = [
  {
    id: "TC68-01",
    municipality: "ท่าช้าง",
    fiscalYear: 2568,
    name: "ภาระผูกพันที่ดิน อาคาร และสิ่งปลูกสร้าง",
    category: "ภาระผูกพันทุน",
    budget: 25495315.11,
    documentStatus: "partial",
    factorKeys: ["high_commitment", "legal", "missing_docs", "no_baseline"],
    explanation: "มีภาระผูกพันทุนมูลค่าสูงและต้องตรวจเอกสารประกอบการจัดซื้อจัดจ้าง/ราคากลาง",
    references: ["ท่าช้าง68.json > commitments_and_contingencies.capital_expenditure_commitments"]
  },
  {
    id: "TC68-02",
    municipality: "ท่าช้าง",
    fiscalYear: 2568,
    name: "เงินอุดหนุนและบริจาคอื่น",
    category: "รายจ่ายเงินอุดหนุน",
    budget: 45165168.44,
    documentStatus: "partial",
    factorKeys: ["budget_concentration", "missing_docs", "high_cost"],
    explanation: "เป็นหมวดรายจ่ายขนาดใหญ่ ควรเทียบเอกสารอนุมัติและหลักฐานผู้รับเงิน",
    references: ["ท่าช้าง68.json > financial_statements.income_statement.expenses.other_subsidies_and_donations_expenses"]
  },
  {
    id: "TC68-03",
    municipality: "ท่าช้าง",
    fiscalYear: 2568,
    name: "คดีปกครองกรณีรื้อถอนห้องน้ำสนามกีฬา",
    category: "ภาระผูกพันคดี",
    budget: 229000,
    documentStatus: "partial",
    factorKeys: ["legal", "missing_docs"],
    explanation: "มีคดีปกครองและคำฟ้องแย้ง จัดเป็นประเด็นติดตามเอกสารและสถานะคดี",
    references: ["ท่าช้าง68.json > contingent_liabilities_lawsuit.case_number"]
  },
  {
    id: "TC67-01",
    municipality: "ท่าช้าง",
    fiscalYear: 2567,
    name: "ภาระผูกพันทุนและคดีปกครองเดิม",
    category: "ภาระผูกพันทุน",
    budget: 39752600,
    documentStatus: "partial",
    factorKeys: ["high_commitment", "legal", "no_baseline"],
    explanation: "ปี 2567 มีภาระผูกพันทุนและคดีปกครอง จึงควรตรวจ continuity ของเอกสาร",
    references: ["ท่าช้าง67.json > contingencies_and_commitments"]
  },
  {
    id: "PK68-01",
    municipality: "ปิงโค้ง",
    fiscalYear: 2568,
    name: "งบลงทุนประจำปี 2568",
    category: "งบลงทุน",
    budget: 8589900,
    documentStatus: "partial",
    factorKeys: ["budget_spike", "missing_docs", "no_baseline"],
    explanation: "งบรวมปี 2568 เพิ่มจากปีก่อน ควรเชื่อมเอกสารราคากลางและแผนจัดซื้อ",
    references: ["ปิงโค้ง68.json > annual_budget_expenditure_2025.investment_budget_baht"]
  },
  {
    id: "PK68-02",
    municipality: "ปิงโค้ง",
    fiscalYear: 2568,
    name: "แผนการศึกษาแสดงซ้ำในเอกสาร",
    category: "คุณภาพเอกสาร",
    budget: 0,
    documentStatus: "review",
    factorKeys: ["data_quality", "repeat_type"],
    explanation: "ในรายการ plans มีคำว่า การศึกษา ซ้ำ จึงควรตรวจว่าเป็นรายการซ้ำจริงหรือ extraction ซ้ำ",
    references: ["ปิงโค้ง68.json > annual_budget_expenditure_2025.plans"]
  },
  {
    id: "PK67-01",
    municipality: "ปิงโค้ง",
    fiscalYear: 2567,
    name: "สินทรัพย์รวมผิดสัดส่วนกับส่วนทุน",
    category: "คุณภาพข้อมูล",
    budget: 10161114.01,
    documentStatus: "review",
    factorKeys: ["data_quality", "missing_docs"],
    explanation: "สินทรัพย์รวมปี 2567 ต่ำกว่าส่วนทุนและปีข้างเคียงอย่างมาก อาจเป็น OCR หรือ mapping error",
    references: ["ปิงโค้ง67.json > financial_position_statement.assets.total_assets"]
  },
  {
    id: "PK68-03",
    municipality: "ปิงโค้ง",
    fiscalYear: 2568,
    name: "เงินอุดหนุนและบริจาคอื่น",
    category: "รายจ่ายเงินอุดหนุน",
    budget: 19837987.45,
    documentStatus: "complete",
    factorKeys: ["budget_concentration", "high_cost"],
    explanation: "เป็นหมวดรายจ่ายหลักของปี ควรเทียบกับเกณฑ์โครงการประเภทเดียวกัน",
    references: ["ปิงโค้ง68.json > financial_performance_statement.expenses.other_subsidies_and_donations_expenses"]
  },
  {
    id: "YK68-01",
    municipality: "โยนก",
    fiscalYear: 2568,
    name: "โครงการก่อสร้างถนน คสล. ชร.ถ. 116-45 ซอยบ่อขยะ หมู่ที่ 2",
    category: "ถนน คสล.",
    budget: 680000,
    documentStatus: "complete",
    factorKeys: ["repeat_type", "full_disbursement", "no_baseline"],
    explanation: "เป็นหนึ่งในหลายโครงการถนน คสล. และเบิกจ่ายเต็มวงเงิน ต้องมีราคากลางเทียบเคียง",
    references: ["โยนก68.json > budget_utilization_report_2568.projects[0]"]
  },
  {
    id: "YK68-02",
    municipality: "โยนก",
    fiscalYear: 2568,
    name: "โครงการก่อสร้างถนน คสล. ชร.ถ. 116-100 ซอย 12",
    category: "ถนน คสล.",
    budget: 1210000,
    documentStatus: "complete",
    factorKeys: ["repeat_type", "full_disbursement", "high_cost", "no_baseline"],
    explanation: "งบสูงกว่ากลุ่มถนนอื่นในชุดเดียวกัน ควรเทียบปริมาณงานและราคากลาง",
    references: ["โยนก68.json > budget_utilization_report_2568.projects[1]"]
  },
  {
    id: "YK68-03",
    municipality: "โยนก",
    fiscalYear: 2568,
    name: "โครงการก่อสร้างถนน คสล. เข้าพื้นที่การเกษตรนาบ่งกลาง",
    category: "ถนน คสล.",
    budget: 940000,
    documentStatus: "complete",
    factorKeys: ["repeat_type", "full_disbursement", "no_baseline"],
    explanation: "เป็นโครงการถนนซ้ำประเภทเดียวกัน ต้องตรวจ BOQ และราคากลาง",
    references: ["โยนก68.json > budget_utilization_report_2568.projects[2]"]
  },
  {
    id: "YK68-04",
    municipality: "โยนก",
    fiscalYear: 2568,
    name: "โครงการปรับปรุงระบบประปาหมู่บ้าน บ้านทุ่งฟ้าฮ่าม หมู่ที่ 5",
    category: "ระบบประปา",
    budget: 678900,
    documentStatus: "complete",
    factorKeys: ["repeat_type", "full_disbursement"],
    explanation: "อยู่ในกลุ่มงานประปาหลายรายการ ต้องตรวจความจำเป็นรายพื้นที่",
    references: ["โยนก68.json > budget_utilization_report_2568.projects[3]"]
  },
  {
    id: "YK68-05",
    municipality: "โยนก",
    fiscalYear: 2568,
    name: "โครงการปรับปรุงระบบประปา ติดตั้งถังแชมเปญ บ้านโค้งงาม หมู่ที่ 7",
    category: "ระบบประปา",
    budget: 768000,
    documentStatus: "contract",
    factorKeys: ["repeat_type", "full_disbursement", "no_baseline"],
    explanation: "รายการแสดง contract เท่ากับ budget จึงควรตรวจสัญญาและราคากลาง",
    references: ["โยนก68.json > budget_utilization_report_2568.projects[4]"]
  },
  {
    id: "YK68-06",
    municipality: "โยนก",
    fiscalYear: 2568,
    name: "โครงการวางท่อส่งน้ำประปา บ้านโค้งงาม หมู่ที่ 7",
    category: "ระบบประปา",
    budget: 458000,
    documentStatus: "complete",
    factorKeys: ["repeat_type", "full_disbursement"],
    explanation: "โครงการประปาในพื้นที่เดียวกับรายการติดตั้งถัง ต้องตรวจขอบเขตงานไม่ซ้ำซ้อน",
    references: ["โยนก68.json > budget_utilization_report_2568.projects[5]"]
  },
  {
    id: "YK68-07",
    municipality: "โยนก",
    fiscalYear: 2568,
    name: "โครงการก่อสร้างห้องน้ำสาธารณะภายในสำนักงานเทศบาลตำบลโยนก",
    category: "อาคาร/สิ่งปลูกสร้าง",
    budget: 248000,
    documentStatus: "contract",
    factorKeys: ["full_disbursement", "no_baseline"],
    explanation: "รายการทำสัญญาเต็มวงเงิน ควรตรวจเอกสารสัญญาและราคากลาง",
    references: ["โยนก68.json > budget_utilization_report_2568.projects[6]"]
  },
  {
    id: "YK68-08",
    municipality: "โยนก",
    fiscalYear: 2568,
    name: "โครงการก่อสร้างถนน คสล. สายเสียบหนองแกลบ",
    category: "ถนน คสล.",
    budget: 474100,
    documentStatus: "complete",
    factorKeys: ["repeat_type", "full_disbursement"],
    explanation: "เป็นรายการถนนในกลุ่มเดียวกัน ควรตรวจความยาวและ BOQ เทียบรายการอื่น",
    references: ["โยนก68.json > budget_utilization_report_2568.projects[7]"]
  }
];

const legalLinks = [
  {
    issue: "เอกสารราคากลางไม่ครบ",
    law: "ระเบียบจัดซื้อจัดจ้างและการบริหารพัสดุภาครัฐ",
    interpretation: "เป็นประเด็นความครบถ้วนของเอกสาร ไม่ใช่ข้อสรุปว่ามีความผิด",
    action: "ขอราคากลาง BOQ สัญญา และหลักฐานอนุมัติ"
  },
  {
    issue: "งบประมาณหรือหมวดรายจ่ายสูงผิดปกติ",
    law: "หลักวินัยการเงินการคลังของรัฐ และนโยบายบัญชีภาครัฐ",
    interpretation: "ควรเทียบข้อมูลย้อนหลังและกลุ่มโครงการประเภทเดียวกัน",
    action: "ตรวจเหตุผลประกอบ งบโอนเปลี่ยนแปลง และผลการดำเนินงาน"
  },
  {
    issue: "ภาระผูกพันหรือคดีปกครอง",
    law: "มาตรฐานการบัญชีภาครัฐเรื่องภาระผูกพันและหนี้สินที่อาจเกิดขึ้น",
    interpretation: "ต้องติดตามสถานะคดีและการเปิดเผยหมายเหตุงบการเงิน",
    action: "ขอหนังสือคดี สัญญา และบันทึกการเปิดเผยในหมายเหตุ"
  }
];

const sourceFiles = [
  "Mission 3_ Local Budget Fraud Risk & Document Intelligence Assistant.pdf",
  "ท่าช้าง67.json",
  "ท่าช้าง68.json",
  "ปิงโค้ง66.json",
  "ปิงโค้ง67.json",
  "ปิงโค้ง68.json",
  "โยนก68.json"
];

const state = {
  role: "admin",
  municipality: "all",
  risk: "all",
  view: "overview",
  feedback: [
    {
      projectId: "PK67-01",
      text: "ตัวเลขสินทรัพย์รวมดูไม่สอดคล้องกับส่วนทุน ควรตรวจเอกสารต้นฉบับ",
      concern: "high",
      sentiment: "กังวลมาก"
    },
    {
      projectId: "YK68-02",
      text: "เอกสารโครงการควรแนบราคากลางและ BOQ เพื่อเทียบกับถนนรายการอื่น",
      concern: "medium",
      sentiment: "กังวลปานกลาง"
    }
  ]
};

const projects = projectSeeds.map((project) => {
  const score = calculateRiskScore(project);
  return { ...project, score, level: getRiskLevel(score) };
});

const fmtCompact = new Intl.NumberFormat("th-TH", {
  notation: "compact",
  maximumFractionDigits: 1
});

const fmtNumber = new Intl.NumberFormat("th-TH", {
  maximumFractionDigits: 0
});

const fmtPct = new Intl.NumberFormat("th-TH", {
  maximumFractionDigits: 1
});

function calculateRiskScore(project) {
  const factorScore = project.factorKeys.reduce((sum, key) => sum + (FACTORS[key]?.weight || 0), 0);
  const budgetScore = project.budget > 0 ? Math.min(18, Math.log10(project.budget + 1) * 2.2) : 3;
  return Math.min(100, Math.round(16 + budgetScore + factorScore));
}

function getRiskLevel(score) {
  if (score >= 70) return "high";
  if (score >= 45) return "medium";
  return "low";
}

function levelLabel(level) {
  if (level === "high") return "ต้องรีบตรวจ";
  if (level === "medium") return "ขอดูเอกสารเพิ่ม";
  return "ดูปกติ";
}

function levelColor(level) {
  if (level === "high") return "#dc2626";
  if (level === "medium") return "#c2700a";
  return "#15803d";
}

function statusPill(level) {
  return `<span class="status-pill ${level}"><span class="status-dot ${level}"></span>${levelLabel(level)}</span>`;
}

function baht(value) {
  if (value == null || Number.isNaN(value)) return "-";
  return `${fmtCompact.format(value)} บาท`;
}

function fullBaht(value) {
  if (value == null || Number.isNaN(value)) return "-";
  return `${fmtNumber.format(value)} บาท`;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function allowedMunicipalities() {
  return roleProfiles[state.role].municipalities;
}

function activeMunicipalities() {
  const allowed = allowedMunicipalities();
  if (state.municipality !== "all" && allowed.includes(state.municipality)) {
    return [state.municipality];
  }
  return allowed;
}

function visibleRecords() {
  const municipalities = activeMunicipalities();
  return financialRecords.filter((record) => municipalities.includes(record.municipality));
}

function visibleProjects() {
  const municipalities = activeMunicipalities();
  return projects
    .filter((project) => municipalities.includes(project.municipality))
    .filter((project) => state.risk === "all" || project.level === state.risk)
    .filter((project) => state.role !== "viewer" || project.level !== "high" || project.documentStatus !== "partial");
}

function latestRecords(records = visibleRecords()) {
  const latest = new Map();
  records.forEach((record) => {
    const existing = latest.get(record.municipality);
    if (!existing || record.fiscalYear > existing.fiscalYear) {
      latest.set(record.municipality, record);
    }
  });
  return [...latest.values()];
}

function allVisibleProjectsIgnoringRisk() {
  const municipalities = activeMunicipalities();
  return projects
    .filter((project) => municipalities.includes(project.municipality))
    .filter((project) => state.role !== "viewer" || project.level !== "high" || project.documentStatus !== "partial");
}

function riskSummary(projectList = visibleProjects()) {
  return {
    high: projectList.filter((project) => project.level === "high").length,
    medium: projectList.filter((project) => project.level === "medium").length,
    low: projectList.filter((project) => project.level === "low").length
  };
}

function primaryActionFor(project) {
  if (!project) return "เลือก project record เพื่อดู priority";
  if (project.factorKeys.includes("missing_docs") || project.factorKeys.includes("no_baseline")) {
    return "ขอเอกสารราคากลาง BOQ สัญญา และหลักฐานอนุมัติ";
  }
  if (project.factorKeys.includes("data_quality")) {
    return "ตรวจเอกสารต้นฉบับเทียบกับ JSON extraction";
  }
  if (project.factorKeys.includes("legal")) {
    return "ติดตามสถานะคดีและหมายเหตุประกอบงบการเงิน";
  }
  return "เทียบข้อมูลย้อนหลังและโครงการประเภทเดียวกัน";
}

function renderMunicipalityFilter() {
  const select = document.querySelector("#municipalityFilter");
  const allowed = allowedMunicipalities();
  const current = allowed.includes(state.municipality) ? state.municipality : "all";
  state.municipality = current;
  select.innerHTML = [
    `<option value="all">ทุกพื้นที่ที่ role เห็นได้</option>`,
    ...allowed.map((name) => `<option value="${escapeHtml(name)}">${escapeHtml(name)}</option>`)
  ].join("");
  select.value = state.municipality;
}

function renderKpis() {
  const records = latestRecords();
  const allProjects = visibleProjects();
  const totalBudget = records.reduce((sum, record) => sum + (record.budget || record.revenue || 0), 0);
  const totalNet = records.reduce((sum, record) => sum + (record.net || 0), 0);
  const highProjects = allProjects.filter((project) => project.level === "high").length;
  const dataFlags = records.reduce((sum, record) => sum + record.flags.length, 0);

  document.querySelector("#metricBudget").textContent = baht(totalBudget);
  document.querySelector("#metricBudgetHint").textContent = `รวมจาก ${records.length} พื้นที่ (ปีล่าสุดของแต่ละที่)`;
  document.querySelector("#metricNet").textContent = baht(totalNet);
  document.querySelector("#metricNetHint").textContent = totalNet >= 0 ? "รายได้มากกว่ารายจ่าย ถือว่าดี" : "รายจ่ายมากกว่ารายได้ ควรดูเพิ่ม";
  document.querySelector("#metricProjects").textContent = fmtNumber.format(allProjects.length);
  document.querySelector("#metricProjectsHint").textContent = `ในนี้ต้องรีบตรวจ ${highProjects} เรื่อง`;
  document.querySelector("#metricAlerts").textContent = fmtNumber.format(highProjects + dataFlags);
}

function renderCommandStrip() {
  const scopedProjects = allVisibleProjectsIgnoringRisk();
  const summary = riskSummary(scopedProjects);
  const areaCount = activeMunicipalities().length;
  const areaLabel = activeMunicipalities().join(" · ");

  const overall = summary.high > 0 ? "high" : summary.medium > 0 ? "medium" : "low";
  const badge = document.querySelector("#summaryBadge");
  badge.className = `summary-badge ${overall}`;

  let headline;
  let subline;
  if (!scopedProjects.length) {
    headline = "ยังไม่มีรายการให้ดูในมุมมองนี้";
    subline = "ลองเปลี่ยนพื้นที่หรือมุมมองผู้ใช้ด้านบน";
  } else if (summary.high > 0) {
    headline = `กำลังดู ${areaCount} พื้นที่ · พบ ${summary.high} เรื่องที่ต้องรีบตรวจ`;
    subline = `${areaLabel} — เริ่มจากเรื่องสีแดงก่อน แล้วค่อยไล่ดูสีเหลือง`;
  } else if (summary.medium > 0) {
    headline = `กำลังดู ${areaCount} พื้นที่ · ไม่มีเรื่องด่วน แต่มี ${summary.medium} เรื่องที่ขอดูเอกสารเพิ่ม`;
    subline = `${areaLabel} — ยังไม่เจอจุดด่วน แค่ขอเอกสารมาประกอบ`;
  } else {
    headline = `กำลังดู ${areaCount} พื้นที่ · ทุกรายการดูปกติ`;
    subline = `${areaLabel} — ยังไม่พบจุดที่ต้องรีบตรวจ`;
  }

  document.querySelector("#summaryHeadline").textContent = headline;
  document.querySelector("#summarySubline").textContent = subline;
  document.querySelector("#countHigh").textContent = fmtNumber.format(summary.high);
  document.querySelector("#countMedium").textContent = fmtNumber.format(summary.medium);
  document.querySelector("#countLow").textContent = fmtNumber.format(summary.low);
}

function renderRiskCommand() {
  const scopedProjects = allVisibleProjectsIgnoringRisk().sort((a, b) => b.score - a.score);
  const topProject = scopedProjects[0];
  const summary = riskSummary(scopedProjects);

  const hero = document.querySelector("#heroAlert");
  if (topProject) {
    hero.className = `hero-alert ${topProject.level}`;
    hero.dataset.projectId = topProject.id;
    document.querySelector("#heroAlertTitle").textContent = `${topProject.municipality} · ${topProject.name}`;
    document.querySelector("#heroAlertWhy").textContent = topProject.explanation;
    document.querySelector("#heroAlertAction").textContent = primaryActionFor(topProject);
    document.querySelector("#heroAlertScore").textContent =
      `ความน่าสงสัย ${topProject.score}/100 · สถานะ: ${levelLabel(topProject.level)}`;
    document.querySelector("#heroAlertBtn").disabled = false;
  } else {
    hero.className = "hero-alert low";
    delete hero.dataset.projectId;
    document.querySelector("#heroAlertTitle").textContent = "ยังไม่มีเรื่องที่ต้องตรวจในมุมมองนี้";
    document.querySelector("#heroAlertWhy").textContent = "ลองเปลี่ยนพื้นที่หรือมุมมองผู้ใช้ด้านบน";
    document.querySelector("#heroAlertAction").textContent = "ยังไม่ต้องทำอะไรเพิ่ม";
    document.querySelector("#heroAlertScore").textContent = "-";
    document.querySelector("#heroAlertBtn").disabled = true;
  }

  document.querySelector("#projectTableHint").textContent =
    `ต้องรีบตรวจ ${summary.high} · ขอดูเอกสารเพิ่ม ${summary.medium} · ดูปกติ ${summary.low} — คะแนนเป็นแค่สัญญาณ ไม่ใช่ข้อสรุปว่าทุจริต`;

  document.querySelector("#riskHeatmap").innerHTML = scopedProjects
    .slice(0, 16)
    .map((project) => `
      <button type="button" class="heat-cell ${project.level}" data-project-id="${escapeHtml(project.id)}" title="${escapeHtml(project.name)}">
        <span class="heat-area">${escapeHtml(project.municipality)}</span>
        <span class="heat-status"><span class="status-dot ${project.level}"></span>${levelLabel(project.level)}</span>
      </button>
    `)
    .join("") || `<div class="empty-state">ไม่มีข้อมูล</div>`;
}

function renderTrendChart() {
  const records = visibleRecords().sort((a, b) => a.fiscalYear - b.fiscalYear);
  const subtitle = document.querySelector("#trendSubtitle");
  subtitle.textContent = `กำลังดู: ${activeMunicipalities().join(" · ")}`;

  if (!records.length) {
    document.querySelector("#trendChart").innerHTML = `<div class="empty-state">ไม่มีข้อมูลสำหรับ role นี้</div>`;
    return;
  }

  const width = 860;
  const height = 290;
  const pad = { top: 20, right: 28, bottom: 42, left: 72 };
  const maxValue = Math.max(...records.flatMap((record) => [record.revenue, record.expenses, Math.abs(record.net)]), 1);
  const minValue = Math.min(0, ...records.map((record) => record.net));
  const span = maxValue - minValue || 1;
  const chartW = width - pad.left - pad.right;
  const chartH = height - pad.top - pad.bottom;
  const xFor = (index) => pad.left + (records.length === 1 ? chartW / 2 : (chartW * index) / (records.length - 1));
  const yFor = (value) => pad.top + chartH - ((value - minValue) / span) * chartH;

  const series = [
    { key: "revenue", color: "#0f766e", label: "รายได้" },
    { key: "expenses", color: "#d97706", label: "รายจ่าย" },
    { key: "net", color: "#2563eb", label: "ผลสุทธิ" }
  ];

  const gridLines = [0, 0.25, 0.5, 0.75, 1]
    .map((step) => {
      const y = pad.top + chartH * step;
      const value = maxValue - span * step;
      return `<line class="chart-gridline" x1="${pad.left}" y1="${y}" x2="${width - pad.right}" y2="${y}"></line>
        <text class="axis-label" x="12" y="${y + 4}">${escapeHtml(fmtCompact.format(value))}</text>`;
    })
    .join("");

  const seriesSvg = series
    .map((item) => {
      const points = records.map((record, index) => `${xFor(index)},${yFor(record[item.key])}`).join(" ");
      const circles = records
        .map((record, index) => `<circle cx="${xFor(index)}" cy="${yFor(record[item.key])}" r="4" fill="${item.color}"></circle>`)
        .join("");
      return `<polyline points="${points}" fill="none" stroke="${item.color}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"></polyline>${circles}`;
    })
    .join("");

  const xLabels = records
    .map((record, index) => {
      const label = `${record.municipality} ${record.fiscalYear}`;
      return `<text class="axis-label" x="${xFor(index)}" y="${height - 14}" text-anchor="middle">${escapeHtml(label)}</text>`;
    })
    .join("");

  document.querySelector("#trendChart").innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="none">
      ${gridLines}
      <line x1="${pad.left}" y1="${pad.top + chartH}" x2="${width - pad.right}" y2="${pad.top + chartH}" stroke="#bfc8d2"></line>
      ${seriesSvg}
      ${xLabels}
    </svg>
  `;
}

function renderComposition() {
  const records = latestRecords();
  const subtitle = document.querySelector("#compositionSubtitle");
  const target = records.length === 1 ? records[0] : records.reduce((latest, record) => (record.revenue > latest.revenue ? record : latest), records[0]);
  subtitle.textContent = `${target.entity} ปี ${target.fiscalYear}`;
  const entries = Object.entries(target.expenseBreakdown).sort((a, b) => b[1] - a[1]);
  const max = Math.max(...entries.map(([, value]) => value), 1);
  const colors = ["#0f766e", "#d97706", "#2563eb", "#16a34a", "#b42318", "#475467"];

  document.querySelector("#compositionChart").innerHTML = entries
    .map(([label, value], index) => {
      const width = Math.max(2, (value / max) * 100);
      return `
        <div class="bar-row">
          <span class="bar-label">${escapeHtml(label)}</span>
          <span class="bar-track"><span class="bar-fill" style="width:${width}%; background:${colors[index % colors.length]}"></span></span>
          <span class="bar-value">${baht(value)}</span>
        </div>
      `;
    })
    .join("");
}

function renderMunicipalityTable() {
  const tbody = document.querySelector("#municipalityTable");
  const rows = latestRecords()
    .map((record) => {
      const muniProjects = projects.filter((project) => project.municipality === record.municipality);
      const budget = muniProjects.reduce((sum, project) => sum + project.budget, 0);
      const high = muniProjects.filter((project) => project.level === "high").length;
      const avg = muniProjects.reduce((sum, project) => sum + project.score, 0) / Math.max(1, muniProjects.length);
      const level = getRiskLevel(avg);
      const note = record.flags[0] || "ไม่พบข้อสังเกตสำคัญจากข้อมูลตัวอย่าง";
      return `
        <tr>
          <td>
            <span class="project-title">${escapeHtml(record.entity)}</span>
            <span class="project-subtitle">${escapeHtml(record.province)} · ปี ${record.fiscalYear}</span>
          </td>
          <td>${fmtNumber.format(muniProjects.length)}</td>
          <td class="cell-amount">${baht(budget)}</td>
          <td>${fmtNumber.format(high)} เรื่อง</td>
          <td>${statusPill(level)}<span class="risk-score">เฉลี่ย ${Math.round(avg)}/100</span></td>
          <td>${escapeHtml(note)}</td>
        </tr>
      `;
    })
    .join("");
  tbody.innerHTML = rows || `<tr><td colspan="6" class="empty-state">ไม่มีข้อมูล</td></tr>`;
}

function renderProjectTable() {
  const tbody = document.querySelector("#projectTable");
  const rows = visibleProjects()
    .sort((a, b) => b.score - a.score)
    .map((project) => {
      const factors = project.factorKeys
        .map((key) => `<span class="tag signal">${escapeHtml(FACTORS[key]?.label || key)}</span>`)
        .join("");
      return `
        <tr class="project-row" data-project-id="${escapeHtml(project.id)}">
          <td>
            <span class="project-title">${escapeHtml(project.name)}</span>
            <span class="project-subtitle">${escapeHtml(project.category)} · ปี ${project.fiscalYear}</span>
          </td>
          <td>${escapeHtml(project.municipality)}</td>
          <td class="cell-amount">${fullBaht(project.budget)}</td>
          <td class="risk-cell">${statusPill(project.level)}<span class="risk-score">ความน่าสงสัย ${project.score}/100</span></td>
          <td>${factors}<span class="project-subtitle">${escapeHtml(project.explanation)}</span></td>
          <td class="cell-action">${escapeHtml(primaryActionFor(project))}</td>
        </tr>
      `;
    })
    .join("");
  tbody.innerHTML = rows || `<tr><td colspan="6" class="empty-state">ไม่มีรายการตามตัวกรองนี้ ลองเปลี่ยนพื้นที่หรือระดับด้านบน</td></tr>`;
}

function renderFactorList() {
  const list = document.querySelector("#factorList");
  const counts = new Map();
  visibleProjects().forEach((project) => {
    project.factorKeys.forEach((key) => counts.set(key, (counts.get(key) || 0) + 1));
  });
  list.innerHTML = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([key, count]) => `
      <div class="factor-card">
        <strong>${escapeHtml(FACTORS[key]?.label || key)}</strong>
        <span>พบใน <span class="factor-count">${fmtNumber.format(count)} รายการ</span> ที่กำลังดูอยู่</span>
      </div>
    `)
    .join("") || `<div class="empty-state">ยังไม่พบสัญญาณในรายการที่เลือก</div>`;
}

function renderLegalList() {
  document.querySelector("#legalList").innerHTML = legalLinks
    .map((item) => `
      <div class="legal-card">
        <strong>${escapeHtml(item.issue)}</strong>
        <span>${escapeHtml(item.law)}</span>
        <span>${escapeHtml(item.interpretation)}</span>
        <span><b>ตรวจต่อ:</b> ${escapeHtml(item.action)}</span>
      </div>
    `)
    .join("");
}

function renderFeedbackControls() {
  const select = document.querySelector("#feedbackProject");
  const options = visibleProjects()
    .map((project) => `<option value="${escapeHtml(project.id)}">${escapeHtml(project.municipality)} · ${escapeHtml(project.name)}</option>`)
    .join("");
  select.innerHTML = options || `<option value="">ไม่มี project records</option>`;
  select.disabled = state.role === "viewer";
  document.querySelector("#feedbackText").disabled = state.role === "viewer";
  document.querySelector("#concernLevel").disabled = state.role === "viewer";
  document.querySelector("#feedbackForm button").disabled = state.role === "viewer";
}

function renderFeedbackList() {
  const visibleIds = new Set(visibleProjects().map((project) => project.id));
  const items = state.feedback.filter((item) => visibleIds.has(item.projectId));
  document.querySelector("#feedbackList").innerHTML = items
    .map((item) => {
      const project = projects.find((candidate) => candidate.id === item.projectId);
      const level = item.concern === "high" ? "high" : item.concern === "medium" ? "medium" : "low";
      return `
        <div class="feedback-card">
          <strong>${escapeHtml(project?.name || item.projectId)}</strong>
          <span>${escapeHtml(item.text)}</span>
          <span><span class="status-pill ${level}"><span class="status-dot ${level}"></span>${escapeHtml(item.sentiment)}</span></span>
        </div>
      `;
    })
    .join("") || `<div class="empty-state">ยังไม่มีความเห็นสำหรับรายการที่เลือก</div>`;
}

function renderSources() {
  document.querySelector("#sourceList").innerHTML = sourceFiles
    .map((source) => `<div class="source-card"><strong>${escapeHtml(source)}</strong><span>ไฟล์ข้อมูลต้นทางที่นำมาใช้</span></div>`)
    .join("");
}

function renderViewSections() {
  document.querySelectorAll(".view-section").forEach((section) => {
    section.hidden = section.dataset.view !== state.view;
  });
  document.querySelectorAll(".nav-button").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === state.view);
  });
}

function renderProjectDrawer(project) {
  const drawer = document.querySelector("#projectDrawer");
  const content = document.querySelector("#drawerContent");
  const scorePct = `${project.score}%`;
  const docStatusLabel = {
    partial: "เอกสารยังไม่ครบ",
    review: "ต้องตรวจทาน",
    complete: "เอกสารครบ",
    contract: "ทำสัญญาแล้ว"
  };
  const factors = project.factorKeys
    .map((key) => {
      const factor = FACTORS[key] || { label: key, weight: 0 };
      return `<li><strong>${escapeHtml(factor.label)}</strong></li>`;
    })
    .join("");
  const refs = project.references.map((ref) => `<li>${escapeHtml(ref)}</li>`).join("");

  content.innerHTML = `
    <p class="drawer-kicker">${escapeHtml(project.municipality)} · ${escapeHtml(project.category)} · ปี ${project.fiscalYear}</p>
    <h2 class="drawer-title" id="drawerTitle">${escapeHtml(project.name)}</h2>
    <div class="drawer-meta">
      ${statusPill(project.level)}
      <span class="tag ref">งบ ${fullBaht(project.budget)}</span>
      <span class="tag ref">เอกสาร: ${escapeHtml(docStatusLabel[project.documentStatus] || project.documentStatus)}</span>
    </div>

    <div class="drawer-score">
      <div class="score-ring" style="--score: ${scorePct}; --ring-color: ${levelColor(project.level)}">
        <span>${project.score}</span>
      </div>
      <div>
        <strong>คะแนนความน่าสงสัย (ยิ่งมากยิ่งต้องตรวจ)</strong>
        <p>${escapeHtml(project.explanation)}</p>
      </div>
    </div>

    <div class="drawer-section">
      <h3>สัญญาณที่พบในรายการนี้</h3>
      <ul class="drawer-list">${factors}</ul>
    </div>

    <div class="drawer-section">
      <h3>สิ่งที่ควรทำต่อ</h3>
      <p class="drawer-next">${escapeHtml(primaryActionFor(project))}</p>
    </div>

    <div class="drawer-section">
      <h3>อ้างอิงจากไฟล์</h3>
      <ul class="drawer-list">${refs}</ul>
    </div>
  `;

  drawer.classList.add("open");
  drawer.setAttribute("aria-hidden", "false");
}

function openProjectDrawer(projectId) {
  const project = projects.find((candidate) => candidate.id === projectId);
  if (project) {
    renderProjectDrawer(project);
  }
}

function closeProjectDrawer() {
  const drawer = document.querySelector("#projectDrawer");
  drawer.classList.remove("open");
  drawer.setAttribute("aria-hidden", "true");
}

function addChatMessage(role, text, refs = []) {
  const windowEl = document.querySelector("#chatWindow");
  const refsHtml = refs.length
    ? `<div class="chat-refs">${refs.map((ref) => `<span class="tag ref">${escapeHtml(ref)}</span>`).join("")}</div>`
    : "";
  windowEl.insertAdjacentHTML(
    "beforeend",
    `<div class="chat-message ${role}"><p>${escapeHtml(text)}</p>${refsHtml}</div>`
  );
  windowEl.scrollTop = windowEl.scrollHeight;
}

function answerQuestion(question) {
  const q = question.toLowerCase();
  const scopedProjects = visibleProjects().sort((a, b) => b.score - a.score);
  const records = latestRecords();

  if (q.includes("กฎหมาย") || q.includes("ระเบียบ")) {
    return {
      text: "ประเด็นหลักที่เชื่อมกับระเบียบคือเอกสารราคากลางไม่ครบ งบสูงผิดปกติ และภาระผูกพัน/คดี ระบบแสดงเป็นข้อควรตรวจต่อ ไม่ใช่คำวินิจฉัยทางกฎหมาย",
      refs: ["Mission 3 PDF > Feature 5", "Legal & Regulation Linkage panel"]
    };
  }

  if (q.includes("เอกสาร") || q.includes("ขาด") || q.includes("ราคากลาง")) {
    const missing = scopedProjects.filter((project) => project.factorKeys.includes("missing_docs") || project.factorKeys.includes("no_baseline"));
    const names = missing.slice(0, 4).map((project) => project.name).join(" | ");
    return {
      text: missing.length
        ? `พบ ${missing.length} records ที่ควรตรวจเอกสารเพิ่ม โดยเฉพาะ ${names}`
        : "ใน filter ปัจจุบันไม่พบ record ที่ถูก tag ว่าเอกสารขาด แต่ควรตรวจต้นฉบับก่อนสรุปเสมอ",
      refs: missing.flatMap((project) => project.references).slice(0, 4)
    };
  }

  if (q.includes("สูงสุด") || q.includes("งบรวม")) {
    const ranked = records
      .map((record) => ({ ...record, comparableBudget: record.budget || record.revenue }))
      .sort((a, b) => b.comparableBudget - a.comparableBudget);
    const top = ranked[0];
    return {
      text: top
        ? `${top.entity} ปี ${top.fiscalYear} มีงบ/รายได้รวมล่าสุดสูงสุดในมุมมองนี้ที่ ${fullBaht(top.comparableBudget)}`
        : "ไม่มีข้อมูลในมุมมองนี้",
      refs: top ? [top.source] : []
    };
  }

  if (q.includes("เสี่ยง") || q.includes("risk") || q.includes("โครงการ")) {
    const top = scopedProjects.slice(0, 3);
    return {
      text: top.length
        ? `records ที่ควรตรวจต่อก่อนคือ ${top.map((project) => `${project.name} (${project.score}/100)`).join(" | ")}`
        : "ไม่มี project risk records ตาม filter ปัจจุบัน",
      refs: top.flatMap((project) => project.references).slice(0, 4)
    };
  }

  return {
    text: "จากข้อมูลที่เห็นได้ใน role นี้ ระบบสรุปได้เฉพาะระดับ risk/anomaly พร้อม reference ถ้าต้องการคำตอบเจาะจงให้ถามเรื่องงบรวม เอกสารที่ขาด โครงการเสี่ยง หรือกฎหมายที่เกี่ยวข้อง",
    refs: ["Mission 3 PDF > Responsible AI", ...sourceFiles.slice(1, 3)]
  };
}

function analyzeFeedback(text, concern) {
  const highWords = ["ไม่ครบ", "ผิดปกติ", "ราคากลาง", "คดี", "กังวล", "สูง", "ตรวจสอบ"];
  const lowWords = ["ครบ", "ชัดเจน", "ไม่มีข้อสังเกต", "ปกติ"];
  const highHits = highWords.filter((word) => text.includes(word)).length;
  const lowHits = lowWords.filter((word) => text.includes(word)).length;
  if (concern === "high" || highHits >= 2) return "กังวลมาก";
  if (concern === "low" && lowHits > highHits) return "กังวลน้อย";
  return "กังวลปานกลาง";
}

function renderAll() {
  renderMunicipalityFilter();
  document.querySelector("#permissionNote").textContent = roleProfiles[state.role].note;
  renderCommandStrip();
  renderKpis();
  renderTrendChart();
  renderComposition();
  renderMunicipalityTable();
  renderProjectTable();
  renderRiskCommand();
  renderFactorList();
  renderLegalList();
  renderFeedbackControls();
  renderFeedbackList();
  renderSources();
  renderViewSections();
}

function init() {
  document.querySelectorAll(".nav-button").forEach((button) => {
    button.addEventListener("click", () => {
      state.view = button.dataset.view;
      renderViewSections();
    });
  });

  document.querySelectorAll(".role-button").forEach((button) => {
    button.addEventListener("click", () => {
      state.role = button.dataset.role;
      document.querySelectorAll(".role-button").forEach((candidate) => candidate.classList.remove("active"));
      button.classList.add("active");
      renderAll();
    });
  });

  document.querySelector("#municipalityFilter").addEventListener("change", (event) => {
    state.municipality = event.target.value;
    renderAll();
  });

  document.querySelector("#riskFilter").addEventListener("change", (event) => {
    state.risk = event.target.value;
    renderAll();
  });

  document.querySelectorAll(".quick-questions button").forEach((button) => {
    button.addEventListener("click", () => {
      const question = button.dataset.question;
      addChatMessage("user", question);
      const answer = answerQuestion(question);
      addChatMessage("bot", answer.text, answer.refs);
    });
  });

  document.querySelector("#chatForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const input = document.querySelector("#chatInput");
    const question = input.value.trim();
    if (!question) return;
    addChatMessage("user", question);
    const answer = answerQuestion(question);
    addChatMessage("bot", answer.text, answer.refs);
    input.value = "";
  });

  document.querySelector("#feedbackForm").addEventListener("submit", (event) => {
    event.preventDefault();
    if (state.role === "viewer") return;
    const projectId = document.querySelector("#feedbackProject").value;
    const text = document.querySelector("#feedbackText").value.trim();
    const concern = document.querySelector("#concernLevel").value;
    if (!projectId || !text) return;
    state.feedback.unshift({
      projectId,
      text,
      concern,
      sentiment: analyzeFeedback(text, concern)
    });
    document.querySelector("#feedbackText").value = "";
    renderFeedbackList();
  });

  document.querySelector("#projectTable").addEventListener("click", (event) => {
    const row = event.target.closest(".project-row");
    if (row) {
      openProjectDrawer(row.dataset.projectId);
    }
  });

  document.querySelector("#riskHeatmap").addEventListener("click", (event) => {
    const cell = event.target.closest("[data-project-id]");
    if (cell) {
      openProjectDrawer(cell.dataset.projectId);
    }
  });

  document.querySelector("#heroAlertBtn").addEventListener("click", () => {
    const id = document.querySelector("#heroAlert").dataset.projectId;
    if (id) {
      openProjectDrawer(id);
    }
  });

  document.querySelector("#drawerClose").addEventListener("click", closeProjectDrawer);
  document.querySelector("#drawerBackdrop").addEventListener("click", closeProjectDrawer);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeProjectDrawer();
    }
  });

  renderAll();
  addChatMessage(
    "bot",
    "สวัสดีครับ ลองถามได้เลย เช่น โครงการไหนต้องรีบตรวจ เอกสารอะไรยังขาด หรือ ตำบลไหนงบเยอะสุด — ทุกคำตอบจะบอกด้วยว่าอ้างอิงจากไฟล์ไหน",
    ["ข้อมูล: ท่าช้าง 67/68, ปิงโค้ง 66-68, โยนก 68"]
  );
}

document.addEventListener("DOMContentLoaded", init);
