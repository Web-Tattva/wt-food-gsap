"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheck } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { CheckboxField, SelectField, TextareaField, TextField } from "@/components/forms/fields";
import { Button } from "@/components/ui/button";
import { submitForm } from "@/lib/forms";
import { fill } from "@/lib/money";
import {
  reservationFormSchema,
  todayIso,
  type ReservationFormInput,
  type ReservationFormValues,
  type UiStrings,
} from "@/lib/schema";

type ReserveFormProps = {
  copy: UiStrings["reserve"];
  form: UiStrings["form"];
  privacy: { label: string; href: string | null };
  /** site.json forms.endpoint (empty = mock response). */
  endpoint: string;
};

const DEFAULTS: ReservationFormInput = {
  date: "",
  time: "",
  guests: "2",
  occasion: "",
  name: "",
  phone: "",
  email: "",
  requests: "",
  consent: false,
  company: "",
};

/** Table reservation request. UI only: mock submit returns a reference like "R-7K3D9". */
export function ReserveForm({ copy, form: formCopy, privacy, endpoint }: ReserveFormProps) {
  const [done, setDone] = useState<{ reference: string; values: ReservationFormValues } | null>(null);
  const [failed, setFailed] = useState(false);
  const form = useForm<ReservationFormInput, unknown, ReservationFormValues>({
    resolver: zodResolver(reservationFormSchema),
    defaultValues: DEFAULTS,
    mode: "onTouched",
  });
  const { control, handleSubmit, register, formState, reset } = form;
  const errors = formCopy.errors;
  const guestOptions = Array.from({ length: copy.maxGuests - copy.minGuests + 1 }, (_, i) => String(copy.minGuests + i)).map(
    (n) => ({ value: n, label: n }),
  );

  async function onSubmit(values: ReservationFormValues) {
    setFailed(false);
    const result = await submitForm({ kind: "reservation", input: values }, endpoint);
    if (result.ok) setDone({ reference: result.reference, values });
    else setFailed(true);
  }

  if (done) {
    const v = done.values;
    return (
      <div role="status" className="flex flex-col items-center gap-3 rounded-3xl border bg-card p-8 text-center">
        <CircleCheck className="size-12 text-success" aria-hidden="true" />
        <p className="font-heading text-2xl font-bold">{copy.successTitle}</p>
        <p className="max-w-md text-muted-foreground">
          {fill(copy.successMessage, { name: v.name, guests: v.guests, date: v.date, time: v.time, reference: done.reference })}
        </p>
        <p className="rounded-full bg-muted px-4 py-1.5 font-mono text-sm">
          {copy.referenceLabel}: <strong>{done.reference}</strong>
        </p>
        <Button
          variant="outline"
          className="mt-2 h-11"
          onClick={() => {
            reset(DEFAULTS);
            setDone(null);
          }}
        >
          {copy.startOver}
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="relative grid gap-5">
      <div className="grid gap-5 sm:grid-cols-3">
        <TextField control={control} name="date" type="date" min={todayIso()} label={copy.labels.date} errorMessages={errors} />
        <SelectField
          control={control}
          name="time"
          label={copy.labels.time}
          emptyLabel={copy.selectTime}
          options={copy.timeSlots.map((t) => ({ value: t, label: t }))}
          errorMessages={errors}
        />
        <SelectField control={control} name="guests" label={copy.labels.guests} options={guestOptions} errorMessages={errors} />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          control={control}
          name="name"
          label={formCopy.labels.name}
          placeholder={formCopy.placeholders.name}
          autoComplete="name"
          errorMessages={errors}
        />
        <TextField
          control={control}
          name="phone"
          type="tel"
          inputMode="tel"
          label={formCopy.labels.phone}
          placeholder={formCopy.placeholders.phone}
          autoComplete="tel"
          errorMessages={errors}
        />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          control={control}
          name="email"
          type="email"
          inputMode="email"
          label={formCopy.labels.email}
          optionalLabel={formCopy.optional}
          placeholder={formCopy.placeholders.email}
          autoComplete="email"
          errorMessages={errors}
        />
        <SelectField
          control={control}
          name="occasion"
          label={copy.labels.occasion}
          optionalLabel={formCopy.optional}
          emptyLabel={copy.selectOccasion}
          options={copy.occasions.map((o) => ({ value: o, label: o }))}
          errorMessages={errors}
        />
      </div>
      <TextareaField
        control={control}
        name="requests"
        label={copy.labels.requests}
        optionalLabel={formCopy.optional}
        placeholder={copy.placeholders.requests}
        rows={3}
        errorMessages={errors}
      />

      {/* Honeypot: hidden from people and assistive tech, bots fill it in. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <input type="text" tabIndex={-1} autoComplete="off" {...register("company")} />
      </div>

      <CheckboxField
        control={control}
        name="consent"
        errorMessages={errors}
        label={
          <span>
            {formCopy.labels.consent}
            {privacy.href ? (
              <>
                {" "}
                <Link href={privacy.href} className="font-medium underline underline-offset-4">
                  {privacy.label}
                </Link>
              </>
            ) : null}
          </span>
        }
      />

      {failed ? (
        <p role="alert" className="rounded-md bg-destructive/10 p-3 text-sm font-medium text-destructive">
          {formCopy.errorMessage}
        </p>
      ) : null}

      <Button type="submit" size="lg" className="h-12 w-full rounded-full sm:w-auto sm:justify-self-start" disabled={formState.isSubmitting}>
        {formState.isSubmitting ? copy.submitting : copy.submit}
      </Button>
    </form>
  );
}
