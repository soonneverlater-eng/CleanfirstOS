import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  await prisma.activity.deleteMany()
  await prisma.insuranceClaim.deleteMany()
  await prisma.job.deleteMany()
  await prisma.contact.deleteMany()

  const now = new Date()
  const ago = (days: number) => new Date(now.getTime() - days * 86400000)

  const chen = await prisma.contact.create({ data: {
    name: 'Margaret & Robert Chen', phone: '(416) 555-0142', email: 'rchen@gmail.com',
    address: '45 Maple Drive', city: 'Mississauga', province: 'ON', postalCode: 'L5B 2K8',
    type: 'customer', source: 'google', notes: 'Returning customer. Very detail-oriented.',
  } })

  const okafor = await prisma.contact.create({ data: {
    name: 'David Okafor', phone: '(905) 555-0198', email: 'dokafor@hotmail.com',
    address: '112 Birchwood Crescent', city: 'Brampton', province: 'ON', postalCode: 'L6Y 4P3',
    type: 'customer', source: 'insurance',
  } })

  const patel = await prisma.contact.create({ data: {
    name: 'Sunita Patel', phone: '(647) 555-0037', email: 'sunita.patel@yahoo.ca',
    address: '287 Elm Street', city: 'Toronto', province: 'ON', postalCode: 'M6G 2S4',
    type: 'customer', source: 'referral',
  } })

  const harbourview = await prisma.contact.create({ data: {
    name: 'Harbour View Properties', phone: '(905) 555-0200', email: 'maintenance@harbourview.ca',
    address: '1200 Commerce Blvd, Suite 400', city: 'Oakville', province: 'ON', postalCode: 'L6J 2X1',
    type: 'customer', source: 'referral',
    notes: 'Property management — 3 buildings. Contact: Sharon Wu (ext. 204)',
  } })

  const deluca = await prisma.contact.create({ data: {
    name: 'Frank DeLuca', phone: '(416) 555-0311', email: 'fdeluca@outlook.com',
    address: '78 King St W', city: 'Hamilton', province: 'ON', postalCode: 'L8P 1B4',
    type: 'lead', source: 'google',
    notes: 'Called about musty smell in basement for months. Mold inspection scheduled.',
  } })

  const kowalski = await prisma.contact.create({ data: {
    name: 'Anya Kowalski', phone: '(905) 555-0422', email: 'a.kowalski@gmail.com',
    address: '33 Willow Court', city: 'Burlington', province: 'ON', postalCode: 'L7R 2T9',
    type: 'lead', source: 'google',
  } })

  const torres = await prisma.contact.create({ data: {
    name: 'Mike Torres', phone: '(647) 555-0288', email: 'mtorres1985@gmail.com',
    address: '19 Pinecrest Road', city: 'Etobicoke', province: 'ON', postalCode: 'M9A 3K7',
    type: 'customer', source: 'repeat',
  } })

  const fontaine = await prisma.contact.create({ data: {
    name: 'Grace & Louis Fontaine', phone: '(416) 555-0159', email: 'lfontaine@icloud.com',
    address: '521 Sherwood Ave', city: 'Toronto', province: 'ON', postalCode: 'M4C 2S9',
    type: 'customer', source: 'insurance',
  } })

  const job1 = await prisma.job.create({ data: {
    jobNumber: 'CF-2024-0001', contactId: chen.id, type: 'water',
    status: 'monitoring', priority: 'high',
    serviceAddress: '45 Maple Drive', serviceCity: 'Mississauga',
    description: 'Burst pipe behind kitchen wall. Significant water intrusion into subfloor and adjacent drywall. 3 drying units deployed.',
    estimatedCost: 8500, startDate: ago(3), assignedTo: 'Jake Morrison',
  } })

  const job2 = await prisma.job.create({ data: {
    jobNumber: 'CF-2024-0002', contactId: okafor.id, type: 'fire',
    status: 'restoration', priority: 'high',
    serviceAddress: '112 Birchwood Crescent', serviceCity: 'Brampton',
    description: 'Kitchen fire. Smoke and soot damage throughout main floor. Odour neutralization complete, now in finish restoration phase.',
    estimatedCost: 22000, actualCost: 19800, startDate: ago(14), assignedTo: 'Maria Santos',
  } })

  const job3 = await prisma.job.create({ data: {
    jobNumber: 'CF-2024-0003', contactId: patel.id, type: 'mold',
    status: 'complete', priority: 'normal',
    serviceAddress: '287 Elm Street', serviceCity: 'Toronto',
    description: 'Mold growth on basement walls due to chronic humidity. Remediation complete. Post-test clearance received.',
    estimatedCost: 4200, actualCost: 3950, startDate: ago(25), endDate: ago(10), assignedTo: 'Jake Morrison',
  } })

  const job4 = await prisma.job.create({ data: {
    jobNumber: 'CF-2024-0004', contactId: harbourview.id, type: 'water',
    status: 'mitigation', priority: 'emergency',
    serviceAddress: '340 Lake Shore Blvd W, Unit 12', serviceCity: 'Oakville',
    description: 'Roof drain backup flooded 3rd floor corridor and 4 units. Multiple extraction points. Active drying in progress.',
    estimatedCost: 35000, startDate: ago(1), assignedTo: 'Maria Santos',
  } })

  const job5 = await prisma.job.create({ data: {
    jobNumber: 'CF-2024-0005', contactId: torres.id, type: 'water',
    status: 'complete', priority: 'normal',
    serviceAddress: '19 Pinecrest Road', serviceCity: 'Etobicoke',
    description: 'Washing machine overflow. Limited damage to laundry room and hallway.',
    estimatedCost: 1800, actualCost: 1650, startDate: ago(20), endDate: ago(16), assignedTo: 'Jake Morrison',
  } })

  const job6 = await prisma.job.create({ data: {
    jobNumber: 'CF-2024-0006', contactId: fontaine.id, type: 'storm',
    status: 'assessment', priority: 'high',
    serviceAddress: '521 Sherwood Ave', serviceCity: 'Toronto',
    description: 'Storm damage to roof causing water intrusion into attic and top floor. Assessment underway.',
    estimatedCost: 15000, startDate: ago(2), assignedTo: 'Maria Santos',
  } })

  const job7 = await prisma.job.create({ data: {
    jobNumber: 'CF-2024-0007', contactId: harbourview.id, type: 'mold',
    status: 'complete', priority: 'normal',
    serviceAddress: '200 Oak Park Blvd, Unit 304', serviceCity: 'Oakville',
    description: 'Mold in bathroom ceiling and wall. Full remediation and drywall replacement complete.',
    estimatedCost: 2800, actualCost: 2600, startDate: ago(40), endDate: ago(32), assignedTo: 'Jake Morrison',
  } })

  await prisma.insuranceClaim.create({ data: {
    jobId: job1.id, claimNumber: 'INT-2024-448821', policyNumber: 'HM-9923-4412',
    insuranceCompany: 'Intact Insurance', adjusterName: 'Paul Gregoire',
    adjusterPhone: '(800) 555-0100 ext. 4102', adjusterEmail: 'pgregoire@intact.ca',
    status: 'approved', coverageAmount: 8500, deductible: 1000,
  } })

  await prisma.insuranceClaim.create({ data: {
    jobId: job2.id, claimNumber: 'AV-2024-71234', policyNumber: 'HM-7781-2234',
    insuranceCompany: 'Aviva Canada', adjusterName: 'Donna Chestnut',
    adjusterPhone: '(888) 555-0211', adjusterEmail: 'dchestnut@aviva.ca',
    status: 'settled', coverageAmount: 20000, deductible: 500,
    notes: 'Final settlement agreed.',
  } })

  await prisma.insuranceClaim.create({ data: {
    jobId: job4.id, claimNumber: 'INT-2024-449900', policyNumber: 'CO-4421-8823',
    insuranceCompany: 'Intact Insurance', adjusterName: 'Rachel Kim',
    adjusterPhone: '(800) 555-0100 ext. 3388',
    status: 'pending', coverageAmount: 35000, deductible: 2500,
  } })

  await prisma.insuranceClaim.create({ data: {
    jobId: job6.id, claimNumber: 'TD-2024-8821-6', policyNumber: 'TDH-9921-3344',
    insuranceCompany: 'TD Insurance', adjusterName: 'Tom Nakamura',
    adjusterPhone: '(866) 555-0144',
    status: 'filed', coverageAmount: 15000, deductible: 1000,
  } })

  await prisma.activity.createMany({ data: [
    { jobId: job1.id, contactId: chen.id, type: 'call', description: 'Initial call — burst pipe in kitchen. Crew dispatched immediately.', createdAt: ago(3) },
    { jobId: job1.id, type: 'visit', description: 'On-site assessment. 3 drying units deployed. Subfloor moisture 85%, drywall 62%.', createdAt: ago(3) },
    { jobId: job1.id, type: 'status_change', description: 'Status: New → Mitigation → Monitoring', createdAt: ago(2) },
    { jobId: job1.id, contactId: chen.id, type: 'call', description: 'Check-in call. Drying progressing. Expected 2 more days.', createdAt: ago(1) },
    { jobId: job2.id, type: 'note', description: 'Odour neutralization complete. Moving to restoration phase.', createdAt: ago(5) },
    { jobId: job2.id, contactId: okafor.id, type: 'call', description: 'Discussed finish timeline with client. Target: end of week.', createdAt: ago(3) },
    { jobId: job4.id, type: 'status_change', description: 'EMERGENCY — roof drain backup, 4 units flooded. All crews mobilized.', createdAt: ago(1) },
    { jobId: job4.id, contactId: harbourview.id, type: 'call', description: 'Spoke with Sharon Wu. 4 tenant units impacted. Claim filed with Intact.', createdAt: ago(1) },
    { jobId: job6.id, contactId: fontaine.id, type: 'call', description: 'Storm damage call. Water through roof. Assessment scheduled for morning.', createdAt: ago(2) },
    { jobId: job6.id, type: 'visit', description: 'On-site: roof membrane failure ~15 sq ft. Damage to 2 rooms. Scope in progress.', createdAt: ago(1) },
    { jobId: job3.id, type: 'status_change', description: 'Job complete. Post-clearance test passed.', createdAt: ago(10) },
    { jobId: job5.id, type: 'status_change', description: 'Job complete. Final invoice sent.', createdAt: ago(16) },
    { jobId: job7.id, type: 'status_change', description: 'Remediation complete. Clearance received.', createdAt: ago(32) },
    { contactId: deluca.id, type: 'call', description: 'Lead inquiry: musty smell in basement for months. Mold inspection scheduled for Monday.', createdAt: ago(2) },
    { contactId: kowalski.id, type: 'call', description: 'Lead inquiry: water stain on ceiling. Possible roof or upstairs bathroom. Follow-up booked.', createdAt: ago(1) },
  ] })

  console.log('✅ Seed data created')
}

main()
  .catch(e => { console.error(e); process.exit(1) })
  .finally(async () => { await prisma.$disconnect() })
