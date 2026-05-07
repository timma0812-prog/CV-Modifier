import type z from "zod";

import { zodResolver } from "@hookform/resolvers/zod";
import { Trans } from "@lingui/react/macro";
import { useEffect } from "react";
import { useForm } from "react-hook-form";

import { URLInput } from "@/components/input/url-input";
import { useResumeStore } from "@/components/resume/store/resume";
import { Combobox } from "@/components/ui/combobox";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { basicsSchema } from "@/schema/resume/data";
import { normalizeCnExtensions } from "@/utils/resume/cn-fields";

import { SectionBase } from "../shared/section-base";
import { CustomFieldsSection } from "./custom-fields";

export function BasicsSectionBuilder() {
  return (
    <SectionBase type="basics">
      <BasicsSectionForm />
    </SectionBase>
  );
}

const formSchema = basicsSchema;

type FormValues = z.infer<typeof formSchema>;

function BasicsSectionForm() {
  const basics = useResumeStore((state) => state.resume.data.basics);
  const cn = useResumeStore((state) => state.resume.data.extensions.cn);
  const updateResumeData = useResumeStore((state) => state.updateResumeData);

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: basics,
    mode: "onChange",
  });

  useEffect(() => {
    form.reset(basics);
  }, [basics, form]);

  const onSubmit = (data: FormValues) => {
    updateResumeData((draft) => {
      draft.basics = data;
    });
  };

  const onSubmitCnBase = <T extends keyof typeof cn.base>(key: T, value: (typeof cn.base)[T]) => {
    updateResumeData((draft) => {
      normalizeCnExtensions(draft);
      draft.extensions.cn.base[key] = value;
    });
  };

  const onSubmitCnRole = <T extends keyof typeof cn.role>(key: T, value: (typeof cn.role)[T]) => {
    updateResumeData((draft) => {
      normalizeCnExtensions(draft);
      draft.extensions.cn.role[key] = value;
    });
  };

  const roleOptions = [
    { value: "ai_engineer", label: "AI工程师" },
    { value: "backend_engineer", label: "后端工程师" },
    { value: "frontend_engineer", label: "前端工程师" },
    { value: "product_manager", label: "产品经理" },
  ];

  const audienceOptions = [
    { value: "domestic", label: "国内投递" },
    { value: "overseas", label: "海外投递" },
  ];

  const genderOptions = [
    { value: "male", label: "男" },
    { value: "female", label: "女" },
    { value: "undisclosed", label: "不透露" },
  ];

  const availableFromOptions = [
    { value: "immediate", label: "立即到岗" },
    { value: "2weeks", label: "两周内" },
    { value: "1month", label: "一个月内" },
    { value: "date", label: "可指定日期" },
  ];

  const englishOptions = [
    { value: "cet4", label: "CET-4" },
    { value: "cet6", label: "CET-6" },
    { value: "tem4", label: "TEM-4" },
    { value: "tem8", label: "TEM-8" },
    { value: "ielts", label: "IELTS" },
    { value: "toefl", label: "TOEFL" },
  ];

  const certificateLevelOptions = [
    { value: "soft_exam_mid", label: "软考中级" },
    { value: "soft_exam_senior", label: "软考高级" },
    { value: "pmp", label: "PMP" },
    { value: "other", label: "其他" },
  ];

  const aiToolsOptions = [
    { value: "cursor", label: "Cursor" },
    { value: "copilot", label: "GitHub Copilot" },
    { value: "langchain", label: "LangChain" },
    { value: "llamaindex", label: "LlamaIndex" },
    { value: "dify", label: "Dify" },
    { value: "flowise", label: "Flowise" },
    { value: "vector_db", label: "向量数据库" },
    { value: "other", label: "其他" },
  ];

  const modelStackOptions = [
    { value: "gpt", label: "GPT" },
    { value: "claude", label: "Claude" },
    { value: "qwen", label: "Qwen" },
    { value: "deepseek", label: "DeepSeek" },
    { value: "llama", label: "Llama" },
    { value: "gemini", label: "Gemini" },
  ];

  const showCnAIFeatures = cn.base.targetRole === "ai_engineer";
  const isDomestic = cn.audience === "domestic";

  return (
    <Form {...form}>
      <form onChange={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid gap-1.5">
          <Label>投递场景</Label>
          <Combobox
            options={audienceOptions}
            value={cn.audience}
            onValueChange={(value) => {
              if (!value) return;
              updateResumeData((draft) => {
                normalizeCnExtensions(draft);
                draft.extensions.cn.audience = value as typeof cn.audience;
              });
            }}
          />
        </div>

        <div className="grid gap-1.5">
          <Label>目标岗位</Label>
          <Combobox
            options={roleOptions}
            value={cn.base.targetRole}
            onValueChange={(value) => {
              if (!value) return;
              onSubmitCnBase("targetRole", value as typeof cn.base.targetRole);
            }}
          />
        </div>

        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                <Trans>Name</Trans>
              </FormLabel>
              <FormControl render={<Input {...field} />} />
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="headline"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                <Trans>Headline</Trans>
              </FormLabel>
              <FormControl render={<Input {...field} />} />
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                <Trans>Email</Trans>
              </FormLabel>
              <FormControl render={<Input type="email" {...field} />} />
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="phone"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                <Trans>Phone</Trans>
              </FormLabel>
              <FormControl render={<Input {...field} />} />
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="location"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                <Trans>Location</Trans>
              </FormLabel>
              <FormControl render={<Input {...field} />} />
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="website"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                <Trans>Website</Trans>
              </FormLabel>
              <URLInput {...field} value={field.value} onChange={field.onChange} />
              <FormMessage />
            </FormItem>
          )}
        />

        <CustomFieldsSection onSubmit={onSubmit} />

        <FieldLabelInput label="姓名拼音" value={cn.base.namePinyin} onChange={(value) => onSubmitCnBase("namePinyin", value)} placeholder="ZHANG SAN" />

        {isDomestic && (
          <>
            <FieldLabelInput
              label="照片URL"
              value={cn.base.photo}
              onChange={(value) => onSubmitCnBase("photo", value)}
              placeholder="https://..."
            />

            <FieldLabelCombobox
              label="性别"
              options={genderOptions}
              value={cn.base.gender}
              onValueChange={(value) => {
                if (!value) return;
                onSubmitCnBase("gender", value as typeof cn.base.gender);
              }}
            />

            <FieldLabelInput
              label="出生年月"
              value={cn.base.birthYearMonth}
              onChange={(value) => onSubmitCnBase("birthYearMonth", value)}
              type="month"
            />
          </>
        )}

        <FieldLabelCombobox
          label="到岗时间"
          options={availableFromOptions}
          value={cn.base.availableFrom}
          onValueChange={(value) => {
            if (!value) return;
            onSubmitCnBase("availableFrom", value as typeof cn.base.availableFrom);
          }}
        />

        <div className="flex items-center gap-x-2 py-2">
          <Switch
            checked={cn.base.expectedSalary.visible}
            onCheckedChange={(checked) => {
              onSubmitCnBase("expectedSalary", {
                ...cn.base.expectedSalary,
                visible: checked,
              });
            }}
          />
          <Label>显示薪资期望</Label>
        </div>

        {cn.base.expectedSalary.visible && (
          <>
            <FieldLabelNumber
              label="薪资最小值"
              value={cn.base.expectedSalary.min}
              onChange={(value) =>
                onSubmitCnBase("expectedSalary", {
                  ...cn.base.expectedSalary,
                  min: value,
                })
              }
              suffix="CNY"
            />

            <FieldLabelNumber
              label="薪资最大值"
              value={cn.base.expectedSalary.max}
              onChange={(value) =>
                onSubmitCnBase("expectedSalary", {
                  ...cn.base.expectedSalary,
                  max: value,
                })
              }
              suffix="CNY"
            />

            <FieldLabelCombobox
              label="薪资周期"
              options={[
                { value: "monthly", label: "月薪" },
                { value: "yearly", label: "年薪" },
              ]}
              value={cn.base.expectedSalary.period}
              onValueChange={(value) => {
                if (!value) return;
                onSubmitCnBase("expectedSalary", {
                  ...cn.base.expectedSalary,
                  period: value as typeof cn.base.expectedSalary.period,
                });
              }}
            />
          </>
        )}

        <FieldLabelInput
          label="求职意向"
          value={cn.base.jobTarget}
          onChange={(value) => onSubmitCnBase("jobTarget", value)}
          placeholder="例如：AI应用工程师（上海）"
        />

        <FieldLabelComboboxMulti
          label="证书等级"
          options={certificateLevelOptions}
          value={cn.base.certificateLevel}
          onValueChange={(value) => {
            onSubmitCnBase("certificateLevel", value ?? []);
          }}
        />

        <FieldLabelCombobox
          label="英语等级"
          options={englishOptions}
          value={cn.base.englishLevel}
          onValueChange={(value) => {
            onSubmitCnBase("englishLevel", (value ?? "") as string);
          }}
        />

        <FieldLabelInput
          label="GitHub"
          value={cn.base.githubUrl}
          onChange={(value) => onSubmitCnBase("githubUrl", value)}
          placeholder="https://github.com/yourname"
        />

        <FieldLabelInput
          label="博客"
          value={cn.base.blogUrl}
          onChange={(value) => onSubmitCnBase("blogUrl", value)}
          placeholder="https://yourblog.com"
        />

        {showCnAIFeatures && (
          <>
            <FieldLabelComboboxMulti
              label="使用的AI工具"
              options={aiToolsOptions}
              value={cn.role.aiTools}
              onValueChange={(value) => {
                onSubmitCnRole("aiTools", value ?? []);
              }}
            />

            <FieldLabelComboboxMulti
              label="使用模型"
              options={modelStackOptions}
              value={cn.role.modelStack}
              onValueChange={(value) => {
                onSubmitCnRole("modelStack", value ?? []);
              }}
            />

            <FieldLabelInput
              label="RAG经验"
              value={cn.role.ragExperience}
              onChange={(value) => onSubmitCnRole("ragExperience", value)}
              placeholder="描述召回、重排、评测和优化策略"
            />

            <FieldLabelInput
              label="Prompt工程经验"
              value={cn.role.promptEngineering}
              onChange={(value) => onSubmitCnRole("promptEngineering", value)}
              placeholder="例如：few-shot、约束注入、自动评测"
            />

            <FieldLabelInput
              label="评测方式"
              value={cn.role.evalMethod}
              onChange={(value) => onSubmitCnRole("evalMethod", value)}
              placeholder="例如：离线评测集、线上A/B、关键业务指标"
            />
          </>
        )}
      </form>
    </Form>
  );
}

function FieldLabelInput({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: "text" | "month";
}) {
  return (
    <div className="grid gap-1.5">
      <Label>{label}</Label>
      <Input type={type} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />
    </div>
  );
}

function FieldLabelNumber({
  label,
  value,
  onChange,
  suffix,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  suffix?: string;
}) {
  return (
    <div className="grid gap-1.5">
      <Label>{label}</Label>
      <InputGroup>
        <InputGroupInput
          type="number"
          min={0}
          value={value}
          onChange={(event) => {
            const next = Number(event.target.value || 0);
            onChange(Number.isFinite(next) ? next : 0);
          }}
        />
        {suffix && (
          <InputGroupAddon align="inline-end">
            <InputGroupText>{suffix}</InputGroupText>
          </InputGroupAddon>
        )}
      </InputGroup>
    </div>
  );
}

function FieldLabelCombobox({
  label,
  options,
  value,
  onValueChange,
}: {
  label: string;
  options: Array<{ value: string; label: string }>;
  value: string;
  onValueChange: (value: string | null) => void;
}) {
  return (
    <div className="grid gap-1.5">
      <Label>{label}</Label>
      <Combobox options={options} value={value} onValueChange={onValueChange} />
    </div>
  );
}

function FieldLabelComboboxMulti({
  label,
  options,
  value,
  onValueChange,
}: {
  label: string;
  options: Array<{ value: string; label: string }>;
  value: string[];
  onValueChange: (value: string[] | null) => void;
}) {
  return (
    <div className="grid gap-1.5">
      <Label>{label}</Label>
      <Combobox options={options} multiple value={value} onValueChange={onValueChange} />
    </div>
  );
}
