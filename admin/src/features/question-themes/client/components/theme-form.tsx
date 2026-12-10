"use client";

import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { useId, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { saveTheme } from "../../server/actions/save-theme";
import type { Theme, ThemeFormValues } from "../../shared/types";

type ThemeFormProps = {
  /** 直すテーマ。渡さなければ、新しく足す */
  theme?: Theme;
  onDone?: () => void;
};

function toValues(theme?: Theme): ThemeFormValues {
  return {
    name: theme?.name ?? "",
    slug: theme?.slug ?? "",
    description: theme?.description ?? "",
    display_order: theme ? String(theme.display_order) : "",
  };
}

/** テーマを足す・直す入力欄（新しいテーマは下書きで保存される） */
export function ThemeForm({ theme, onDone }: ThemeFormProps) {
  const router = useRouter();
  const nameId = useId();
  const slugId = useId();
  const descriptionId = useId();
  const orderId = useId();
  const [values, setValues] = useState(toValues(theme));
  const [isSubmitting, setIsSubmitting] = useState(false);

  const set = (patch: Partial<ThemeFormValues>) =>
    setValues((v) => ({ ...v, ...patch }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const result = await saveTheme({ id: theme?.id, ...values });
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success(
          theme ? "テーマを直しました" : "下書きとして保存しました"
        );
        if (!theme) setValues(toValues());
        onDone?.();
        router.refresh();
      }
    } catch (error) {
      console.error("Save theme error:", error);
      toast.error("テーマの保存に失敗しました");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="grid gap-3 md:grid-cols-4">
        <div className="space-y-1">
          <Label htmlFor={nameId}>テーマの名前</Label>
          <Input
            id={nameId}
            type="text"
            value={values.name}
            onChange={(e) => set({ name: e.target.value })}
            disabled={isSubmitting}
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor={slugId}>URL用の名前（半角）</Label>
          <Input
            id={slugId}
            type="text"
            value={values.slug}
            onChange={(e) => set({ slug: e.target.value })}
            placeholder="例）kosodate"
            disabled={isSubmitting}
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor={orderId}>並び順（小さい順）</Label>
          <Input
            id={orderId}
            type="number"
            min={0}
            value={values.display_order}
            onChange={(e) => set({ display_order: e.target.value })}
            disabled={isSubmitting}
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor={descriptionId}>説明（任意）</Label>
          <Input
            id={descriptionId}
            type="text"
            value={values.description}
            onChange={(e) => set({ description: e.target.value })}
            disabled={isSubmitting}
          />
        </div>
      </div>
      <div className="flex justify-end gap-2">
        {onDone && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onDone}
            disabled={isSubmitting}
          >
            やめる
          </Button>
        )}
        <Button type="submit" size="sm" disabled={isSubmitting}>
          {isSubmitting ? "保存中..." : theme ? "保存" : "下書きとして足す"}
        </Button>
      </div>
    </form>
  );
}
