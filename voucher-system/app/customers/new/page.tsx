"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AuthGuard } from "@/components/auth/auth-guard";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/contexts/auth-context";
import { createCustomer } from "@/services/customer-service";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-hot-toast";

const customerSchema = z.object({
  name: z.string().min(1, "Name is required"),
  phone: z.string().optional(),
  notes: z.string().optional(),
  balance: z.coerce.number().min(0, "Balance cannot be negative"),
});

export default function NewCustomerPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(customerSchema), defaultValues: { name: "", phone: "", notes: "", balance: 0 } });

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  const onSubmit = async (values: any) => {
    try {
      await createCustomer(values);
      toast.success("Customer created.");
      router.push("/customers");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to create customer.");
    }
  };

  return (
    <AuthGuard>
      <AppShell title="Add Customer">
        <Card className="mx-auto max-w-2xl">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Customer Name" placeholder="Jane Doe" error={errors.name?.message as string} {...register("name")} />
          <Input label="Phone" placeholder="0712345678" error={errors.phone?.message as string} {...register("phone")} />
          <Textarea label="Notes" placeholder="Notes about the customer" error={errors.notes?.message as string} {...register("notes")} />
          <Input label="Opening Balance" type="number" step="0.01" error={errors.balance?.message as string} {...register("balance")} />
          <div className="flex gap-3">
            <Button type="button" variant="secondary" onClick={() => router.back()}>Cancel</Button>
            <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Saving..." : "Create Customer"}</Button>
          </div>
        </form>
        </Card>
      </AppShell>
    </AuthGuard>
  );
}
