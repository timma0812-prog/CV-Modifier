import type { CnProjectMetrics, ResumeData } from "@/schema/resume/data";

import { generateId } from "@/utils/string";

const DEFAULT_CN_EXTENSIONS = {
  cn: {
    audience: "domestic" as const,
    base: {
      targetRole: "ai_engineer" as const,
      namePinyin: "",
      photo: "",
      gender: "undisclosed" as const,
      birthYearMonth: "",
      availableFrom: "immediate" as const,
      expectedSalary: {
        min: 0,
        max: 0,
        period: "monthly" as const,
        currency: "CNY" as const,
        visible: false,
      },
      jobTarget: "",
      certificateLevel: [] as string[],
      englishLevel: "",
      githubUrl: "",
      blogUrl: "",
    },
    role: {
      aiTools: [] as string[],
      modelStack: [] as string[],
      modelAccessMode: [] as string[],
      ragExperience: "",
      promptEngineering: "",
      evalMethod: "",
    },
    project: {},
  },
};

const FIELD_LABELS = {
  male: "男",
  female: "女",
  undisclosed: "不透露",
  immediate: "立即到岗",
  "2weeks": "两周内",
  "1month": "一个月内",
  date: "可指定日期",
  monthly: "月薪",
  yearly: "年薪",
} as const;

type CnGender = keyof Pick<typeof FIELD_LABELS, "male" | "female" | "undisclosed">;
type CnAvailableFrom = keyof Pick<typeof FIELD_LABELS, "immediate" | "2weeks" | "1month" | "date">;

export function normalizeCnExtensions(data: ResumeData) {
  if (!data.extensions) {
    data.extensions = structuredClone(DEFAULT_CN_EXTENSIONS);
  }

  const cn = data.extensions.cn;

  // Keep this in sync with audience rule: overseas templates hide personal-demographic fields.
  if (cn.audience === "overseas") {
    cn.base.photo = "";
    cn.base.gender = "undisclosed";
    cn.base.birthYearMonth = "";
  }

  // Token usage fields must be project-level only.
  const baseAny = cn.base as Record<string, unknown>;
  delete baseAny.tokenInput;
  delete baseAny.tokenOutput;
  delete baseAny.monthlyTokenUsage;

  if (!cn.base.expectedSalary.visible) {
    cn.base.expectedSalary.min = 0;
    cn.base.expectedSalary.max = 0;
  }

  if (cn.base.expectedSalary.min > cn.base.expectedSalary.max) {
    const min = cn.base.expectedSalary.max;
    const max = cn.base.expectedSalary.min;
    cn.base.expectedSalary.min = min;
    cn.base.expectedSalary.max = max;
  }
}

function upsertBasicCustomField(data: ResumeData, id: string, icon: string, text: string, link = "") {
  const fields = data.basics.customFields;
  const index = fields.findIndex((field) => field.id === id);

  if (!text.trim()) {
    if (index >= 0) fields.splice(index, 1);
    return;
  }

  const next = { id, icon, text, link };
  if (index >= 0) fields[index] = next;
  else fields.push(next);
}

function upsertProfileItem(data: ResumeData, id: string, icon: string, network: string, url: string, username: string) {
  const items = data.sections.profiles.items;
  const index = items.findIndex((item) => item.id === id);

  if (!url.trim()) {
    if (index >= 0) items.splice(index, 1);
    return;
  }

  const normalizedUrl = /^https?:\/\//i.test(url) ? url : `https://${url}`;
  const cleanUsername = username.replace(/^https?:\/\//i, "").replace(/\/$/, "");
  const label = cleanUsername || normalizedUrl;
  const next = {
    id,
    hidden: false,
    options: { showLinkInTitle: false },
    icon,
    iconColor: "",
    network,
    username: cleanUsername,
    website: {
      url: normalizedUrl,
      label,
    },
  };

  if (index >= 0) items[index] = next;
  else items.push(next);
}

function upsertSkillGroup(
  data: ResumeData,
  id: string,
  icon: string,
  name: string,
  keywords: string[],
  proficiency = "",
  level = 0,
) {
  const items = data.sections.skills.items;
  const index = items.findIndex((item) => item.id === id);
  const normalizedKeywords = keywords.filter(Boolean);

  if (normalizedKeywords.length === 0) {
    if (index >= 0) items.splice(index, 1);
    return;
  }

  const next = {
    id,
    hidden: false,
    icon,
    iconColor: "",
    name,
    proficiency,
    level,
    keywords: normalizedKeywords,
  };

  if (index >= 0) items[index] = next;
  else items.push(next);
}

function upsertLanguageItem(data: ResumeData, id: string, fluency: string) {
  const items = data.sections.languages.items;
  const index = items.findIndex((item) => item.id === id);

  if (!fluency.trim()) {
    if (index >= 0) items.splice(index, 1);
    return;
  }

  const next = {
    id,
    hidden: false,
    language: "English",
    fluency,
    level: 0,
  };

  if (index >= 0) items[index] = next;
  else items.push(next);
}

function ensureCertificateEntry(data: ResumeData, level: string, index: number) {
  const prefix = "cn-cert-level-";
  const existingIndex = data.sections.certifications.items.findIndex((item) => item.id === `${prefix}${index + 1}`);

  const next = {
    id: `${prefix}${index + 1}`,
    hidden: false,
    options: { showLinkInTitle: false },
    title: level,
    issuer: "Candidate Provided",
    date: "",
    website: { url: "", label: "" },
    description: "",
  };

  if (existingIndex >= 0) data.sections.certifications.items[existingIndex] = next;
  else data.sections.certifications.items.push(next);
}

function syncCertificateLevels(data: ResumeData, levels: string[]) {
  const clean = levels.filter(Boolean);
  data.sections.certifications.items = data.sections.certifications.items.filter((item) => !item.id.startsWith("cn-cert-level-"));

  clean.forEach((level, index) => {
    ensureCertificateEntry(data, level, index);
  });
}

function formatExpectedSalary(min: number, max: number, period: "monthly" | "yearly") {
  const normalizedMin = Number.isFinite(min) ? min : 0;
  const normalizedMax = Number.isFinite(max) ? max : 0;
  return `${normalizedMin}-${normalizedMax} ${FIELD_LABELS[period]}`;
}

function ensureProjectMetricsHtml(description: string, labels: Array<{ label: string; value?: string | number | null }>) {
  const cleaned = description.replace(/<ul data-cn-ai-metrics="true">[\s\S]*?<\/ul>/g, "").trim();
  const lines = labels
    .filter((item) => item.value !== undefined && item.value !== null && `${item.value}`.trim() !== "")
    .map((item) => `<li><p>${item.label}：${item.value}</p></li>`);

  if (lines.length === 0) return cleaned;
  const metrics = `<ul data-cn-ai-metrics="true">${lines.join("")}</ul>`;
  return `${cleaned}${cleaned ? "" : "<p></p>"}${metrics}`;
}

export function syncCnDerivedFields(data: ResumeData) {
  normalizeCnExtensions(data);
  const cn = data.extensions.cn;

  if (cn.base.photo) {
    data.picture.url = cn.base.photo;
    data.picture.hidden = false;
  } else if (cn.audience === "overseas") {
    data.picture.hidden = true;
  }

  upsertBasicCustomField(data, "cn-name-pinyin", "identification-card", `姓名拼音：${cn.base.namePinyin}`);
  upsertBasicCustomField(
    data,
    "cn-gender",
    "user",
    cn.audience === "domestic" ? `性别：${FIELD_LABELS[cn.base.gender as CnGender]}` : "",
  );
  upsertBasicCustomField(
    data,
    "cn-birth-year-month",
    "calendar",
    cn.audience === "domestic" && cn.base.birthYearMonth ? `出生年月：${cn.base.birthYearMonth}` : "",
  );
  upsertBasicCustomField(
    data,
    "cn-available-from",
    "clock",
    `到岗时间：${FIELD_LABELS[cn.base.availableFrom as CnAvailableFrom]}`,
  );
  upsertBasicCustomField(
    data,
    "cn-job-target",
    "target",
    cn.base.jobTarget ? `求职意向：${cn.base.jobTarget}` : "",
  );
  upsertBasicCustomField(
    data,
    "cn-expected-salary",
    "wallet",
    cn.base.expectedSalary.visible
      ? `薪资期望：${formatExpectedSalary(
          cn.base.expectedSalary.min,
          cn.base.expectedSalary.max,
          cn.base.expectedSalary.period,
        )}`
      : "",
  );

  upsertProfileItem(data, "cn-github", "github-logo", "GitHub", cn.base.githubUrl, cn.base.githubUrl);
  upsertProfileItem(data, "cn-blog", "globe", "Blog", cn.base.blogUrl, cn.base.blogUrl);
  upsertLanguageItem(data, "cn-english-level", cn.base.englishLevel);
  syncCertificateLevels(data, cn.base.certificateLevel);

  if (cn.base.targetRole === "ai_engineer") {
    upsertSkillGroup(data, "cn-ai-tools", "robot", "AI Tools", cn.role.aiTools);
    upsertSkillGroup(data, "cn-model-stack", "cpu", "Model Stack", cn.role.modelStack);
  } else {
    upsertSkillGroup(data, "cn-ai-tools", "robot", "AI Tools", []);
    upsertSkillGroup(data, "cn-model-stack", "cpu", "Model Stack", []);
  }

  const projectsById = new Map(data.sections.projects.items.map((project) => [project.id, project]));

  Object.entries(cn.project as Record<string, CnProjectMetrics>).forEach(([projectId, metrics]) => {
    const project = projectsById.get(projectId);
    if (!project) return;

    if (!metrics.isAIProject) {
      project.cn = {
        ...metrics,
        isAIProject: false,
      };
      project.description = ensureProjectMetricsHtml(project.description, []);
      return;
    }

    project.cn = { ...metrics };
    project.description = ensureProjectMetricsHtml(project.description, [
      { label: "项目AI工具", value: metrics.projectAITools?.join(", ") },
      { label: "月均Token使用量", value: metrics.monthlyTokenUsage },
      { label: "输入Token总量", value: metrics.tokenInput },
      { label: "输出Token总量", value: metrics.tokenOutput },
      { label: "月均Token成本(元)", value: metrics.monthlyCostCny },
      { label: "Token成本优化率(%)", value: metrics.tokenCostOptimizationPercent },
      { label: "P95延迟(ms)", value: metrics.p95LatencyMs },
    ]);
  });

  for (const project of data.sections.projects.items) {
    if (!project.cn) {
      project.cn = {
        isAIProject: false,
        projectAITools: [],
      };
    }
  }
}

export function createDefaultProjectMetrics() {
  return {
    isAIProject: false,
    projectAITools: [],
    tokenInput: undefined,
    tokenOutput: undefined,
    monthlyTokenUsage: undefined,
    monthlyCostCny: undefined,
    tokenCostOptimizationPercent: undefined,
    p95LatencyMs: undefined,
  };
}

export function addCnProjectMetricsId(data: ResumeData, projectId?: string) {
  if (!projectId) return;
  normalizeCnExtensions(data);
  if (!data.extensions.cn.project[projectId]) {
    data.extensions.cn.project[projectId] = createDefaultProjectMetrics();
  }
}

export function ensureCnProjectMetricsForExistingProjects(data: ResumeData) {
  normalizeCnExtensions(data);
  for (const project of data.sections.projects.items) {
    if (!data.extensions.cn.project[project.id]) {
      data.extensions.cn.project[project.id] = createDefaultProjectMetrics();
    }
    if (!project.id) {
      project.id = generateId();
    }
  }
}
