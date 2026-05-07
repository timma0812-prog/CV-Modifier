# 中国企业简历二开字段方案 v0.2

## 1. 已确认策略

1. Token 使用量只放在项目维度，不放个人维度。
2. 薪资期望字段默认隐藏，支持用户手动开启。
3. 海外岗位模板自动隐藏照片、性别、出生年月。

## 2. 配置文件目录

```text
config/resume-fields/
  field.schema.json
  packs/
    base.cn.v2.json
    role.ai-engineer.cn.v2.json
    project.ai-metrics.cn.v2.json
  rules/
    rules.cn.v2.json
  render/
    render-map.cn.v2.json
```

## 3. 数据模型建议

优先使用单表 JSON 扩展，减少对现有 Reactive Resume 结构改动。

```ts
interface CnResumeExtension {
  version: "2.0.0";
  audience: "domestic" | "overseas";
  base: {
    targetRole: string;
    namePinyin: string;
    photo?: string;
    gender?: "male" | "female" | "undisclosed";
    birthYearMonth?: string; // YYYY-MM
    availableFrom: string;
    expectedSalary?: {
      min: number;
      max: number;
      period: "monthly" | "yearly";
      currency: "CNY";
      visible: boolean;
    };
    jobTarget: string;
    certificateLevel?: string[];
    englishLevel?: string;
    githubUrl?: string;
    blogUrl?: string;
  };
  role: {
    aiTools?: string[];
    modelStack?: string[];
    modelAccessMode?: string[];
    ragExperience?: string;
    promptEngineering?: string;
    evalMethod?: string;
  };
  project: Record<string, {
    isAIProject?: boolean;
    projectAITools?: string[];
    tokenInput?: number;
    tokenOutput?: number;
    monthlyTokenUsage?: number;
    monthlyCostCny?: number;
    tokenCostOptimizationPercent?: number;
    p95LatencyMs?: number;
  }>;
}
```

说明：`project` 以 `projectItemId` 作为 key，避免破坏原有 `sections.projects.items` 结构。

## 4. 前端实现拆分

### 4.1 组件层

1. `FieldPackLoader`: 根据 `targetRole` 加载基础包 + 岗位包 + 项目包。
2. `DynamicFieldRenderer`: 按 `type` 渲染组件（text/select/month/image/currencyRange 等）。
3. `VisibilityEngine`: 处理 `display` 与 `visibleWhen`。
4. `RuleEngine`: 执行 `rules.cn.v2.json` 的校验与自动隐藏逻辑。
5. `ProjectMetricsPanel`: 在每个项目编辑卡片中显示 AI 指标字段。

### 4.2 表单交互

1. 选择目标岗位后，动态挂载岗位字段。
2. 项目标记为 AI 项目后，展开 Token 与成本指标。
3. 当模板受众为 overseas 时，自动隐藏三项敏感字段。
4. 薪资字段初始为隐藏，用户主动开启后才参与导出。

## 5. 后端存储与接口建议

### 5.1 存储

在简历主体对象追加：

```json
{
  "extensions": {
    "cn": {
      "version": "2.0.0",
      "audience": "domestic",
      "base": {},
      "role": {},
      "project": {}
    }
  }
}
```

### 5.2 API 变更

1. `GET /resume/:id` 返回 `extensions.cn`。
2. `PATCH /resume/:id/extensions/cn` 局部更新中国字段。
3. `POST /resume/:id/render` 增加 `audience` 参数触发可见性规则。

## 6. 渲染映射策略

1. 基础附加信息写入 `basics.customFields`。
2. GitHub/博客写入 `sections.profiles.items`。
3. 证书等级写入 `sections.certifications.items`。
4. 英语等级写入 `sections.languages.items`。
5. AI 工具与模型栈写入 `sections.skills.items`。
6. 项目 Token 指标拼接到对应 `sections.projects.items[].description` 的 HTML 列表。

## 7. 校验规则重点

1. `expectedSalary.min <= expectedSalary.max`。
2. AI 岗位必须填写 `aiTools` 与 `modelStack`。
3. AI 项目必须填写 `monthlyTokenUsage`。
4. 禁止在 `base` 写入 Token 字段。

## 8. 两周交付建议

### 第 1 周

1. 落地配置加载器与动态表单。
2. 落地规则引擎与可见性引擎。
3. 项目级 AI 指标编辑面板。

### 第 2 周

1. 打通后端 `extensions.cn` 存储与读取。
2. 完成 render-map 映射到 Reactive Resume schema。
3. 做 3 套回归：国内模板、海外模板、AI 项目模板。

## 9. 讨论点（建议下一轮确认）

1. `英语等级` 是否支持分数制（IELTS 7.0 / TOEFL 100）而非仅等级枚举。
2. `证书等级` 是否拆成“证书名称 + 等级 + 日期”三字段，便于排序。
3. AI 项目的 Token 指标是否需要支持单位切换（千/万/百万）。

