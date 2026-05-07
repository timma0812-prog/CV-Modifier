import type z from "zod";

import { zodResolver } from "@hookform/resolvers/zod";
import { Trans } from "@lingui/react/macro";
import { PencilSimpleLineIcon, PlusIcon } from "@phosphor-icons/react";
import { useForm, useFormContext } from "react-hook-form";

import type { DialogProps } from "@/dialogs/store";

import { RichInput } from "@/components/input/rich-input";
import { URLInput } from "@/components/input/url-input";
import { useResumeStore } from "@/components/resume/store/resume";
import { Button } from "@/components/ui/button";
import { Combobox } from "@/components/ui/combobox";
import { DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupInput } from "@/components/ui/input-group";
import { Switch } from "@/components/ui/switch";
import { useDialogStore } from "@/dialogs/store";
import { useFormBlocker } from "@/hooks/use-form-blocker";
import { projectItemSchema } from "@/schema/resume/data";
import { createDefaultProjectMetrics, normalizeCnExtensions } from "@/utils/resume/cn-fields";
import { createSectionItem, updateSectionItem } from "@/utils/resume/section-actions";
import { generateId } from "@/utils/string";

const formSchema = projectItemSchema;

type FormValues = z.infer<typeof formSchema>;

const aiToolOptions = [
  { value: "cursor", label: "Cursor" },
  { value: "copilot", label: "GitHub Copilot" },
  { value: "langchain", label: "LangChain" },
  { value: "llamaindex", label: "LlamaIndex" },
  { value: "dify", label: "Dify" },
  { value: "flowise", label: "Flowise" },
  { value: "other", label: "其他" },
];

export function CreateProjectDialog({ data }: DialogProps<"resume.sections.projects.create">) {
  const closeDialog = useDialogStore((state) => state.closeDialog);
  const updateResumeData = useResumeStore((state) => state.updateResumeData);
  const targetRole = useResumeStore((state) => state.resume.data.extensions.cn.base.targetRole);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      id: generateId(),
      hidden: data?.item?.hidden ?? false,
      options: data?.item?.options ?? { showLinkInTitle: false },
      name: data?.item?.name ?? "",
      period: data?.item?.period ?? "",
      website: data?.item?.website ?? { url: "", label: "" },
      description: data?.item?.description ?? "",
      cn: data?.item?.cn ?? createDefaultProjectMetrics(),
    },
  });

  const onSubmit = (formData: FormValues) => {
    updateResumeData((draft) => {
      createSectionItem(draft, "projects", formData, data?.customSectionId);
      normalizeCnExtensions(draft);
      draft.extensions.cn.project[formData.id] = formData.cn ?? createDefaultProjectMetrics();
    });
    closeDialog();
  };

  const { blockEvents, requestClose } = useFormBlocker(form);

  return (
    <DialogContent {...blockEvents}>
      <DialogHeader>
        <DialogTitle className="flex items-center gap-x-2">
          <PlusIcon />
          <Trans>Create a new project</Trans>
        </DialogTitle>
        <DialogDescription />
      </DialogHeader>

      <Form {...form}>
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={form.handleSubmit(onSubmit)}>
          <ProjectForm targetRole={targetRole} />

          <DialogFooter className="sm:col-span-full">
            <Button variant="ghost" onClick={requestClose}>
              <Trans>Cancel</Trans>
            </Button>

            <Button type="submit" disabled={form.formState.isSubmitting}>
              <Trans>Create</Trans>
            </Button>
          </DialogFooter>
        </form>
      </Form>
    </DialogContent>
  );
}

export function UpdateProjectDialog({ data }: DialogProps<"resume.sections.projects.update">) {
  const closeDialog = useDialogStore((state) => state.closeDialog);
  const updateResumeData = useResumeStore((state) => state.updateResumeData);
  const targetRole = useResumeStore((state) => state.resume.data.extensions.cn.base.targetRole);
  const projectMetrics = useResumeStore((state) => state.resume.data.extensions.cn.project[data.item.id]);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      id: data.item.id,
      hidden: data.item.hidden,
      options: data.item.options ?? { showLinkInTitle: false },
      name: data.item.name,
      period: data.item.period,
      website: data.item.website,
      description: data.item.description,
      cn: data.item.cn ?? projectMetrics ?? createDefaultProjectMetrics(),
    },
  });

  const onSubmit = (formData: FormValues) => {
    updateResumeData((draft) => {
      updateSectionItem(draft, "projects", formData, data?.customSectionId);
      normalizeCnExtensions(draft);
      draft.extensions.cn.project[formData.id] = formData.cn ?? createDefaultProjectMetrics();
    });
    closeDialog();
  };

  const { blockEvents, requestClose } = useFormBlocker(form);

  return (
    <DialogContent {...blockEvents}>
      <DialogHeader>
        <DialogTitle className="flex items-center gap-x-2">
          <PencilSimpleLineIcon />
          <Trans>Update an existing project</Trans>
        </DialogTitle>
        <DialogDescription />
      </DialogHeader>

      <Form {...form}>
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={form.handleSubmit(onSubmit)}>
          <ProjectForm targetRole={targetRole} />

          <DialogFooter className="sm:col-span-full">
            <Button variant="ghost" onClick={requestClose}>
              <Trans>Cancel</Trans>
            </Button>

            <Button type="submit" disabled={form.formState.isSubmitting}>
              <Trans>Save Changes</Trans>
            </Button>
          </DialogFooter>
        </form>
      </Form>
    </DialogContent>
  );
}

function ProjectForm({ targetRole }: { targetRole: string }) {
  const form = useFormContext<FormValues>();
  const showAIMetrics = targetRole === "ai_engineer";

  return (
    <>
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
        name="period"
        render={({ field }) => (
          <FormItem>
            <FormLabel>
              <Trans>Period</Trans>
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
          <FormItem className="sm:col-span-full">
            <FormLabel>
              <Trans>Website</Trans>
            </FormLabel>
            <URLInput
              {...field}
              value={field.value}
              onChange={field.onChange}
              hideLabelButton={form.watch("options.showLinkInTitle")}
            />
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="options.showLinkInTitle"
        render={({ field }) => (
          <FormItem className="flex items-center gap-x-2 sm:col-span-full">
            <FormControl render={<Switch checked={field.value} onCheckedChange={field.onChange} />} />
            <FormLabel className="mt-0!">
              <Trans>Show link in title</Trans>
            </FormLabel>
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="description"
        render={({ field }) => (
          <FormItem className="sm:col-span-full">
            <FormLabel>
              <Trans>Description</Trans>
            </FormLabel>
            <FormControl render={<RichInput {...field} value={field.value} onChange={field.onChange} />} />
            <FormMessage />
          </FormItem>
        )}
      />

      {showAIMetrics && (
        <>
          <FormField
            control={form.control}
            name="cn.isAIProject"
            render={({ field }) => (
              <FormItem className="flex items-center gap-x-2 sm:col-span-full">
                <FormControl render={<Switch checked={field.value} onCheckedChange={field.onChange} />} />
                <FormLabel className="mt-0!">AI项目</FormLabel>
              </FormItem>
            )}
          />

          {form.watch("cn.isAIProject") && (
            <>
              <FormField
                control={form.control}
                name="cn.projectAITools"
                render={({ field }) => (
                  <FormItem className="sm:col-span-full">
                    <FormLabel>项目使用AI工具</FormLabel>
                    <Combobox
                      options={aiToolOptions}
                      multiple
                      value={field.value ?? []}
                      onValueChange={(value) => field.onChange((value ?? []) as string[])}
                    />
                  </FormItem>
                )}
              />

              <NumberField control={form.control} name="cn.tokenInput" label="输入Token总量" />
              <NumberField control={form.control} name="cn.tokenOutput" label="输出Token总量" />
              <NumberField control={form.control} name="cn.monthlyTokenUsage" label="月均Token使用量" />
              <NumberField control={form.control} name="cn.monthlyCostCny" label="月均Token成本(元)" />
              <NumberField control={form.control} name="cn.tokenCostOptimizationPercent" label="Token成本优化率(%)" />
              <NumberField control={form.control} name="cn.p95LatencyMs" label="P95延迟(ms)" />
            </>
          )}
        </>
      )}
    </>
  );
}

function NumberField({
  control,
  name,
  label,
}: {
  control: ReturnType<typeof useFormContext<FormValues>>["control"];
  name: "cn.tokenInput" | "cn.tokenOutput" | "cn.monthlyTokenUsage" | "cn.monthlyCostCny" | "cn.tokenCostOptimizationPercent" | "cn.p95LatencyMs";
  label: string;
}) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <InputGroup>
            <FormControl
              render={
                <InputGroupInput
                  type="number"
                  min={0}
                  value={field.value ?? ""}
                  onChange={(event) => {
                    const value = event.target.value;
                    field.onChange(value === "" ? undefined : Number(value));
                  }}
                />
              }
            />
          </InputGroup>
        </FormItem>
      )}
    />
  );
}
