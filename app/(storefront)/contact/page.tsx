"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { CheckCircle2, Mail, MapPin, Phone } from "lucide-react"
import { Controller, useForm } from "react-hook-form"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { contactFormSchema, type ContactFormValues } from "@/lib/schemas/marketplace"

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false)
  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: { name: "", email: "", subject: "", message: "" },
  })

  function onSubmit() {
    setSubmitted(true)
    form.reset()
  }

  return (
    <div className="container py-12 md:py-16">
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="flex flex-col gap-5 lg:col-span-5">
          <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Contact Ferok Support
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            Have a question about seller verification, an active order, or reporting a
            listing? Send us a note and our team responds within one business day.
          </p>
          <div className="flex flex-col gap-3 rounded-2xl bg-card p-6 shadow-ambient">
            <p className="flex items-center gap-3 text-sm">
              <MapPin className="size-4 text-primary" aria-hidden="true" />
              <span>Banani Road 11, Dhaka 1213, Bangladesh</span>
            </p>
            <p className="flex items-center gap-3 text-sm tabular-nums">
              <Phone className="size-4 text-primary" aria-hidden="true" />
              <span>+880 1700-000000</span>
            </p>
            <p className="flex items-center gap-3 text-sm">
              <Mail className="size-4 text-primary" aria-hidden="true" />
              <span>hello@ferok.com</span>
            </p>
          </div>
        </div>

        <div className="rounded-3xl bg-card p-6 shadow-ambient sm:p-8 lg:col-span-7">
          {submitted ? (
            <div className="flex flex-col items-start gap-3 py-8">
              <CheckCircle2 className="size-10 text-primary" aria-hidden="true" />
              <h2 className="font-display text-2xl font-semibold">Message received</h2>
              <p className="text-sm text-muted-foreground">
                Thanks for reaching out. Our support desk will reply to your email soon.
              </p>
              <Button
                variant="outline"
                className="mt-2 rounded-full"
                onClick={() => setSubmitted(false)}
              >
                Send another message
              </Button>
            </div>
          ) : (
            <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
              <FieldGroup>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Controller
                    name="name"
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor="contact-name">Name</FieldLabel>
                        <Input {...field} id="contact-name" className="h-11 rounded-xl" />
                        {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                      </Field>
                    )}
                  />
                  <Controller
                    name="email"
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor="contact-email">Email</FieldLabel>
                        <Input {...field} id="contact-email" type="email" className="h-11 rounded-xl" />
                        {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                      </Field>
                    )}
                  />
                </div>
                <Controller
                  name="subject"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="contact-subject">Subject</FieldLabel>
                      <Input {...field} id="contact-subject" className="h-11 rounded-xl" />
                      {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                    </Field>
                  )}
                />
                <Controller
                  name="message"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="contact-message">Message</FieldLabel>
                      <Textarea {...field} id="contact-message" rows={5} className="rounded-xl" />
                      {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                    </Field>
                  )}
                />
                <Button type="submit" size="lg" className="rounded-full px-7">
                  Send Message
                </Button>
              </FieldGroup>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
