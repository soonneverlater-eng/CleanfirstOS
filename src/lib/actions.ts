'use server'

import { prisma } from './prisma'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'

function str(fd: FormData, key: string): string | null {
  const v = fd.get(key)
  if (typeof v === 'string' && v.trim()) return v.trim()
  return null
}

function num(fd: FormData, key: string): number | null {
  const v = fd.get(key)
  if (typeof v === 'string' && v.trim()) return parseFloat(v)
  return null
}

async function nextJobNumber(): Promise<string> {
  const year = new Date().getFullYear()
  const count = await prisma.job.count()
  return `CF-${year}-${String(count + 1).padStart(4, '0')}`
}

export async function createContact(formData: FormData) {
  const name = str(formData, 'name')
  if (!name) throw new Error('Name is required')
  const contact = await prisma.contact.create({
    data: {
      name,
      phone: str(formData, 'phone'),
      email: str(formData, 'email'),
      address: str(formData, 'address'),
      city: str(formData, 'city'),
      province: str(formData, 'province') ?? 'ON',
      postalCode: str(formData, 'postalCode'),
      type: str(formData, 'type') ?? 'lead',
      source: str(formData, 'source'),
      notes: str(formData, 'notes'),
    },
  })
  redirect(`/contacts/${contact.id}`)
}

export async function updateContact(id: string, formData: FormData) {
  const name = str(formData, 'name')
  if (!name) throw new Error('Name is required')
  await prisma.contact.update({
    where: { id },
    data: {
      name,
      phone: str(formData, 'phone'),
      email: str(formData, 'email'),
      address: str(formData, 'address'),
      city: str(formData, 'city'),
      province: str(formData, 'province') ?? 'ON',
      postalCode: str(formData, 'postalCode'),
      type: str(formData, 'type') ?? 'lead',
      source: str(formData, 'source'),
      notes: str(formData, 'notes'),
    },
  })
  revalidatePath(`/contacts/${id}`)
  redirect(`/contacts/${id}`)
}

export async function createJob(formData: FormData) {
  const contactId = str(formData, 'contactId')
  if (!contactId) throw new Error('Contact is required')
  const serviceAddress = str(formData, 'serviceAddress')
  if (!serviceAddress) throw new Error('Service address is required')

  const jobNumber = await nextJobNumber()
  const job = await prisma.job.create({
    data: {
      jobNumber,
      contactId,
      type: str(formData, 'type') ?? 'water',
      priority: str(formData, 'priority') ?? 'normal',
      status: 'new',
      serviceAddress,
      serviceCity: str(formData, 'serviceCity'),
      description: str(formData, 'description'),
      estimatedCost: num(formData, 'estimatedCost'),
      assignedTo: str(formData, 'assignedTo'),
      startDate: new Date(),
    },
  })

  if (formData.get('hasInsurance') === 'on') {
    await prisma.insuranceClaim.create({
      data: {
        jobId: job.id,
        insuranceCompany: str(formData, 'insuranceCompany'),
        claimNumber: str(formData, 'claimNumber'),
        policyNumber: str(formData, 'policyNumber'),
        adjusterName: str(formData, 'adjusterName'),
        adjusterPhone: str(formData, 'adjusterPhone'),
        adjusterEmail: str(formData, 'adjusterEmail'),
        deductible: num(formData, 'deductible'),
        status: 'pending',
      },
    })
  }

  await prisma.activity.create({
    data: {
      jobId: job.id,
      contactId,
      type: 'status_change',
      description: `Job ${jobNumber} created — status: New`,
    },
  })

  await prisma.contact.updateMany({
    where: { id: contactId, type: 'lead' },
    data: { type: 'customer' },
  })

  redirect(`/jobs/${job.id}`)
}

export async function updateJobStatus(formData: FormData) {
  const jobId = str(formData, 'jobId')
  const status = str(formData, 'status')
  if (!jobId || !status) return

  await prisma.job.update({
    where: { id: jobId },
    data: {
      status,
      ...(status === 'complete' ? { endDate: new Date() } : {}),
    },
  })

  await prisma.activity.create({
    data: {
      jobId,
      type: 'status_change',
      description: `Status updated to: ${status.charAt(0).toUpperCase() + status.slice(1)}`,
    },
  })

  revalidatePath(`/jobs/${jobId}`)
  revalidatePath('/')
}

export async function addActivity(formData: FormData) {
  const description = str(formData, 'description')
  if (!description) return

  const jobId = str(formData, 'jobId')
  const contactId = str(formData, 'contactId')

  await prisma.activity.create({
    data: {
      jobId,
      contactId,
      type: str(formData, 'type') ?? 'note',
      description,
    },
  })

  if (jobId) revalidatePath(`/jobs/${jobId}`)
  if (contactId) revalidatePath(`/contacts/${contactId}`)
}
